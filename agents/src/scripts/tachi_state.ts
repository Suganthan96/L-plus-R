/**
 * Tachi (Bitcoin signet) loan helper for testing the guardian end to end with the mock tBTC/tUSD.
 *   npx tsx src/scripts/tachi_state.ts            read the loan
 *   npx tsx src/scripts/tachi_state.ts --refresh  post a fresh BTC/USD median to the feed first
 *   npx tsx src/scripts/tachi_state.ts --danger   borrow 98% of the remaining room: HF lands near liquidation
 */
import "dotenv/config";
import { parseAbi } from "viem";
import { readTachiLoan, refreshBtcFeed, TACHI } from "../tachi/loan.js";
import { tachiBalanceSats, readTachi, callTachi, tachiIdentity } from "../tachi/client.js";

const VAULT = parseAbi([
  "function getUserAccountData(address) view returns (uint256,uint256,uint256,uint256,uint256,uint256)",
  "function borrow(uint256)",
]);

const before = await tachiBalanceSats();
if (process.argv.includes("--refresh") || process.argv.includes("--danger")) {
  const r = await refreshBtcFeed(0, 0);
  console.log("feed post:", r?.status, r?.link);
}
if (process.argv.includes("--danger")) {
  const d = await readTachi<readonly bigint[]>(TACHI.vault, VAULT, "getUserAccountData", [tachiIdentity().address]);
  const amt = (d[2] * 98n) / 100n;
  if (amt < 10_000n) console.log("already at the borrow limit");
  else {
    const r = await callTachi(TACHI.vault, VAULT, "borrow", [amt]);
    console.log(`borrow ${Number(amt) / 1e6} tUSD:`, r.status, r.link);
  }
}
console.log(await readTachiLoan());
console.log("sats", before, "->", await tachiBalanceSats());
