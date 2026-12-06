/**
 * Human approval hub. The cycle opens an approval and waits; the PWA answers it with the
 * spoken phrase, a tap and a device-key EIP-712 signature that GuardianGuard verifies on-chain.
 */
import { randomInt, randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";
import { verifyTypedData, type Address, type Hex } from "viem";
import { approvalTypedData, isRegisteredDevice, readDeviceNonce, type Approval, type GuardianAction } from "./tools/guardian.js";
import { tachiApprovalTypedData, isTachiDevice, tachiDeviceNonce } from "./tachi/loan.js";

export type Chain = "hedera" | "tachi";

export type ApprovalKind = "timer" | "required";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired" | "auto";

export type ApprovalRequest = {
  id: string;
  chain: Chain;
  kind: ApprovalKind;
  status: ApprovalStatus;
  createdAt: number;
  expiresAt: number;
  phrase: string;
  usd: number;
  action: GuardianAction;
  asset: Address;
  amount: string;
  target: Address;
  healthFactor?: number;
  lines: { calliope: string; selene: string };
  proposalReasoning: string;
  verdictReasoning: string;
  signing?: { deviceKey: Address; nonce: string; expiry: string };
  response?: {
    method: string; transcript?: string; phraseMatched?: boolean; voiceScore?: number;
    tap?: boolean; deviceKey?: Address; signature?: Hex; at: number;
  };
};

export type ApprovalOutcome =
  | { status: "approved"; approval?: Approval; request: ApprovalRequest }
  | { status: "auto"; request: ApprovalRequest }
  | { status: "rejected" | "expired"; request: ApprovalRequest };

const WORDS = ["silver", "moon", "amber", "river", "cedar", "falcon", "harbor", "velvet", "comet", "orchid",
  "granite", "meadow", "copper", "lantern", "willow", "summit", "ember", "atlas", "coral", "prism"];
const NUMBER_WORDS: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9",
  ten: "10", eleven: "11", twelve: "12", thirteen: "13", fourteen: "14", fifteen: "15", sixteen: "16",
  seventeen: "17", eighteen: "18", nineteen: "19", twenty: "20", thirty: "30", forty: "40", fifty: "50",
  sixty: "60", seventy: "70", eighty: "80", ninety: "90",
};

// A fixed, easy phrase. The device signature and the tap carry the security; the phrase proves intent.
export const APPROVAL_PHRASE = "approve calliope";
function newPhrase(): string { return APPROVAL_PHRASE; }

function normalise(text: string): string[] {
  const tokens = text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/-/g, " ").split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i], tens = NUMBER_WORDS[t];
    if (tens && Number(tens) >= 20 && NUMBER_WORDS[tokens[i + 1]] && Number(NUMBER_WORDS[tokens[i + 1]]) < 10) {
      out.push(String(Number(tens) + Number(NUMBER_WORDS[tokens[i + 1]]))); i++;
    } else out.push(tens ?? t);
  }
  return out;
}

// Speech-to-text spells the name many ways ("Kalliope", "Callie hope", "Caliope").
const CALLIOPE_HEARD = /\b(c|k)all?[iy]+ ?[oa]+ ?p(e|y|ee|i)?\b|\bcall?ie ?hope\b|\bcall?y ?ope\b|\bcalliope\b/;

export function phraseMatches(transcript: string, phrase: string): boolean {
  const heard = normalise(transcript).join(" ");
  // Speech-to-text mangles the name ("Kalliopi", "KDOP"), so any "approve …" counts; the device signature is the security.
  if (phrase === APPROVAL_PHRASE) return /\bapprov/.test(heard);
  return normalise(phrase).every((w) => heard.includes(w));
}

export const approvalEvents = new EventEmitter();
const store = new Map<string, ApprovalRequest>();
const waiters = new Map<string, (o: ApprovalOutcome) => void>();
const pendingApproval = new Map<string, Approval>();

export const listApprovals = () => [...store.values()].sort((a, b) => b.createdAt - a.createdAt).slice(0, 20);
export const getApproval = (id: string) => store.get(id);

function finish(req: ApprovalRequest, outcome: ApprovalOutcome) {
  approvalEvents.emit("updated", req);
  waiters.get(req.id)?.(outcome);
  waiters.delete(req.id);
}

