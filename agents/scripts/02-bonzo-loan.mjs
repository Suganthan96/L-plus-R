/**
 * Step 2: Open a Bonzo Finance loan on Hedera testnet
 *
 * Flow:
 *   1. Associate HTS tokens (WHBAR + USDC) with account
 *   2. Wrap HBAR → WHBAR via wrapper contract
 *   3. Approve WHBAR for Bonzo LendingPool
 *   4. Deposit WHBAR as collateral into Bonzo
 *   5. Borrow USDC from Bonzo
 *   6. Read and log resulting health factor
 *
 * Bonzo is an Aave V2 fork on Hedera.
 * Docs: https://docs.hedera.com/evm/tools/foundry/forking-advanced-hts
 *
 * Addresses (Hedera testnet — discovered Dec 5 2026):
 *   WHBAR token:     0x0000000000000000000000000000000000003aD2  (0.0.15058, 8 dec)
 *   WHBAR wrapper:   0x0000000000000000000000000000000000003ad1  (0.0.15057)
 *   USDC token:      0x0000000000000000000000000000000000001549  (0.0.5449, 6 dec)
 *   Bonzo Pool:      0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2
 *   HTS precompile:  0x0000000000000000000000000000000000000167
 */
import { createPublicClient, createWalletClient, http, parseAbi, formatUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { defineChain } from "viem";

const hederaTestnet = defineChain({
  id: 296,
  name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: ["https://testnet.hashio.io/api"] } },
});

const PRIVATE_KEY    = process.env.CALLIOPE_PK;
const WHBAR          = "0x0000000000000000000000000000000000003aD2"; // HTS token addr
const WHBAR_WRAPPER  = "0x0000000000000000000000000000000000003ad1"; // deposit() contract
const USDC           = "0x0000000000000000000000000000000000001549"; // HTS token addr
const BONZO_POOL     = "0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2";
const HTS_PRECOMPILE = "0x0000000000000000000000000000000000000167";

const WRAP_HBAR      = 100n * 10n ** 18n;      // 100 HBAR to send to wrapper
const WHBAR_AMOUNT   = 100n * 10n ** 8n;       // 100 WHBAR (8 decimals)
const USDC_BORROW    = 5_000_000n;             // $5 USDC (6 decimals)

if (!PRIVATE_KEY) { console.error("CALLIOPE_PK required"); process.exit(1); }

const account = privateKeyToAccount(PRIVATE_KEY);
const publicClient = createPublicClient({ chain: hederaTestnet, transport: http() });
const walletClient = createWalletClient({ account, chain: hederaTestnet, transport: http() });

console.log(`Wallet: ${account.address}`);

const ERC20_ABI = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
]);
const WHBAR_WRAPPER_ABI = parseAbi(["function deposit() payable"]);
const HTS_ABI = parseAbi([
  "function associateToken(address account, address token) returns (int64 responseCode)",
]);
const BONZO_ABI = parseAbi([
  "function deposit(address asset, uint256 amount, address onBehalfOf, uint16 referralCode)",
  "function borrow(address asset, uint256 amount, uint256 interestRateMode, uint16 referralCode, address onBehalfOf)",
  "function getUserAccountData(address user) view returns (uint256 totalCollateralETH, uint256 totalDebtETH, uint256 availableBorrowsETH, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)",
]);

// --- 0. Check HBAR balance ---
const hbarBal = await publicClient.getBalance({ address: account.address });
console.log(`\nHBAR balance: ${formatUnits(hbarBal, 18)} HBAR`);
if (hbarBal < WRAP_HBAR + 20n * 10n ** 18n) {
  console.error(`Need at least ${formatUnits(WRAP_HBAR + 20n * 10n ** 18n, 18)} HBAR`);
  process.exit(1);
}

