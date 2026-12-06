/**
 * Agent server HTTP API (runs inside the watcher process).
 *   GET  /health
 *   GET  /events                       server-sent events: approval created/updated
 *   GET  /approvals, /approvals/:id
 *   POST /approvals/:id/typed-data     { deviceKey } → EIP-712 typed data to sign
 *   POST /approvals/:id/respond        { decision, transcript, tap, voiceScore, signature }
 *   GET  /devices/:address             is the key registered on GuardianGuard?
 *   POST /stt                          audio body → Groq Whisper transcript
 *   POST /tts                          { agent, text } → Groq Orpheus speech (wav)
 *   GET  /push/vapid, POST /push/subscribe
 *   GET  /x402/risk                    x402-gated risk report (HBAR on Hedera testnet)
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as webpush from "web-push";
type PushSubscription = webpush.PushSubscription;
import { RuntimeContext } from "@mastra/core/di";
import type { Address } from "viem";
import { approvalEvents, getApproval, listApprovals, prepareSigning, respond, type ApprovalRequest } from "./approvals.js";
import { isRegisteredDevice } from "./tools/guardian.js";
import { servePaid } from "./tools/x402.js";
import { fetchPrices } from "./tools/prices.js";
import { fetchHealthFactor } from "./tools/lending.js";
import { createDanger, createTachiDanger } from "./demo.js";
import { resetQuiet } from "./workflows/guardianCycle.js";

let runCycleNow: () => void = () => {};
/** The watcher registers its tick so the demo button can start a cycle immediately. */
export const onRunCycle = (fn: () => void) => { runCycleNow = fn; };
let demoBusy = false;

const PORT = Number(process.env.AGENT_PORT ?? 8787);
const DATA_DIR = new URL("../data/", import.meta.url);
const SUBS_FILE = new URL("push-subscriptions.json", DATA_DIR);
const GROQ = "https://api.groq.com/openai/v1";

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body, (_k, v) => (typeof v === "bigint" ? v.toString() : v)));
};

async function readBody(req: IncomingMessage, limit = 10 * 1024 * 1024): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > limit) throw new Error("body too large");
    chunks.push(c as Buffer);
  }
  return Buffer.concat(chunks);
}
const readJson = async <T>(req: IncomingMessage): Promise<T> => JSON.parse((await readBody(req, 64 * 1024)).toString() || "{}");

// ── Push ──────────────────────────────────────────────────────────────────────

const pushEnabled = !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
if (pushEnabled) {
  webpush.setVapidDetails(process.env.VAPID_SUBJECT ?? "https://lpr.vercel.app", process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
}
function loadSubs(): PushSubscription[] {
  try { return existsSync(SUBS_FILE) ? JSON.parse(readFileSync(SUBS_FILE, "utf8")) : []; } catch { return []; }
}
function saveSubs(subs: PushSubscription[]) {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(SUBS_FILE, JSON.stringify(subs, null, 2));
}
async function notifyAll(req: ApprovalRequest) {
  if (!pushEnabled) return;
  const subs = loadSubs();
  const payload = JSON.stringify({
    title: req.kind === "required" ? `Approve $${req.usd} ${req.action}?` : `L+R will ${req.action} $${req.usd} in 60 s`,
    body: `${req.lines.calliope} Say: "${req.phrase}"`,
    url: `/approve?id=${req.id}`,
    tag: req.id,
  });
  const alive: PushSubscription[] = [];
  for (const s of subs) {
    try { await webpush.sendNotification(s, payload, { TTL: 120, urgency: "high" }); alive.push(s); }
    catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code !== 404 && code !== 410) alive.push(s);
    }
  }
  if (alive.length !== subs.length) saveSubs(alive);
}

// ── SSE ───────────────────────────────────────────────────────────────────────

const streams = new Set<ServerResponse>();
function broadcast(event: string, data: unknown) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const s of streams) s.write(msg);
}
approvalEvents.on("created", (r: ApprovalRequest) => { broadcast("approval", r); void notifyAll(r); });
approvalEvents.on("updated", (r: ApprovalRequest) => broadcast("approval", r));

// ── Speech ────────────────────────────────────────────────────────────────────

