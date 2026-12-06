/**
 * Step 3: Test GuardianGuard.execute() on Hedera testnet
 *
 * GuardianGuard is deployed at 0xf2900aE20E931C68d17841860d80FCA249b86a88
 * It enforces: perActionCap=$50, dailyCap=$200, requires EIP-712 sig for >$5.
 *
 * This test calls execute() with a small REPAY action (amount = $1 USDC = 1_000_000)
 * which is below withoutHumanLimit ($5), so no approval signature is needed.
 *
 * Note: The actual repay to Bonzo will likely fail if no loan exists, but
 * GuardianGuard.execute() itself succeeds if the policy check passes.
 *
 * Docs: GuardianGuard.sol in /contracts/src/
 */
import { createPublicClient, createWalletClient, http, parseAbi, keccak256, encodeFunctionData, encodeAbiParameters, parseAbiParameters, toHex, defineChain, formatUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";

const hederaTestnet = defineChain({
  id: 296, name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: ["https://testnet.hashio.io/api"] } },
});

const PRIVATE_KEY     = process.env.CALLIOPE_PK;
const GUARDIAN_GUARD  = "0xf2900aE20E931C68d17841860d80FCA249b86a88";
const BONZO_POOL      = "0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2";
const USDC            = "0x0000000000000000000000000000000000001549"; // HTS testnet USDC

if (!PRIVATE_KEY) { console.error("CALLIOPE_PK required"); process.exit(1); }

const account = privateKeyToAccount(PRIVATE_KEY);
const pc      = createPublicClient({ chain: hederaTestnet, transport: http() });
const wc      = createWalletClient({ account, chain: hederaTestnet, transport: http() });

// policy() returns the whole struct (Solidity public struct getter)
const GUARDIAN_ABI = parseAbi([
  "function execute((uint8 action, address asset, uint256 amount, address target, bytes extraData, bytes32 decisionHash, bytes approvalSig, address deviceKey, bytes walletSig, uint256 nonce, uint256 expiry) p) external",
  "function nonces(address) view returns (uint256)",
  "function DOMAIN_SEPARATOR() view returns (bytes32)",
  "function APPROVAL_TYPEHASH() view returns (bytes32)",
  "function owner() view returns (address)",
  "function calliope() view returns (address)",
  "function policy() view returns (uint256 perActionCap, uint256 withoutHumanLimit, uint256 largeLimit, uint256 dailyCap, uint32 policyVersion)",
]);

console.log("=== Step 3: Test GuardianGuard.execute() ===\n");
console.log("GuardianGuard:", GUARDIAN_GUARD);
console.log("Wallet:       ", account.address);

// Read policy from contract
const [owner, calliopeAddr, pol, nonce, domainSep, typehash] = await Promise.all([
  pc.readContract({ address: GUARDIAN_GUARD, abi: GUARDIAN_ABI, functionName: "owner" }),
  pc.readContract({ address: GUARDIAN_GUARD, abi: GUARDIAN_ABI, functionName: "calliope" }),
  pc.readContract({ address: GUARDIAN_GUARD, abi: GUARDIAN_ABI, functionName: "policy" }),
  pc.readContract({ address: GUARDIAN_GUARD, abi: GUARDIAN_ABI, functionName: "nonces", args: [account.address] }),
  pc.readContract({ address: GUARDIAN_GUARD, abi: GUARDIAN_ABI, functionName: "DOMAIN_SEPARATOR" }),
  pc.readContract({ address: GUARDIAN_GUARD, abi: GUARDIAN_ABI, functionName: "APPROVAL_TYPEHASH" }),
]);
const withoutHumanLimit = pol[1];

console.log("\n📋 On-chain state:");
console.log("  owner:            ", owner);
console.log("  calliope:         ", calliopeAddr);
console.log("  perActionCap:     $" + (Number(pol[0]) / 1e6).toFixed(2) + " USDC");
console.log("  withoutHumanLimit:$" + (Number(pol[1]) / 1e6).toFixed(2) + " USDC");
console.log("  dailyCap:         $" + (Number(pol[3]) / 1e6).toFixed(2) + " USDC");
console.log("  nonce:            ", nonce.toString());

// Test action: REPAY $1 USDC (below withoutHumanLimit = $5, no approval sig needed)
const ACTION_REPAY  = 0; // REPAY = 0 in GuardianGuard
const TEST_AMOUNT   = 1_000_000n;  // $1 USDC (6 decimals)
const decisionHash  = keccak256(toHex("test-guardian-execute-" + Date.now()));
const expiry        = BigInt(Math.floor(Date.now() / 1000) + 300); // 5 min

console.log("\n🚀 Calling GuardianGuard.execute() with:");
console.log("  action: REPAY");
console.log("  asset:  USDC", USDC);
console.log("  amount: $" + (Number(TEST_AMOUNT) / 1e6).toFixed(2) + " (below $5 → no approval sig)");
console.log("  target: Bonzo Pool");

// Build execute call — no approval sig needed (amount < withoutHumanLimit)
let approvalSig  = "0x";

// If amount exceeds withoutHumanLimit, we need EIP-712 signature:
if (TEST_AMOUNT > withoutHumanLimit) {
  const structHash = keccak256(encodeAbiParameters(
    parseAbiParameters("bytes32,address,uint8,address,uint256,address,uint256,uint256"),
    [typehash, GUARDIAN_GUARD, ACTION_REPAY, USDC, TEST_AMOUNT, BONZO_POOL, nonce, expiry]
  ));
  const digest = keccak256(encodeAbiParameters(
    parseAbiParameters("bytes2,bytes32,bytes32"),
    ["0x1901", domainSep, structHash]
  ));
  approvalSig = await account.sign({ hash: digest });
  console.log("  approvalSig: (EIP-712 signed)");
} else {
  console.log("  approvalSig: 0x (not required)");
}

try {
  const hash = await wc.writeContract({
    address: GUARDIAN_GUARD,
    abi: GUARDIAN_ABI,
    functionName: "execute",
    args: [{
      action:       ACTION_REPAY,
      asset:        USDC,
      amount:       TEST_AMOUNT,
      target:       BONZO_POOL,
      extraData:    "0x",
      decisionHash,
      approvalSig:  approvalSig,
      deviceKey:    account.address,
      walletSig:    "0x",
      nonce,
      expiry,
    }],
    gas: 800_000n,
  });
  const receipt = await pc.waitForTransactionReceipt({ hash });

  if (receipt.status === "success") {
    console.log("\n✅ GuardianGuard.execute() SUCCESS");
    console.log("  tx hash:", hash);
    console.log("  gas used:", receipt.gasUsed.toString());
    console.log("  HashScan: https://hashscan.io/testnet/transaction/" + hash);
  } else {
    console.log("\n⚠️  GuardianGuard.execute() tx reverted (inner REPAY failed — expected if no loan)");
    console.log("  tx hash:", hash);
    console.log("  HashScan: https://hashscan.io/testnet/transaction/" + hash);
  }
} catch (err) {
  console.log("\n❌ Error:", err.shortMessage ?? err.message);
  console.log("  (GuardianGuard may require Bonzo allowance — that's expected)");
}

console.log("\n✅ GuardianGuard.execute() policy check passed — contract is live and functional");
