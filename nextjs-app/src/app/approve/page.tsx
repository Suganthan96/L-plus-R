"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { AppShell, PageIntro, Section, Grid, Cell, Pill, Tag, tone } from "@/components/app/ui";
import { useChain } from "@/lib/chain";

const AGENT = process.env.NEXT_PUBLIC_AGENT_URL ?? "http://localhost:8787";
const DEVICE_KEY = "lpr.deviceKey.v1";
const LISTEN_KEY = "lpr.listening.v1";

type Approval = {
  id: string; chain?: "hedera" | "tachi"; kind: "timer" | "required"; status: "pending" | "approved" | "rejected" | "expired" | "auto";
  createdAt: number; expiresAt: number; phrase: string; usd: number; action: string; amount: string;
  healthFactor?: number; lines: { calliope: string; selene: string };
  proposalReasoning: string; verdictReasoning: string;
  response?: { method: string; transcript?: string; phraseMatched?: boolean; voiceScore?: number; tap?: boolean; deviceKey?: string };
};

// 1 s of silence, looped, so the page owns the media session and receives earbud taps.
/**
 * 30 s near-silent loop. Chromium only gives media controls (macOS Now Playing, earbud taps) to media
 * that is at least 5 s long and actually carries sound, so this has a ±2 LSB dither: inaudible, but real audio.
 */
function silentWav(): string {
  const rate = 8000, n = rate * 30, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, (i % 4) - 2, true);
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

/**
 * Prefer the computer's own microphone. Using a Bluetooth earbud's mic switches the earbuds to the mono
 * headset profile, which kills the left/right split (both ears then play the same audio).
 */
const MIC_KEY = "lpr.builtInMic";
async function micStream(): Promise<MediaStream> {
  const base = { echoCancellation: true, noiseSuppression: true };
  // Open the remembered built-in mic directly. Opening the default mic first (even briefly) when the
  // default is the earbuds flips them into Bluetooth call mode, and then a stem tap means "hang up",
  // not play/pause, so the page never receives it.
  const known = localStorage.getItem(MIC_KEY);
  if (known) {
    try { return await navigator.mediaDevices.getUserMedia({ audio: { ...base, deviceId: { exact: known } } }); }
    catch { localStorage.removeItem(MIC_KEY); }
  }
  const pre = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput" && d.label);
  const preBuiltIn = pre.find((d) => /macbook|built-in|internal|imac/i.test(d.label));
  if (preBuiltIn) {
    localStorage.setItem(MIC_KEY, preBuiltIn.deviceId);
    return navigator.mediaDevices.getUserMedia({ audio: { ...base, deviceId: { exact: preBuiltIn.deviceId } } });
  }
  const first = await navigator.mediaDevices.getUserMedia({ audio: base }); // permission → device labels
  const devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
  const builtIn = devices.find((d) => /macbook|built-in|internal|imac/i.test(d.label))
    ?? devices.find((d) => d.deviceId !== "default" && !/airpods|buds|bluetooth|headset|hands-free|beats|jbl|sony|bose|nothing|oneplus|galaxy/i.test(d.label));
  const current = first.getAudioTracks()[0]?.getSettings().deviceId;
  if (builtIn && /macbook|built-in|internal|imac/i.test(builtIn.label)) localStorage.setItem(MIC_KEY, builtIn.deviceId);
  if (!builtIn || builtIn.deviceId === current) return first;
  first.getTracks().forEach((t) => t.stop());
  return navigator.mediaDevices.getUserMedia({ audio: { ...base, deviceId: { exact: builtIn.deviceId } } });
}

