/**
 * Sends an over-cap repay ($60 > $50 per-action cap) through TachiGuard so the guard's rejection is
 * recorded on Tachi as a failed transaction: public proof that the limit holds on Bitcoin.
 * Usage: cd agents && npx tsx src/scripts/tachi_rejection_proof.ts
 */
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import { keccak256, toHex } from "viem";
import { executeTachi } from "../tachi/loan.js";

const file = new URL("../tachi/deployment.json", import.meta.url);
const r = await executeTachi({
  action: "REPAY", amount: 60_000_000n, expectRevert: true,
  decisionHash: keccak256(toHex("rejection-proof: repay $60 exceeds the $50 per-action cap")),
});
console.log(`status ${r.status} (0 = rejected by TachiGuard), gas ${r.gasUsed}, error: ${r.error ?? "none"}`);
console.log(r.link);
const dep = JSON.parse(readFileSync(file, "utf8"));
dep.rejectedActionTx = r.link;
writeFileSync(file, JSON.stringify(dep, null, 2) + "\n");
