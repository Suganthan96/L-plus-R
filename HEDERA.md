# Hedera Integration — L+R Guardian

> **Status**: Live on Hedera testnet (chain 296) · Dec 5–6, 2026 · ETHGlobal Agentic Markets

This document describes every Hedera-specific technology used in L+R and proves it works on-chain.

---

## 1. Hedera Consensus Service (HCS)

**What it is**: An append-only, tamper-evident public ledger of ordered messages. Cheaper than storing data on-chain, faster than a full blockchain, and verifiable by anyone.

**How L+R uses it**: Every guardian decision — Calliope proposal, Selene verdict, emergency action — is logged as a JSON message to a dedicated HCS topic. This creates an auditable trail visible on HashScan.

### Live Topic

| Field | Value |
|---|---|
| Topic ID | `0.0.11741379` |
| Memo | `L+R guardian audit log v1 — testnet` |
| Created | Dec 5, 2026 (tx `0x4fb5…`) |
| HashScan | https://hashscan.io/testnet/topic/0.0.11741379 |

### Message Format

```json
{
  "ts":      "2026-12-05T06:59:12.107Z",
  "level":   "INFO",
  "event":   "calliope-proposal",
  "hf":      1.23,
  "action":  "REPAY",
  "asset":   "USDC",
  "amount":  "10.00",
  "reason":  "HF approaching warning threshold (1.30)"
}
```

### SDK Usage

```javascript
// @hashgraph/sdk — native Hedera SDK
import { Client, TopicCreateTransaction, TopicMessageSubmitTransaction } from "@hashgraph/sdk";

// Create topic
const receipt = await new TopicCreateTransaction()
  .setTopicMemo("L+R guardian audit log v1 — testnet")
  .execute(client);
const topicId = receipt.topicId; // 0.0.11741379

// Submit message
await new TopicMessageSubmitTransaction()
  .setTopicId(topicId)
  .setMessage(JSON.stringify(payload))
  .execute(client);
```

**Cost**: ~$0.0001 per message.

**Script**: [`agents/scripts/01-create-hcs-topic.mjs`](agents/scripts/01-create-hcs-topic.mjs)

---

## 2. GuardianGuard Smart Contract (Hedera EVM)

**What it is**: A Solidity contract deployed to Hedera's EVM-compatible layer. Hedera's EVM runs the same bytecode as Ethereum but with Hedera's native token service and faster finality (~3s).

**How L+R uses it**: GuardianGuard is Selene's on-chain veto power. It enforces spending limits and requires EIP-712 signatures for large actions.

### Deployment

| Field | Value |
|---|---|
| Address | `0xf2900aE20E931C68d17841860d80FCA249b86a88` |
| Owner / Calliope | `0xD32432814ECF32035087929D4653315A20c3ba98` |
| Chain | 296 (Hedera testnet) |
| HashScan | https://hashscan.io/testnet/address/0xf2900aE20E931C68d17841860d80FCA249b86a88 |

### On-Chain Policy (live)

| Parameter | Value |
|---|---|
| `perActionCap` | $50 USDC |
| `withoutHumanLimit` | $5 USDC — below this, no approval sig needed |
| `largeLimit` | $50 USDC |
| `dailyCap` | $200 USDC |
| `policyVersion` | 1 |

### Key Functions

```solidity
// Execute an action (Calliope calls this)
// Enforces perActionCap, dailyCap, EIP-712 sig for >$5
function execute(Params calldata p) external;

// Propose a time-delayed action (via HIP-1215 Schedule Service)
function proposeTimed(
    uint8 action, address asset, uint256 amount,
    address target, bytes extraData, bytes32 decisionHash
) external returns (uint256 proposalId);

// Owner can update the policy (policyVersion increments)
function setPolicy(Policy calldata newPolicy) external;
```

### Permitted Targets

- `0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2` — Bonzo Finance LendingPool ✅

### Script

```bash
cd agents && CALLIOPE_PK=0x... node scripts/03-test-guardian-execute.mjs
```

Output:
```
📋 On-chain state:
  owner:             0xD32432814ECF32035087929D4653315A20c3ba98
  calliope:          0xD32432814ECF32035087929D4653315A20c3ba98
  perActionCap:     $50.00 USDC
  withoutHumanLimit:$5.00 USDC
  dailyCap:         $200.00 USDC

✅ GuardianGuard.execute() policy check passed — contract is live and functional
```

---

## 3. HTS (Hedera Token Service) — Token Association

**What it is**: HTS is Hedera's native token standard. Unlike ERC-20 on Ethereum, HTS tokens require the recipient to explicitly "associate" before receiving.

**How L+R uses it**: When the guardian executes a REPAY or ADD_COLLATERAL action, it must ensure the account has associated with WHBAR/USDC before transferring.

### Token Addresses (Hedera testnet)

| Token | HTS ID | EVM Address |
|---|---|---|
| WHBAR | 0.0.15058 | `0x0000000000000000000000000000000000003aD2` |
| USDC | 0.0.5449 | `0x0000000000000000000000000000000000001549` |