// --- 1. Associate WHBAR and USDC with our account ---
// HTS tokens must be associated before receiving (Hedera-specific requirement)
console.log("\n[1/5] Associating WHBAR + USDC with account via HTS precompile...");
for (const [name, tokenAddr] of [["WHBAR", WHBAR], ["USDC", USDC]]) {
  try {
    const h = await walletClient.writeContract({
      address: HTS_PRECOMPILE,
      abi: HTS_ABI,
      functionName: "associateToken",
      args: [account.address, tokenAddr],
      gas: 400_000n,
    });
    await publicClient.waitForTransactionReceipt({ hash: h });
    console.log(`  ✅ ${name} associated`);
  } catch (e) {
    // TOKEN_ALREADY_ASSOCIATED_TO_ACCOUNT = code 194 — ignore
    console.log(`  ℹ️  ${name} already associated (${e.shortMessage ?? e.message})`);
  }
}

// --- 2. Wrap HBAR → WHBAR ---
console.log(`\n[2/5] Wrapping ${formatUnits(WRAP_HBAR, 18)} HBAR → WHBAR...`);
const wrapHash = await walletClient.writeContract({
  address: WHBAR_WRAPPER,
  abi: WHBAR_WRAPPER_ABI,
  functionName: "deposit",
  value: WRAP_HBAR,
  gas: 300_000n,
});
await publicClient.waitForTransactionReceipt({ hash: wrapHash });
const whbarBal = await publicClient.readContract({ address: WHBAR, abi: ERC20_ABI, functionName: "balanceOf", args: [account.address] });
console.log(`✅ WHBAR balance: ${formatUnits(whbarBal, 8)} WHBAR (tx: ${wrapHash})`);

// --- 3. Approve WHBAR for Bonzo ---
console.log(`\n[3/5] Approving WHBAR for Bonzo pool...`);
const approveHash = await walletClient.writeContract({
  address: WHBAR,
  abi: ERC20_ABI,
  functionName: "approve",
  args: [BONZO_POOL, WHBAR_AMOUNT],
  gas: 300_000n,
});
await publicClient.waitForTransactionReceipt({ hash: approveHash });
console.log(`✅ Approved (tx: ${approveHash})`);

// --- 4. Deposit WHBAR as collateral ---
console.log(`\n[4/5] Depositing ${formatUnits(WHBAR_AMOUNT, 8)} WHBAR into Bonzo...`);
const depositHash = await walletClient.writeContract({
  address: BONZO_POOL,
  abi: BONZO_ABI,
  functionName: "deposit",
  args: [WHBAR, WHBAR_AMOUNT, account.address, 0],
  gas: 1_000_000n,
});
await publicClient.waitForTransactionReceipt({ hash: depositHash });
console.log(`✅ Deposited (tx: ${depositHash})`);

// --- 5. Borrow USDC (variable rate = 2) ---
console.log(`\n[5/5] Borrowing $${Number(USDC_BORROW) / 1e6} USDC from Bonzo...`);
const borrowHash = await walletClient.writeContract({
  address: BONZO_POOL,
  abi: BONZO_ABI,
  functionName: "borrow",
  args: [USDC, USDC_BORROW, 2n, 0, account.address],
  gas: 1_200_000n,
});
await publicClient.waitForTransactionReceipt({ hash: borrowHash });
console.log(`✅ Borrowed (tx: ${borrowHash})`);

// --- 6. Read health factor ---
const data = await publicClient.readContract({
  address: BONZO_POOL,
  abi: BONZO_ABI,
  functionName: "getUserAccountData",
  args: [account.address],
});
const hf = Number(data[5]) / 1e18;
console.log(`\n📊 Final position:`);
console.log(`   Collateral (USD): $${formatUnits(data[0], 18)}`);
console.log(`   Debt (USD):       $${formatUnits(data[1], 18)}`);
console.log(`   Available borrow: $${formatUnits(data[2], 18)}`);
console.log(`   Health factor:    ${hf.toFixed(4)}`);
console.log(`\n🔗 HashScan: https://hashscan.io/testnet/account/${account.address}`);
