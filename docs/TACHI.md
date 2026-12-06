# L+R on Tachi (Bitcoin)

Most borrowed value in crypto is backed by Bitcoin, so a guardian that only protects one chain covers only part of the risk. Tachi runs an **EVM on Bitcoin (signet) with no bridge**: Solidity contracts, but transactions signed with Bitcoin-style **Schnorr** keys and gas paid in **sats**. L+R uses it to give a **BTC-backed loan** the same protection as the Hedera loan, with the same two agents, the same limits and the same voice + tap approval.

All addresses are on **Tachi signet** (EVM chain id `0x54434849`, "TCHI"). Explorer: [signet.tachibtcscan.com](https://signet.tachibtcscan.com).

---

## What we use, and why

| Tachi feature | What L+R does with it | Why it matters |
|---|---|---|
| **EVM on Bitcoin signet** | Vault, guard, price feed and audit log run as Solidity contracts on Tachi | The guard logic runs on Bitcoin directly; no bridge to trust |
| **`@tachibtc/tachi-sdk-ts`** | Build call/deploy txs (`buildCallTx`, `buildDeployTx`), sign with **BIP-340 Schnorr**, pay gas in sats from **VTXOs**, read receipts (`tachi_evmReceipt`) | Native Bitcoin signing; the same secp256k1 key controls the Hedera owner and the Tachi account |
| **EIP-712 on Tachi** | Domain `TachiGuard`, chain id "TCHI"; the user's device key is registered on TachiGuard | The same "approve Calliope + tap" works on Bitcoin, verified on-chain, and can't be replayed across chains |
| **Event logs + receipts** | `TachiAuditLog` emits every decision; the dashboard reads it back from the receipt | Bitcoin-side decisions are audited on Bitcoin |

---

## The contracts

| Contract | Address | Job |
|---|---|---|
| **BtcLoanVault** | [`0x01bac4d5f973a44aa2ba1ad4712e49610ef7fc52`](https://signet.tachibtcscan.com/address/0x01bac4d5f973a44aa2ba1ad4712e49610ef7fc52) | The loan: deposit tBTC, borrow tUSD. **70 % LTV**, **liquidation at 80 %**. Aave-style `getUserAccountData`, `deposit`, `borrow`, `repay`, `liquidate`. |
| **TachiGuard** | [`0x3257f6a5f67788abf689902c764893ad3222325b`](https://signet.tachibtcscan.com/address/0x3257f6a5f67788abf689902c764893ad3222325b) | The agents' only path to the loan. **Same policy as Hedera**: $50 per action, $5 without a human, $200 a day, permitted target = the vault. Above $5: EIP-712 device signature + nonce + expiry (`addDeviceKey`, `nonces`). Stores each decision hash. |
| **BtcPriceFeed** | `0xe899124e807502eda8be9a9f183590f02e26f5d4` | BTC/USD. The agents `post()` the live median from CoinGecko, Coinbase, Kraken, Binance and Bitstamp; `latest()` reverts if the price is older than **1 hour**. |
| **TachiAuditLog** | [`0x34ed2638b9d76252308411990608eedb23bb996a`](https://signet.tachibtcscan.com/address/0x34ed2638b9d76252308411990608eedb23bb996a) | `log(level, event, entry)` emits `Logged(id, level, eventName, entry)`: the full JSON of each decision |
| **tBTC / tUSD** (test tokens) | `0x0b1bfc685b44a7a215777a38d5f05b1d169a1557` / `0x9fbc75061de88769a10e20e66520089c1dfe2260` | Collateral and debt tokens issued for the vault |

Sources: [`contracts/src/tachi/`](../contracts/src/tachi/). Deployment record: [`agents/src/tachi/deployment.json`](../agents/src/tachi/deployment.json).

---

## One rescue on Tachi, step by step

1. **Watch (every 30 s)**: the agents post the BTC price to `BtcPriceFeed` (when it is old or has moved), then read the loan from `BtcLoanVault.getUserAccountData()`.
2. **Propose**: Calliope proposes a **tUSD repay**; the asset and target are pinned to tUSD and the vault in code.
3. **Check**: Selene checks the ENS policy, the target and the price sources. (No x402 here: x402 settles on Hedera, so Bitcoin-side decisions don't depend on Hedera.)
4. **Approve**:
   - **> $5**: "approve Calliope" + earbud tap; the device key signs an EIP-712 approval for `TachiGuard` on chain "TCHI".
   - **≤ $5**: a 60-second window to cancel, run by the agents (Tachi has no schedule service); the guard still caps it at $5 on-chain.
   - **No reply in 120 s**: only the $5 no-human maximum is executed.
5. **Execute**: `TachiGuard.execute()` checks caller, target, caps and signature, then calls `BtcLoanVault.repay()` with the guard's tUSD.
6. **Record**: the full entry goes to **TachiAuditLog** on Tachi; the signed decision goes to ENS (`N.calliope.lpr.eth` with `tachi-tx` and `tachi-audit`).

Code: [`agents/src/tachi/client.ts`](../agents/src/tachi/client.ts) (`sendTachi`: simulate → VTXO gas → Schnorr sign → broadcast → receipt), [`agents/src/tachi/loan.ts`](../agents/src/tachi/loan.ts) (loan, feed, typed data, `executeTachi`, `logToTachi`), [`agents/src/workflows/guardianCycle.ts`](../agents/src/workflows/guardianCycle.ts).

---

## Proof (Tachi signet)

| What | Link |
|---|---|
| $10 repay approved by voice + tap, signature checked by TachiGuard (decision #34) | [`2480…bdf0`](https://signet.tachibtcscan.com/tx/2480773f3f56d08d8930460d9b1ef54af1a55781621bdf7025b7b0ac5406bdf0) |
| $5 repay on the 60 s timer (decision #35) | [`ea6e…1912`](https://signet.tachibtcscan.com/tx/ea6e2377335cb6eafe8be56b88bfd5aca32902174ed7b0fc77f1c3fb38781912) |
| No reply: $9 requested, $5 fallback executed (decision #37) | [`f852…6d71`](https://signet.tachibtcscan.com/tx/f85241fd591545efefb5f4156c7f5f1575c834cd47256847c5581ffc9f026d71) · audit [`541c…d028`](https://signet.tachibtcscan.com/tx/541c8913b6bf9913abc658f233dd735b5255015eb3a3e7804ce44d004cf2d028) |
| Same flow run by the cloud agents on Railway (decision #43) | [`029e…63c9`](https://signet.tachibtcscan.com/tx/029e85b67ae8ee6075db63b1cbb7e2c629c1be0e6a23ff28b975786a415b63c9) |
| A policy rejection recorded on-chain | [`bcbd…7d22`](https://signet.tachibtcscan.com/tx/bcbda33c9811cc0aac252b32d83ef5e2dc0eaae4163e4c763e23077a9b1b7d22) |
| TachiAuditLog deployment | [`f047…2516`](https://signet.tachibtcscan.com/tx/f047292411e4932d30a26ba39874f1ebf9e146ec2b5ac90765b42ae5474c2516) |

---

## Hedera vs Tachi

| | Hedera | Tachi |
|---|---|---|
| Collateral / debt | HBAR / USDC (real testnet tokens) | tBTC / tUSD (test tokens) |
| Price | Hedera `0x168` + Pyth (+ SaucerSwap check) | Median of 5 exchanges, posted to `BtcPriceFeed` |
| 60 s timer | Run by the network (Schedule Service) | Run by the agents; $5 cap enforced by the guard |
| Audit log | HCS topic `0.0.11741379` | `TachiAuditLog` |
| Signing / gas | ECDSA, HBAR | Schnorr, sats |
| Shared | Guard limits · EIP-712 device approval · ENS records |

## Honest notes

- Tachi has no official stablecoin or wrapped BTC yet, and contracts can't hold native BTC, so the loan uses **test tokens** issued for the vault. The guard, the signatures and the audit log are real Tachi transactions.
- Tachi exposes its own RPC methods rather than standard Ethereum JSON-RPC, so all reads and writes go through the Tachi SDK. Occasional RPC timeouts are retried.
- The Tachi side is enabled with `TACHI_ENABLED=true`.
