/**
 * Real guarded swap on SaucerSwap through the Agent Kit tool (all policies active):
 * the guard sells 1 WHBAR for USDC to the owner. The directional DEX policy allows it only
 * when the pool pays at least the network rate (Hedera 0x168) minus 5%.
 * Usage: cd agents && npx tsx src/scripts/swap_proof.ts
 */
import "dotenv/config";
import { keccak256, toHex } from "viem";
import { runGuardianExecute, buildSwapExtraData } from "../tools/guardian.js";
import { WHBAR, SAUCER_ROUTER } from "../config.js";
import { dexHbarUsd } from "../tools/prices.js";

const amount = 100_000_000n; // 1 WHBAR
const { extraData, quoteOut, path } = await buildSwapExtraData(WHBAR as `0x${string}`, amount);
console.log(`route ${path.join(" -> ")}, quote ${Number(quoteOut) / 1e6} USDC, pool HBAR price $${(await dexHbarUsd()).toFixed(4)}`);
const r = await runGuardianExecute({
  action: "SWAP", asset: WHBAR as `0x${string}`, amount: amount.toString(), target: SAUCER_ROUTER as `0x${string}`,
  extraData, decisionHash: keccak256(toHex(`swap-proof: sell 1 WHBAR for USDC ${Date.now()}`)),
});
console.log(r);
if (r.txHash) console.log(`https://hashscan.io/testnet/transaction/${r.txHash}`);
process.exit(r.success ? 0 : 1);
