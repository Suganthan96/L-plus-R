/**
 * Step 4: Test HIP-1215 Hedera Schedule Service (HSS)
 *
 * Tests the full propose → schedule → execute flow using GuardianGuard.proposeTimed()
 * which internally calls the HSS system contract at 0x16b.
 *
 * HSS Docs: https://hips.hedera.com/hip/hip-1215
 *           https://docs.hedera.com/evm/tutorials/hedera/hss-evm/part1-schedule-calls
 *
 * Key facts:
 *   - HSS contract: 0x000000000000000000000000000000000000016B
 *   - scheduleCall(to, expirySecond, gasLimit, value, callData) → (responseCode, scheduleAddress)
 *   - responseCode 22 = SUCCESS (Hedera native code)
 *   - expirySecond is ABSOLUTE unix timestamp (when it fires, not a delay!)
 *   - deleteSchedule(scheduleAddress) cancels; only creator can delete
 *   - hasScheduleCapacity(expirySecond, gasLimit) checks slot availability
 *
 * Test flow:
 *   1. Check schedule capacity for 60s from now
 *   2. Call GuardianGuard.proposeTimed() with a small REPAY action
 *      → This triggers scheduleCall() inside GuardianGuard
 *   3. Capture the proposalId and scheduleAddress from the ProposalCreated event
 *   4. Wait and verify on HashScan
 *   5. Cancel via GuardianGuard.cancel()
 */
import { createPublicClient, createWalletClient, http, parseAbi, keccak256, toHex, defineChain, decodeEventLog } from "viem";
import { privateKeyToAccount } from "viem/accounts";

const hederaTestnet = defineChain({
  id: 296, name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: ["https://testnet.hashio.io/api"] } },
});

const PRIVATE_KEY     = process.env.CALLIOPE_PK;
const GUARDIAN_GUARD  = "0xf2900aE20E931C68d17841860d80FCA249b86a88";
const HSS             = "0x000000000000000000000000000000000000016B";
const USDC            = "0x0000000000000000000000000000000000001549";
const BONZO_POOL      = "0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2";

if (!PRIVATE_KEY) { console.error("CALLIOPE_PK required"); process.exit(1); }

const account = privateKeyToAccount(PRIVATE_KEY);
const pc      = createPublicClient({ chain: hederaTestnet, transport: http() });
const wc      = createWalletClient({ account, chain: hederaTestnet, transport: http() });

const HSS_ABI = parseAbi([
  "function hasScheduleCapacity(uint256 expirySecond, uint256 gasLimit) view returns (bool)",
  "function scheduleCall(address to, uint256 expirySecond, uint256 gasLimit, uint64 value, bytes callData) returns (int64 responseCode, address scheduleAddress)",
  "function deleteSchedule(address scheduleAddress) returns (int64)",
]);

const GUARDIAN_ABI = parseAbi([
  "function proposeTimed(uint8 action, address asset, uint256 amount, address target, bytes extraData, bytes32 decisionHash) external returns (uint256 proposalId)",
  "function cancel(uint256 proposalId) external",
  "function proposals(uint256) view returns (uint8 action, address asset, uint256 amount, address target, bytes extraData, uint256 executeAfter, address scheduleAddress, bool executed, bool cancelled)",
  "function proposalCount() view returns (uint256)",
  "event ProposalCreated(uint256 indexed proposalId, uint256 executeAfter, address scheduleAddress)",
  "event ProposalCancelled(uint256 indexed proposalId)",
]);

console.log("=== Step 4: HIP-1215 Schedule Service test ===\n");
console.log("HSS contract:    ", HSS);
console.log("GuardianGuard:   ", GUARDIAN_GUARD);
console.log("Wallet:          ", account.address);

// --- 1. Check schedule capacity ---
const expiryAt = BigInt(Math.floor(Date.now() / 1000) + 90); // 90s from now
console.log(`\n[1/4] Checking schedule capacity for t+90s (${expiryAt})...`);
try {
  const hasCapacity = await pc.readContract({
    address: HSS, abi: HSS_ABI,
    functionName: "hasScheduleCapacity",
    args: [expiryAt, 300_000n],
  });
  console.log(`  hasScheduleCapacity: ${hasCapacity}`);
  if (!hasCapacity) {
    console.log("  ⚠️  No capacity — try a different time");
    process.exit(1);
  }
} catch (e) {
  console.log("  hasScheduleCapacity: could not check —", e.shortMessage?.slice(0,80));
  console.log("  Continuing anyway (function may not be supported on this node version)");
}