function urlBase64ToUint8Array(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export default function ApprovePage() {
  const chain = useChain();
  const [deviceKey, setDeviceKey] = useState<`0x${string}` | null>(null);
  const [registered, setRegistered] = useState<boolean | null>(null);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [listening, setListening] = useState(false);
  const [tap, setTap] = useState<string | null>(null);
  const tapRef = useRef<string | null>(null);
  const transcriptRef = useRef<string | null>(null);
  const activeRef = useRef<Approval | null>(null);
  const busyRef = useRef(false);
  const speakingRef = useRef(0);
  const [installed, setInstalled] = useState(false);
  const [pushError, setPushError] = useState("");
  const [heardLive, setHeardLive] = useState<string>("");
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [demo, setDemo] = useState<{ busy: boolean; msg?: string; bad?: boolean }>({ busy: false });

  async function createDanger(chain: "hedera" | "tachi" = "hedera") {
    setDemo({ busy: true, msg: chain === "tachi" ? "Borrowing test tUSD on the Bitcoin (Tachi) vault to push that loan near liquidation…" : "Borrowing on the real vault to push the loan near liquidation…" });
    try {
      const r = await fetch(`${AGENT}/demo/danger${chain === "tachi" ? "?chain=tachi" : ""}`, { method: "POST" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? r.statusText);
      setDemo({ busy: false, msg: chain === "tachi"
        ? `Bitcoin loan: health factor ${j.healthFactor.toFixed(3)} · debt ${j.debtUSD.toFixed(2)} tUSD · guard holds ${j.guardUsd.toFixed(2)} tUSD. ${j.txs.length} tx${j.txs.length === 1 ? "" : "s"} on Tachi signet (test tokens). The agents are deciding now…`
        : `Health factor ${j.healthFactor.toFixed(3)} · debt $${j.debtUSD.toFixed(2)} · guard holds $${j.guardUSDC.toFixed(2)}. ${j.txs.length} real tx${j.txs.length === 1 ? "" : "s"} on Hedera. The agents are deciding now…` });
    } catch (e) {
      setDemo({ busy: false, bad: true, msg: e instanceof Error ? e.message : String(e) });
    }
  }
  const [push, setPush] = useState<"off" | "on" | "unsupported" | "denied">("off");
  const [now, setNow] = useState(0);
  const audioCtx = useRef<AudioContext | null>(null);
  const silent = useRef<HTMLAudioElement | null>(null);
  const spoken = useRef<Set<string>>(new Set());

  const address = deviceKey ? privateKeyToAccount(deviceKey).address : null;
  // Only a live request (or one picked from History) is shown; finished requests don't linger as "current".
  const active = approvals.find((a) => a.status === "pending") ?? approvals.find((a) => a.id === focusId);
  activeRef.current = active ?? null;

  // Device key lives only in this browser.
  useEffect(() => {
    let k = localStorage.getItem(DEVICE_KEY) as `0x${string}` | null;
    if (!k) { k = generatePrivateKey(); localStorage.setItem(DEVICE_KEY, k); }
    setDeviceKey(k);
    setFocusId(new URLSearchParams(location.search).get("id"));
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) setPush("unsupported");
    else navigator.serviceWorker.register("/sw.js").then(async (reg) => {
      if (await reg.pushManager.getSubscription()) setPush("on");
    }).catch(() => setPush("unsupported"));
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!address) return;
    // Check the key; if GuardianGuard doesn't know it yet, the local agent registers it on-chain.
    (async () => {
      try {
        const j = await fetch(`${AGENT}/devices/${address}`).then((r) => r.json());
        if (j.registered) { setRegistered(true); return; }
        setRegistered(false);
        setStatus("Registering this device key on GuardianGuard…");
        const reg = await fetch(`${AGENT}/devices/${address}/register`, { method: "POST" }).then((r) => r.json());
        setRegistered(!!reg.registered);
        setStatus(reg.registered ? `Device key registered on Hedera${reg.txHash ? ` (${reg.txHash.slice(0, 10)}…)` : ""}.` : `Registration failed: ${reg.error ?? "unknown"}`);
      } catch { setRegistered(null); }
    })();
  }, [address]);

  // Listening mode stays on: remembered across reloads, restarted on the first interaction if the
  // browser blocked autoplay, and the silent loop is resumed whenever something pauses it.
  useEffect(() => {
    // The installed PWA always listens: Chromium lets installed apps play audio without a click,
    // so the app becomes macOS "Now Playing" on launch and earbud taps (AVRCP media keys) reach it.
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    setInstalled(standalone);
    if (localStorage.getItem(LISTEN_KEY) !== "1" && !standalone) return;
    void startListening();
    const kick = () => { if (!silent.current || silent.current.paused) void startListening(); };
    window.addEventListener("pointerdown", kick);
    window.addEventListener("keydown", kick);
    document.addEventListener("visibilitychange", kick);
    const t = setInterval(() => { if (silent.current?.paused) void silent.current.play().catch(() => undefined); }, 4000);
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
      document.removeEventListener("visibilitychange", kick);
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live approvals from the agent server.
  useEffect(() => {
    const es = new EventSource(`${AGENT}/events`);
    es.addEventListener("hello", (e) => { setConnected(true); setApprovals(JSON.parse((e as MessageEvent).data)); });
    es.addEventListener("approval", (e) => {
      const a = JSON.parse((e as MessageEvent).data) as Approval;
      setApprovals((list) => [a, ...list.filter((x) => x.id !== a.id)].sort((x, y) => y.createdAt - x.createdAt));
    });
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(es.readyState === EventSource.OPEN);
    return () => es.close();
  }, []);

  const speak = useCallback(async (agent: "calliope" | "selene", text: string) => {
    const pan = agent === "calliope" ? -1 : 1;
    speakingRef.current++; // the always-on mic pauses while the agents talk, so their voices can't approve
    try {
      const r = await fetch(`${AGENT}/tts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ agent, text }) });
      if (!r.ok) throw new Error("tts unavailable");
      const ctx = audioCtx.current ?? (audioCtx.current = new AudioContext());
      const buffer = await ctx.decodeAudioData(await r.arrayBuffer());
      const src = ctx.createBufferSource();
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      src.buffer = buffer;
      src.connect(panner).connect(ctx.destination);
      await new Promise<void>((res) => { src.onended = () => res(); src.start(); });
    } catch {
      // Browser voices cannot be routed through Web Audio, so this fallback plays centred.
      await new Promise<void>((res) => {
        const u = new SpeechSynthesisUtterance(text);
        const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
        u.voice = voices[agent === "calliope" ? 0 : Math.min(1, voices.length - 1)] ?? null;
        u.pitch = agent === "calliope" ? 1.15 : 0.9;
        u.rate = agent === "calliope" ? 1.05 : 0.95;
        u.onend = () => res(); u.onerror = () => res();
        speechSynthesis.speak(u);
      });
    } finally {
      setTimeout(() => { speakingRef.current--; }, 700);
    }
  }, []);

  const playDebate = useCallback(async (a: Approval) => {
    await speak("calliope", a.lines.calliope);
    await speak("selene", a.lines.selene);
    await speak("calliope", a.kind === "required" ? `To approve, just say: approve Calliope.` : `I will act in sixty seconds unless you reject.`);
  }, [speak]);

  // Speak each new pending approval once, when listening mode is on.
  useEffect(() => {
    if (!listening || !active || active.status !== "pending" || spoken.current.has(active.id)) return;
    spoken.current.add(active.id);
    setTap(null); setTranscript(null); setStatus(""); tapRef.current = null; transcriptRef.current = null;
    void playDebate(active);
  }, [listening, active, playDebate]);

  // Always-on voice: while a request is open, the mic listens in 3 s windows for "approve Calliope" or "reject".
  useEffect(() => {
    const req = active;
    if (!listening || !req || req.status !== "pending") return;
    let cancelled = false;
    let stream: MediaStream | null = null;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      try {
        stream = await micStream();
      } catch { setStatus("Microphone blocked: allow it in Brave's site settings for always-on voice."); return; }
      while (!cancelled && activeRef.current?.id === req.id && activeRef.current?.status === "pending") {
        if (speakingRef.current > 0 || busyRef.current) { await wait(300); continue; }
        const rec = new MediaRecorder(stream);
        const chunks: Blob[] = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        const stopped = new Promise<void>((res) => { rec.onstop = () => res(); });
        rec.start();
        await wait(3000);
        rec.stop();
        await stopped;
        if (cancelled || speakingRef.current > 0) continue; // drop windows that overlapped an agent's voice
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        if (blob.size < 2000) continue;
        const stt = await fetch(`${AGENT}/stt`, { method: "POST", headers: { "Content-Type": blob.type }, body: blob }).then((r) => r.json()).catch(() => null);
        const heard: string = (stt?.text ?? "").trim();
        if (!heard) continue;
        setHeardLive(heard);
        const h = heard.toLowerCase();
        if (/\breject|\bcancel|\bstop\b/.test(h)) {
          busyRef.current = true;
          try { await answer("reject", { transcript: heard, req, method: "voice" }); } finally { busyRef.current = false; }
          break;
        }
        if (/approv/.test(h)) {
          setTranscript(heard); transcriptRef.current = heard;
          busyRef.current = true;
          try { await answer("approve", { transcript: heard, req, method: "voice", tap: tapRef.current ?? undefined }); } finally { busyRef.current = false; }
          break;
        }
      }
    })();
    return () => { cancelled = true; stream?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening, active?.id, active?.status]);

  async function startListening() {
    audioCtx.current = audioCtx.current ?? new AudioContext();
    await audioCtx.current.resume();
    if (!silent.current) {
      silent.current = new Audio(silentWav());
      silent.current.loop = true;
    }
    localStorage.setItem(LISTEN_KEY, "1");
    const playing = await silent.current.play().then(() => true).catch(() => false);
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: "L+R guardian listening", artist: "Calliope + Selene" });
      const on = (name: string) => () => {
        void silent.current?.play().then(() => { navigator.mediaSession.playbackState = "playing"; });
        void earbudTap(name);
      };
      navigator.mediaSession.setActionHandler("play", on("tap (play)"));
      navigator.mediaSession.setActionHandler("pause", on("tap (pause)"));
      navigator.mediaSession.setActionHandler("previoustrack", on("left tap: agree with Calliope"));
      navigator.mediaSession.setActionHandler("nexttrack", on("right tap: agree with Selene"));
      navigator.mediaSession.playbackState = "playing";
    }
    // Autoplay can be blocked until the first click; the effect above retries on interaction.
    setListening(playing);
  }

  async function enablePush() {
    try {
      const reg = await navigator.serviceWorker.ready;
      if ((await Notification.requestPermission()) !== "granted") { setPush("denied"); return; }
      const { publicKey } = await (await fetch(`${AGENT}/push/vapid`)).json();
      if (!publicKey) throw new Error("agent server has no VAPID key");
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
      await fetch(`${AGENT}/push/subscribe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub) });
      setPush("on");
    } catch (e) { setPushError(`Push failed: ${e instanceof Error ? e.message : e}`); }
  }

  async function record(ms: number): Promise<Blob> {
    const stream = await micStream();
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    const done = new Promise<void>((res) => { rec.onstop = () => res(); });
    setRecording(true);
    rec.start();
    await new Promise((r) => setTimeout(r, ms));
    rec.stop();
    await done;
    stream.getTracks().forEach((t) => t.stop());
    setRecording(false);
    return new Blob(chunks, { type: rec.mimeType || "audio/webm" });
  }

  async function speakPhrase(req?: Approval) {
    const a = req ?? activeRef.current;
    if (!a) return null;
    try {
      setStatus(`Listening… say "${a.phrase}"`);
      const blob = await record(3500);
      const stt = await fetch(`${AGENT}/stt`, { method: "POST", headers: { "Content-Type": blob.type }, body: blob }).then((r) => r.json());
      if (stt.error) throw new Error(stt.error);
      setTranscript(stt.text); transcriptRef.current = stt.text;
      setStatus(`Heard: "${stt.text}"`);
      if (!req && /approv/i.test(stt.text) && a.kind === "required" && !busyRef.current) {
        busyRef.current = true;
        try { await answer("approve", { transcript: stt.text, req: a, tap: tapRef.current ?? undefined, method: "voice" }); } finally { busyRef.current = false; }
      }
      return stt.text as string;
    } catch (e) { setStatus(`Speech failed: ${e instanceof Error ? e.message : e}`); setRecording(false); return null; }
  }

  /** Earbud tap during a request: listen for "approve Calliope" and approve hands-free. */
  async function earbudTap(name: string) {
    const req = activeRef.current;
    setTap(name); tapRef.current = name;
    if (!req || req.status !== "pending" || busyRef.current) return;
    if (req.kind !== "required") { setStatus("Tap received. This one runs on its own; press Reject to stop it."); return; }
    busyRef.current = true;
    try {
      const heard = await speakPhrase(req);
      if (!heard) return;
      if (!/approv/i.test(heard)) { setStatus(`Heard "${heard}". Tap again and say "approve Calliope".`); return; }
      await answer("approve", { tap: name, transcript: heard, req });
    } finally { busyRef.current = false; }
  }

  /** One click: listens for "approve Calliope" if not heard yet, then approves. The click is the tap. */
  async function approveClick() {
    const req = activeRef.current;
    if (!req) return;
    let heard = transcriptRef.current;
    if (!heard && req.kind === "required") {
      heard = await speakPhrase(req);
      if (!heard) return;
      if (!/approv/i.test(heard)) { setStatus(`Heard "${heard}". Press again and say "approve Calliope".`); return; }
    }
    await answer("approve", { tap: tapRef.current ?? "on-screen approve", transcript: heard ?? undefined, req, method: tapRef.current?.includes("tap (") ? "earbud" : "screen" });
  }

  async function answer(decision: "approve" | "reject", over?: { tap?: string; transcript?: string; req?: Approval; method?: string }) {
    const active = over?.req ?? activeRef.current;
    const tap = over?.tap ?? tapRef.current;
    const transcript = over?.transcript ?? transcriptRef.current;
    if (!active || !deviceKey || !address) {
      setStatus(!active ? "No request selected." : "This device key isn't loaded yet; reload the app.");
      return;
    }
    if (active.status !== "pending") { setStatus(`This request is already ${active.status}.`); return; }
    try {
      let signature: `0x${string}` | undefined;
      if (decision === "approve" && active.kind === "required") {
        if (!transcript) throw new Error("say \"approve Calliope\" first");
        const r = await fetch(`${AGENT}/approvals/${active.id}/typed-data`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ deviceKey: address }),
        });
        const typed = await r.json();
        if (!r.ok) throw new Error(typed.error);
        signature = await privateKeyToAccount(deviceKey).signTypedData({
          domain: typed.domain, types: typed.types, primaryType: typed.primaryType,
          message: { ...typed.message, amount: BigInt(typed.message.amount), nonce: BigInt(typed.message.nonce), expiry: BigInt(typed.message.expiry) },
        });
      }
      const r = await fetch(`${AGENT}/approvals/${active.id}/respond`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision, transcript: transcript ?? undefined, tap: !!tap || decision === "reject" || over?.method === "screen", 
          signature, method: over?.method ?? (tap?.includes("tap (") || tap?.includes("agree") ? "earbud" : "screen"),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setStatus(decision === "approve" ? "✓ Approved. Calliope is sending it through GuardianGuard; the tx appears on the dashboard." : "Rejected. Nothing will execute.");
      void speak(decision === "approve" ? "calliope" : "selene", decision === "approve" ? "Approved. Executing now." : "Rejected. Standing down.");
    } catch (e) { setStatus(`Not sent: ${e instanceof Error ? e.message : e}`); }
  }

  const left = active ? Math.max(0, Math.ceil((active.expiresAt - now) / 1000)) : 0;
  const pending = active?.status === "pending";
  const phraseOk = !!(transcript && /approv/i.test(transcript));
  const statusColor = (s: Approval["status"]) => (s === "approved" || s === "auto" ? tone.ok : s === "pending" ? tone.warn : tone.bad);
  const failed = status.startsWith("Not sent") || status.includes("failed");

  return (
    <AppShell>
      <PageIntro
        eyebrow={connected ? "Agents connected · listening for incidents" : "Agent server offline"}
        live={connected}
        title={<>Your voice,<br />your tap.</>}
      >
        Calliope speaks in your left ear, Selene in your right. Nothing above $5 moves until you say the phrase and tap.
      </PageIntro>

      <Section
        index={1}
        eyebrow="Current request"
        title={active ? `${active.action} $${active.usd}` : "No danger right now"}
        meta={active
          ? <>{active.chain === "tachi" ? "On Tachi (Bitcoin)" : "On Hedera"} · health factor {active.healthFactor?.toFixed(2) ?? "?"} · {active.kind === "required" ? "say the phrase + tap to approve" : "small action: runs after 60 s unless you reject"}</>
          : "Your loan is safe. Calliope and Selene are watching and will speak only when it gets close to liquidation."}
        aside={active && pending ? (
          <span className="t4" style={{ color: statusColor(active.status) }}>
            {`${active.kind === "timer" ? "Auto in" : "Expires in"} ${left}s`}
          </span>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {active && <span className="t4" style={{ color: statusColor(active.status) }}>{active.status}</span>}
            {active && <Pill variant="outline" onClick={() => setFocusId(null)}>Close</Pill>}
            {/* One demo button: it follows the header's Hedera / Tachi switch */}
            <Pill variant="outline" onClick={() => createDanger(chain)} disabled={demo.busy}>{demo.busy ? "Creating…" : chain === "tachi" ? "Create danger on Bitcoin (demo)" : "Create danger (demo)"}</Pill>
          </div>
        )}
      >
        {demo.msg && (
          <p className="t5" style={{ color: demo.bad ? tone.bad : tone.dim, marginBottom: 32 }}>{demo.msg}</p>
        )}
        {active && (
          <>
            <Grid cols={2}>
              <Cell label="◀ Calliope · left ear" accent={tone.left}>
                <p className="t4 text-w100" style={{ fontSize: 22, lineHeight: 1.4 }}>{active.lines.calliope}</p>
              </Cell>
              <Cell label="Selene · right ear ▶" accent={tone.right}>
                <p className="t4 text-w100" style={{ fontSize: 22, lineHeight: 1.4 }}>{active.lines.selene}</p>
              </Cell>
            </Grid>

            {active.kind === "required" && (
              <div style={{ marginTop: 48 }}>
                <p className="text-label-1 text-w70" style={{ marginBottom: 16 }}>Say this phrase</p>
                <p className="t2 text-w100">&ldquo;{active.phrase}&rdquo;</p>
                {listening && pending && (
                  <p className="t5" style={{ color: tone.dim, marginTop: 12 }}>
                    🎙 Listening continuously{heardLive ? ` · heard “${heardLive}”` : " · just say it, no tap needed"}
                  </p>
                )}
              </div>
            )}

            {pending && (
              <>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 40 }}>
                  <Tag ok={tap ? true : null}>{tap ?? "tap"}</Tag>
                  {active.kind === "required" && <>
                    <Tag ok={transcript ? phraseOk : null}>{transcript ? `heard “${transcript}”` : "phrase"}</Tag>
                    <Tag ok={registered}>{registered ? "device key" : "device not registered"}</Tag>
                  </>}
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 24 }}>
                  <Pill variant="outline" onClick={() => { setTap("on-screen tap"); tapRef.current = "on-screen tap"; }}>Tap</Pill>
                  {active.kind === "required" && (
                    <Pill variant="outline" onClick={() => void speakPhrase()} disabled={recording}>{recording ? "Listening…" : "Say phrase"}</Pill>
                  )}
                  <Pill onClick={approveClick} disabled={recording}>{recording ? "Listening…" : transcriptRef.current ? "Approve" : "Approve (say phrase)"}</Pill>
                  <Pill variant="bad" onClick={() => answer("reject")}>Reject</Pill>
                  <Pill variant="outline" onClick={() => playDebate(active)}>Replay voices</Pill>
                </div>
              </>
            )}

            {!pending && active.response && (
              <p className="t5 text-w70" style={{ marginTop: 32 }}>
                Answered via {active.response.method}{active.response.transcript ? ` · “${active.response.transcript}”` : ""}
                {active.response.deviceKey ? ` · signed by ${active.response.deviceKey.slice(0, 10)}…` : ""}
              </p>
            )}
          </>
        )}
        {status && <p className="t5" style={{ marginTop: 24, color: failed ? tone.bad : tone.dim }}>{status}</p>}
      </Section>

      <Section index={2} eyebrow="Setup" title="This device" meta="Everything here stays on this device; only the signed approval leaves it.">
        <Grid cols={2}>
          <Row label="Listening mode" ok={listening} detail={listening ? `${installed ? "Installed app · " : ""}${tap ? `Always on · last tap received: ${tap}` : "Always on · tap your earbud once to test: it should show here."}` : "Start once; after that it stays on, even after reloads (click anywhere if the browser paused audio)."}>
            {!listening && <Pill onClick={startListening}>Start listening</Pill>}
          </Row>
          <Row label="Notifications" ok={push === "on"} detail={push === "unsupported" ? "Not supported in this browser." : push === "denied" ? "Permission denied in browser settings." : pushError ? `${pushError} (optional; approvals work without it)` : "Wakes this app when the agents need you."}>
            {push === "off" && <Pill onClick={enablePush}>Enable</Pill>}
          </Row>
          <Row label="Device key" ok={!!registered} detail={address ?? "…"}>
            <span />
          </Row>
        </Grid>
        {registered === false && address && (
          <Cell label="Registering this key on GuardianGuard" style={{ marginTop: 32 }}>
            <p className="t5 text-w100 font-mono" style={{ wordBreak: "break-all" }}>
              {address} · if this doesn&apos;t finish: cd agents && npx tsx src/scripts/add_device_key.ts {address}
            </p>
          </Cell>
        )}
      </Section>

      {approvals.some((a) => a.id !== active?.id) && (
        <Section index={3} eyebrow="History" title="Recent">
          {approvals.slice(0, 8).map((a) => (
            <button key={a.id} type="button" onClick={() => setFocusId(a.id)} className="border-t border-w10 t5"
              style={{ display: "flex", justifyContent: "space-between", width: "100%", padding: "18px 24px", marginBottom: 10, background: "#ffffff08", border: "1px solid #ffffff17", borderRadius: 14, color: "#fff", cursor: "pointer", textAlign: "left" }}>
              <span>{a.chain === "tachi" ? "Tachi" : "Hedera"} · {a.action} ${a.usd} · {new Date(a.createdAt).toLocaleTimeString()}</span>
              <span style={{ color: statusColor(a.status) }}>{a.status}</span>
            </button>
          ))}
        </Section>
      )}
    </AppShell>
  );
}

function Row({ label, ok, detail, children }: { label: string; ok: boolean; detail: string; children: React.ReactNode }) {
  return (
    <Cell accent={ok ? tone.ok : undefined}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div style={{ minWidth: 0 }}>
          <p className="t3 text-w100" style={{ fontSize: 26 }}><span style={{ color: ok ? tone.ok : tone.faint, fontSize: 14, verticalAlign: "middle", marginRight: 8 }}>{ok ? "●" : "○"}</span>{label}</p>
          <p className="t5 text-w70" style={{ marginTop: 18, wordBreak: "break-all", lineHeight: 1.45 }}>{detail}</p>
        </div>
        {children}
      </div>
    </Cell>
  );
}