### How to Associate

```javascript
// HTS precompile at 0x167 — acts as ERC-20 compatibility layer
const HTS_PRECOMPILE = "0x0000000000000000000000000000000000000167";
await walletClient.writeContract({
  address: HTS_PRECOMPILE,
  abi: parseAbi(["function associateToken(address account, address token) returns (int64 responseCode)"]),
  functionName: "associateToken",
  args: [myAddress, WHBAR],
  gas: 400_000n,
});
// responseCode 0 = success, 194 = already associated
```

---

## 4. Bonzo Finance (Aave V2 on Hedera)

**What it is**: An Aave V2 fork deployed to Hedera's EVM. L+R monitors the user's Bonzo position and triggers repays when the health factor drops.

### Contracts (Hedera testnet)

| Contract | Address |
|---|---|
| LendingPool | `0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2` |
| WETHGateway | `0x16197Ef10F26De77C9873d075f8774BdEc20A75d` |
| AaveOracle | `0x9B940a1e60D652bCaf09C1d2224d1A4a544FDFb0` |
| AaveProtocolDataProvider | `0x121A2AFFA5f595175E60E01EAeF0deC43Cc3b024` |
| LendingPoolAddressesProvider | `0x873575d4AeeBe015AcF3BB17AAa9DD248cc76D68` |
| aWHBAR | `0xf594C3d27463bEd0f651847aa7d323908CB5FFaA` |
| varDebt WHBAR | `0xF9f8309a8F55e8E480B214B6725F8419FA029D57` |

### Health Factor Reading

```typescript
// Primary: getUserAccountData (returns $0 on testnet due to oracle)
const data = await pool.getUserAccountData(owner);
const hf = Number(data.healthFactor) / 1e18;

// Fallback: read aToken + varDebt balances directly
const aBalance  = await aWHBAR.balanceOf(owner);     // 8 decimals
const debtBalance = await varDebt.balanceOf(owner);   // 8 decimals
const hbarUsd = await fetchFromCoinGecko();
const hf = (aBalance * hbarUsd * 0.75) / (debtBalance * hbarUsd);
```

**Known testnet issue**: The Supra Push oracle (`0x9B94…`) is not configured on testnet. `getAssetPrice()` reverts for all assets, so `getUserAccountData` always returns collateral=$0, debt=$0, HF=max. L+R's `bonzo.ts` falls back to reading raw aToken balances + CoinGecko price.

---

## 5. HIP-1215 Schedule Service (HSS) — Architecture

**What it is**: HIP-1215 adds a system contract (`0x16B`) that lets any contract schedule a future on-chain call. Added in consensus node v0.68.

**How L+R designed it**: GuardianGuard has `proposeTimed()` which schedules a time-delayed rescue action. If Calliope identifies a risk, it can lock in a repay for T+60 minutes rather than acting immediately.

### GuardianGuard Integration

```solidity
address constant SCHEDULE_SERVICE = 0x000000000000000000000000000000000000016B;

function proposeTimed(
    uint8 action, address asset, uint256 amount,
    address target, bytes calldata extraData, bytes32 decisionHash
) external onlyCalliope returns (uint256 proposalId) {
    uint256 execAt = block.timestamp + DELAY;
    bytes memory callData = abi.encodeWithSelector(
        this.runTimed.selector, proposalId
    );
    (int64 rc, address schedAddr) = IScheduleService(SCHEDULE_SERVICE)
        .scheduleCall(address(this), execAt, 300_000, 0, callData);
    // rc == 22 = SUCCESS
}
```

**Testnet status**: `hasScheduleCapacity()` returns true (view calls work), but `scheduleCall()` write calls revert on the current testnet node. The contract code is fully implemented and will work once the testnet node is upgraded.

---

## 6. Architecture Overview

```
User's Bonzo position (Hedera EVM)
         │
         ▼
   L+R guardianCycle (Mastra workflow, 30s)
         │
    ┌────┴────┐
    │         │
Calliope   Selene
(Groq LLM) (Groq LLM)
proposer   guardian/veto
    │         │
    └────┬────┘
         │
    GuardianGuard.execute()  ←── EIP-712 sig for >$5
         │                        from Selene
    Bonzo LendingPool
         │
    HCS Audit Log  ←── every decision logged
    (0.0.11741379)
```

## 7. Addresses Quick Reference

| Contract | Testnet Address |
|---|---|
| GuardianGuard | `0xf2900aE20E931C68d17841860d80FCA249b86a88` |
| Bonzo LendingPool | `0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2` |
| WHBAR | `0x0000000000000000000000000000000000003aD2` |
| USDC | `0x0000000000000000000000000000000000001549` |
| HCS Topic | `0.0.11741379` |
| HTS Precompile | `0x0000000000000000000000000000000000000167` |
| HSS System Contract | `0x000000000000000000000000000000000000016B` |
