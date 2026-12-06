/**
 * End-to-end test of the Tachi (Bitcoin) side, driven through the agent server exactly like the PWA:
 * waits for a Tachi approval request, signs the TachiGuard EIP-712 approval with a registered test device
 * key, answers "approve calliope" + tap, then checks TachiGuard's on-chain decision count and the loan.
 *   npx tsx src/scripts/tachi_e2e.ts [--reject] [--timeout 300]
 * The test device key lives in data/ (git-ignored) and is registered on TachiGuard on first run.
 */
import "dotenv/config";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseAbi, type Hex } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { TACHI, isTachiDevice, readTachiLoan, tachiDecisions } from "../tachi/loan.js";
import { callTachi } from "../tachi/client.js";

const AGENT = process.env.AGENT_URL ?? "http://localhost:8787";
const reject = process.argv.includes("--reject");
const timeoutS = Number(process.argv[process.argv.indexOf("--timeout") + 1]) || 300;

const dir = new URL("../../data/", import.meta.url);
const file = new URL("tachi-test-device.json", dir);
mkdirSync(dir, { recursive: true });
const pk: Hex = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).pk : generatePrivateKey();
if (!existsSync(file)) writeFileSync(file, JSON.stringify({ pk }));
const device = privateKeyToAccount(pk);

if (!(await isTachiDevice(device.address))) {
  const r = await callTachi(TACHI.guard, parseAbi(["function addDeviceKey(address)"]), "addDeviceKey", [device.address]);
  console.log(`registered test device ${device.address} on TachiGuard: ${r.status === 1 ? "ok" : "FAILED"} ${r.link}`);
} else console.log(`test device ${device.address} already on TachiGuard`);

const before = await tachiDecisions(1);
const loanBefore = await readTachiLoan();
console.log(`before: HF ${loanBefore.healthFactor.toFixed(4)}, debt ${loanBefore.totalDebtUSD} tUSD, guard ${loanBefore.guardUsd} tUSD, TachiGuard decisions ${before.count}`);

type Req = { id: string; chain: string; kind: string; status: string; usd: number; action: string; phrase: string; lines: { calliope: string; selene: string } };
const deadline = Date.now() + timeoutS * 1000;
let req: Req | undefined;
while (Date.now() < deadline) {
  const list = (await fetch(`${AGENT}/approvals`).then((r) => r.json())) as Req[] | { approvals: Req[] };
  req = (Array.isArray(list) ? list : list.approvals).find((a) => a.chain === "tachi" && a.status === "pending");
  if (req) break;
  await new Promise((r) => setTimeout(r, 3000));
}
if (!req) {
  console.error(`no Tachi request within ${timeoutS} s`);
  process.exit(1);
}
console.log(`\nrequest ${req.id.slice(0, 8)}: ${req.kind} ${req.action} $${req.usd} on ${req.chain}`);
console.log(`  Calliope: ${req.lines.calliope}\n  Selene:   ${req.lines.selene}`);

const post = (path: string, body: unknown) =>
  fetch(`${AGENT}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

if (reject) {
  const r = await post(`/approvals/${req.id}/respond`, { decision: "reject", method: "screen", tap: true });
  console.log("rejected:", r.status, (await r.json()).status);
} else if (req.kind === "required") {
  const typed = await post(`/approvals/${req.id}/typed-data`, { deviceKey: device.address }).then((r) => r.json());
  if (typed.error) {
    console.error("typed data refused:", typed.error);
    process.exit(1);
  }
  const signature = await device.signTypedData({
    domain: typed.domain, types: typed.types, primaryType: typed.primaryType,
    message: { ...typed.message, amount: BigInt(typed.message.amount), nonce: BigInt(typed.message.nonce), expiry: BigInt(typed.message.expiry) },
  });
  const r = await post(`/approvals/${req.id}/respond`, { decision: "approve", transcript: "approve calliope", tap: true, method: "screen", signature });
  const j = await r.json();
  console.log(`approved: HTTP ${r.status} → ${j.status ?? j.error}`);
} else console.log("timer request: letting it run");

// Wait for TachiGuard to record the decision on Bitcoin.
let after = before;
const waitUntil = Date.now() + 180_000;
while (!reject && Date.now() < waitUntil) {
  await new Promise((r) => setTimeout(r, 5000));
  after = await tachiDecisions(1).catch(() => after); // Tachi RPC sometimes times out: keep polling
  if (after.count > before.count) break;
}
const loanAfter = await readTachiLoan();
console.log(`\nafter:  HF ${loanAfter.healthFactor.toFixed(4)}, debt ${loanAfter.totalDebtUSD} tUSD, guard ${loanAfter.guardUsd} tUSD, TachiGuard decisions ${after.count}`);
if (after.count > before.count) console.log(`decision #${after.decisions[0].id} on Tachi: ${after.decisions[0].decisionHash}\n${after.explorer}/address/${TACHI.guard}`);
process.exit(after.count > before.count || reject ? 0 : 1);