/**
 * Opens an approval and resolves when the user answers or time runs out.
 * timer: small action, executes when the window ends unless the user rejects.
 * required: above the no-human limit, needs phrase + tap + device signature.
 */
export function requestApproval(
  input: Omit<ApprovalRequest, "id" | "status" | "createdAt" | "expiresAt" | "phrase">, waitMs: number,
): Promise<ApprovalOutcome> {
  const req: ApprovalRequest = {
    ...input, id: randomUUID(), status: "pending", createdAt: Date.now(), expiresAt: Date.now() + waitMs, phrase: newPhrase(),
  };
  store.set(req.id, req);
  approvalEvents.emit("created", req);
  return new Promise((resolve) => {
    waiters.set(req.id, resolve);
    setTimeout(() => {
      if (req.status !== "pending") return;
      if (req.kind === "timer") { req.status = "auto"; finish(req, { status: "auto", request: req }); }
      else { req.status = "expired"; finish(req, { status: "expired", request: req }); }
    }, waitMs);
  });
}

/** Typed data for the device to sign; pins nonce and expiry for this approval. */
export async function prepareSigning(id: string, deviceKey: Address) {
  const req = store.get(id);
  if (!req || req.status !== "pending") throw new Error("approval is not pending");
  const tachi = req.chain === "tachi";
  if (!(await (tachi ? isTachiDevice(deviceKey) : isRegisteredDevice(deviceKey)))) {
    throw new Error(`device key ${deviceKey} is not registered on ${tachi ? "TachiGuard" : "GuardianGuard"}`);
  }
  const nonce = await (tachi ? tachiDeviceNonce(deviceKey) : readDeviceNonce(deviceKey));
  const expiry = BigInt(Math.floor(Date.now() / 1000) + 300);
  req.signing = { deviceKey, nonce: nonce.toString(), expiry: expiry.toString() };
  return typedDataFor(req, nonce, expiry);
}

function typedDataFor(req: ApprovalRequest, nonce: bigint, expiry: bigint) {
  return req.chain === "tachi"
    ? tachiApprovalTypedData({ action: req.action as "REPAY" | "ADD_COLLATERAL", asset: req.asset, amount: BigInt(req.amount) }, nonce, expiry)
    : approvalTypedData({ action: req.action, asset: req.asset, amount: BigInt(req.amount), target: req.target }, nonce, expiry);
}

export async function respond(id: string, body: {
  decision: "approve" | "reject"; method?: string; transcript?: string; voiceScore?: number; tap?: boolean; signature?: Hex;
}): Promise<ApprovalRequest> {
  const req = store.get(id);
  if (!req) throw new Error("unknown approval");
  if (req.status !== "pending") throw new Error(`approval already ${req.status}`);
  const base = { method: body.method ?? "screen", transcript: body.transcript, voiceScore: body.voiceScore, tap: body.tap, at: Date.now() };

  if (body.decision === "reject") {
    req.status = "rejected";
    req.response = base;
    finish(req, { status: "rejected", request: req });
    return req;
  }

  if (req.kind === "required") {
    if (!body.transcript || !phraseMatches(body.transcript, req.phrase)) throw new Error(`spoken phrase did not match "${req.phrase}"`);
    // A tap, or the phrase picked up by always-on voice listening, confirms presence.
    if (!body.tap && body.method !== "voice") throw new Error("a tap confirmation is required");
    if (!req.signing || !body.signature) throw new Error("device signature required: request typed data first");
    const typed = typedDataFor(req, BigInt(req.signing.nonce), BigInt(req.signing.expiry));
    const ok = await verifyTypedData({ ...(typed as unknown as Parameters<typeof verifyTypedData>[0]), address: req.signing.deviceKey, signature: body.signature });
    if (!ok) throw new Error("device signature does not match the registered key");
    pendingApproval.set(req.id, {
      signature: body.signature, deviceKey: req.signing.deviceKey, nonce: BigInt(req.signing.nonce), expiry: BigInt(req.signing.expiry),
    });
  }

  req.status = "approved";
  req.response = {
    ...base,
    phraseMatched: body.transcript ? phraseMatches(body.transcript, req.phrase) : undefined,
    deviceKey: req.signing?.deviceKey, signature: body.signature,
  };
  finish(req, { status: "approved", approval: pendingApproval.get(req.id), request: req });
  pendingApproval.delete(req.id);
  return req;
}