async function transcribe(audio: Buffer, contentType: string): Promise<string> {
  const ext = contentType.includes("ogg") ? "ogg" : contentType.includes("mp4") || contentType.includes("m4a") ? "m4a" : contentType.includes("wav") ? "wav" : "webm";
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(audio)], { type: contentType }), `approval.${ext}`);
  form.append("model", process.env.STT_MODEL ?? "whisper-large-v3-turbo");
  form.append("language", "en");
  form.append("response_format", "json");
  const r = await fetch(`${GROQ}/audio/transcriptions`, {
    method: "POST", headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` }, body: form, signal: AbortSignal.timeout(30_000),
  });
  if (!r.ok) throw new Error(`whisper ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return ((await r.json()) as { text: string }).text.trim();
}

const TTS_CACHE = new Map<string, Buffer>();
const MAC_VOICE: Record<string, string> = {
  calliope: process.env.CALLIOPE_MAC_VOICE ?? "Flo (English (US))",
  selene: process.env.SELENE_MAC_VOICE ?? "Shelley (English (UK))",
};

/** Groq Orpheus first (distinct voices per agent); macOS speech when Groq is rate-limited. Always mono WAV, so the page can pan it to one ear. */
async function speak(agent: string, text: string): Promise<Buffer> {
  const key = `${agent}|${text}`;
  const hit = TTS_CACHE.get(key);
  if (hit) return hit;
  let audio: Buffer;
  try {
    audio = await groqSpeak(agent, text);
  } catch (e) {
    console.log(`  🔈 Groq TTS unavailable (${String(e).slice(0, 60)}…), using macOS voice "${MAC_VOICE[agent] ?? MAC_VOICE.calliope}"`);
    audio = await macSpeak(agent, text);
  }
  if (TTS_CACHE.size > 200) TTS_CACHE.delete(TTS_CACHE.keys().next().value as string);
  TTS_CACHE.set(key, audio);
  return audio;
}

async function groqSpeak(agent: string, text: string): Promise<Buffer> {
  const voice = agent === "selene" ? process.env.SELENE_VOICE ?? "diana" : process.env.CALLIOPE_VOICE ?? "autumn";
  const r = await fetch(`${GROQ}/audio/speech`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.TTS_MODEL ?? "canopylabs/orpheus-v1-english", input: text.slice(0, 600), voice, response_format: "wav" }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!r.ok) throw new Error(`tts ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return Buffer.from(await r.arrayBuffer());
}

async function macSpeak(agent: string, text: string): Promise<Buffer> {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { readFile, rm } = await import("node:fs/promises");
  const run = promisify(execFile);
  const base = join(tmpdir(), `lpr-tts-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  try {
    await run("say", ["-v", MAC_VOICE[agent] ?? MAC_VOICE.calliope, "-o", `${base}.aiff`, text.slice(0, 600)], { timeout: 20_000 });
    await run("afconvert", ["-f", "WAVE", "-d", "LEI16@22050", "-c", "1", `${base}.aiff`, `${base}.wav`], { timeout: 20_000 });
    return await readFile(`${base}.wav`);
  } finally {
    await rm(`${base}.aiff`, { force: true }); await rm(`${base}.wav`, { force: true });
  }
}

// ── Risk report (x402 product) ────────────────────────────────────────────────

async function riskReport() {
  const rc = new RuntimeContext();
  const [prices, position] = await Promise.all([
    fetchPrices.execute!({ context: {}, runtimeContext: rc }),
    process.env.OWNER_ADDRESS
      ? fetchHealthFactor.execute!({ context: { walletAddress: process.env.OWNER_ADDRESS }, runtimeContext: rc }).catch(() => null)
      : Promise.resolve(null),
  ]);
  const spread = prices.spreadPct ?? 0;
  return {
    ts: new Date().toISOString(),
    hbarUsd: prices.hbarUsd,
    sources: prices.sources,
    spreadPct: Number(spread.toFixed(3)),
    priceAgreement: spread < 2 ? "agree" : spread < 5 ? "minor-divergence" : "disagree",
    healthFactor: position?.healthFactor ?? null,
    advice: spread >= 5 ? "Sources disagree: possible manipulation, do not act on price." : "Price sources agree.",
  };
}

// ── Router ────────────────────────────────────────────────────────────────────

export function startAgentServer() {
  const server = createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", process.env.PWA_ORIGIN ?? "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Payment-Signature, X-Payment");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Expose-Headers", "Payment-Required, Payment-Response");
    if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    const parts = url.pathname.split("/").filter(Boolean);
    try {
      if (req.method === "GET" && url.pathname === "/health") return json(res, 200, { ok: true, push: pushEnabled, ts: Date.now() });

      if (req.method === "GET" && url.pathname === "/events") {
        res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
        res.write(`event: hello\ndata: ${JSON.stringify(listApprovals())}\n\n`);
        streams.add(res);
        const ping = setInterval(() => res.write(": ping\n\n"), 20_000);
        req.on("close", () => { clearInterval(ping); streams.delete(res); });
        return;
      }

      if (parts[0] === "approvals") {
        if (req.method === "GET" && parts.length === 1) return json(res, 200, listApprovals());
        const a = parts[1] ? getApproval(parts[1]) : undefined;
        if (!a) return json(res, 404, { error: "unknown approval" });
        if (req.method === "GET" && parts.length === 2) return json(res, 200, a);
        if (req.method === "POST" && parts[2] === "typed-data") {
          const { deviceKey } = await readJson<{ deviceKey: Address }>(req);
          console.log(`  ✍️  approval ${a.id.slice(0, 8)}: device ${deviceKey} asked for typed data`);
          return json(res, 200, await prepareSigning(a.id, deviceKey));
        }
        if (req.method === "POST" && parts[2] === "respond") {
          const body = await readJson<Parameters<typeof respond>[1]>(req);
          try {
            const out = await respond(a.id, body);
            console.log(`  🙋 approval ${a.id.slice(0, 8)}: ${body.decision} via ${body.method ?? "?"} ("${body.transcript ?? ""}") → ${out.status}`);
            return json(res, 200, out);
          } catch (e) {
            console.log(`  🙋 approval ${a.id.slice(0, 8)}: ${body.decision} via ${body.method ?? "?"} ("${body.transcript ?? ""}") refused: ${e instanceof Error ? e.message : e}`);
            throw e;
          }
        }
      }

      // Registers this browser's device key on GuardianGuard with the owner key. Local only: the owner key
      // never leaves this machine, and requests from anywhere but this computer are refused.
      if (req.method === "POST" && parts[0] === "devices" && parts[1] && parts[2] === "register") {
        const ip = req.socket.remoteAddress ?? "";
        if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(ip)) return json(res, 403, { error: "device registration is only allowed from this computer" });
        const key = parts[1] as Address;
        if (!/^0x[0-9a-fA-F]{40}$/.test(key)) return json(res, 400, { error: "bad address" });
        if (await isRegisteredDevice(key)) return json(res, 200, { deviceKey: key, registered: true, already: true });
        const { createWalletClient, http, parseAbi } = await import("viem");
        const { privateKeyToAccount } = await import("viem/accounts");
        const { GUARDIAN_GUARD, RPC_URL } = await import("./config.js");
        const { hedera, guardClient } = await import("./tools/guardian.js");
        const wallet = createWalletClient({ account: privateKeyToAccount(process.env.CALLIOPE_PK as `0x${string}`), chain: hedera, transport: http(RPC_URL) });
        const hash = await wallet.writeContract({ address: GUARDIAN_GUARD as Address, abi: parseAbi(["function addDeviceKey(address key)"]), functionName: "addDeviceKey", args: [key], gas: 500_000n });
        const r = await guardClient.waitForTransactionReceipt({ hash, timeout: 30_000 });
        console.log(`  🔑 device ${key} registered on GuardianGuard: ${r.status} ${hash}`);
        return json(res, r.status === "success" ? 200 : 500, { deviceKey: key, registered: r.status === "success", txHash: hash });
      }

      if (req.method === "GET" && parts[0] === "devices" && parts[1]) {
        return json(res, 200, { deviceKey: parts[1], registered: await isRegisteredDevice(parts[1] as Address) });
      }

      if (req.method === "POST" && url.pathname === "/stt") {
        const audio = await readBody(req);
        const text = await transcribe(audio, String(req.headers["content-type"] ?? "audio/webm"));
        if (text.trim()) console.log(`  🎙  heard: "${text.trim().slice(0, 80)}"`);
        return json(res, 200, { text });
      }

      if (req.method === "POST" && url.pathname === "/tts") {
        const { agent, text } = await readJson<{ agent: string; text: string }>(req);
        try {
          const wav = await speak(agent, text);
          res.writeHead(200, { "Content-Type": "audio/wav", "Content-Length": wav.length });
          return res.end(wav);
        } catch (e) {
          return json(res, 503, { error: e instanceof Error ? e.message : String(e), fallback: "browser" });
        }
      }

      if (req.method === "GET" && url.pathname === "/push/vapid") return json(res, 200, { publicKey: process.env.VAPID_PUBLIC_KEY ?? null });
      if (req.method === "POST" && url.pathname === "/push/subscribe") {
        const sub = await readJson<PushSubscription>(req);
        if (!sub?.endpoint) return json(res, 400, { error: "invalid subscription" });
        const subs = loadSubs().filter((s) => s.endpoint !== sub.endpoint);
        saveSubs([...subs, sub]);
        return json(res, 200, { ok: true, count: subs.length + 1 });
      }

      if (req.method === "GET" && url.pathname === "/x402/risk") return servePaid(req, res, url, riskReport);

      // Demo: real borrow pushes the real loan near liquidation, then the agents run right away.
      if (req.method === "POST" && url.pathname === "/demo/danger") {
        if (demoBusy) return json(res, 409, { error: "already creating a danger situation" });
        demoBusy = true;
        try {
          const r = url.searchParams.get("chain") === "tachi" ? await createTachiDanger() : await createDanger();
          resetQuiet();
          runCycleNow();
          return json(res, 200, r);
        } finally { demoBusy = false; }
      }

      json(res, 404, { error: "not found" });
    } catch (e) {
      json(res, 400, { error: e instanceof Error ? e.message : String(e) });
    }
  });
  server.listen(PORT, () => console.log(`Agent server on http://localhost:${PORT}`));
  return server;
}