// --- 2. Call GuardianGuard.proposeTimed() ---
// This calls HSS.scheduleCall() internally
const decisionHash  = keccak256(toHex("test-hss-" + Date.now()));
const TEST_AMOUNT   = 1_000_000n; // $1 USDC — below withoutHumanLimit ($5)

console.log("\n[2/4] Calling GuardianGuard.proposeTimed() → triggers HSS.scheduleCall()...");
console.log("  asset:  USDC, amount: $1, action: REPAY");

let proposalId = 0n;
let scheduleAddress = "0x0000000000000000000000000000000000000000";

try {
  const hash = await wc.writeContract({
    address: GUARDIAN_GUARD,
    abi: GUARDIAN_ABI,
    functionName: "proposeTimed",
    args: [0, USDC, TEST_AMOUNT, BONZO_POOL, "0x", decisionHash],
    gas: 500_000n,
  });
  const receipt = await pc.waitForTransactionReceipt({ hash });

  console.log(`  tx hash: ${hash}`);
  console.log(`  status:  ${receipt.status}`);
  console.log(`  HashScan: https://hashscan.io/testnet/transaction/${hash}`);

  if (receipt.status === "success") {
    // Parse ProposalCreated event
    for (const log of receipt.logs) {
      try {
        const decoded = decodeEventLog({
          abi: GUARDIAN_ABI,
          data: log.data,
          topics: log.topics,
        });
        if (decoded.eventName === "ProposalCreated") {
          proposalId      = decoded.args.proposalId;
          scheduleAddress = decoded.args.scheduleAddress;
          console.log(`\n✅ ProposalCreated event:`);
          console.log(`   proposalId:      #${proposalId}`);
          console.log(`   executeAfter:    ${new Date(Number(decoded.args.executeAfter) * 1000).toISOString()}`);
          console.log(`   scheduleAddress: ${scheduleAddress}`);
        }
      } catch {}
    }
  } else {
    console.log("  ⚠️  tx reverted — HSS may not be available on this node version");
  }
} catch (e) {
  console.log("  ❌ proposeTimed error:", e.shortMessage?.slice(0,120));
  if (e.cause?.shortMessage) console.log("    cause:", e.cause.shortMessage.slice(0,120));
}

// --- 3. Read proposal state ---
if (proposalId > 0n) {
  console.log("\n[3/4] Reading proposal state from contract...");
  try {
    const p = await pc.readContract({
      address: GUARDIAN_GUARD, abi: GUARDIAN_ABI,
      functionName: "proposals", args: [proposalId],
    });
    console.log("  action:        ", ["REPAY","ADD_COLLATERAL","SWAP"][p[0]]);
    console.log("  executeAfter:  ", new Date(Number(p[5]) * 1000).toISOString());
    console.log("  scheduleAddr:  ", p[6]);
    console.log("  executed:      ", p[7]);
    console.log("  cancelled:     ", p[8]);

    if (p[6] !== "0x0000000000000000000000000000000000000000") {
      console.log(`\n  🔗 Schedule on HashScan: https://hashscan.io/testnet/schedule/${p[6]}`);
    }
  } catch (e) {
    console.log("  read error:", e.shortMessage?.slice(0,80));
  }

  // --- 4. Cancel the proposal (cleanup) ---
  console.log("\n[4/4] Cancelling proposal (cleanup)...");
  try {
    const cancelHash = await wc.writeContract({
      address: GUARDIAN_GUARD, abi: GUARDIAN_ABI,
      functionName: "cancel", args: [proposalId],
      gas: 300_000n,
    });
    const cancelReceipt = await pc.waitForTransactionReceipt({ hash: cancelHash });
    console.log(`  ✅ Cancelled (tx: ${cancelHash}, status: ${cancelReceipt.status})`);
  } catch(e) {
    console.log("  cancel error:", e.shortMessage?.slice(0,80));
  }
}

console.log("\n=== HIP-1215 Schedule Service test complete ===");
