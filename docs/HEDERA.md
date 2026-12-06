# L+R on Hedera

Hedera is where L+R's main loan lives and where the agents are held to their limits. The AI agents never touch funds directly: every action goes through a guard contract on Hedera that checks the caps and the user's signed approval, small rescues are run by the network itself, and every decision is written to a public log.

All addresses are Hedera **testnet** (chain id 296). Every transaction linked below is real.

---

## What we use, and why

| Hedera feature | What L+R does with it | Why it matters |
|---|---|---|
| **Smart contracts (Hedera EVM)** | `GuardianGuard` (the agents' only path to the loan) and `HbarLendingVault` (the loan) | Limits in a contract can't be argued with or prompt-injected; low fixed fees make a $5 rescue worth doing |
| **Schedule Service (HIP-1215)** | Small rescues are scheduled on-chain and run by the network after 60 s unless the user cancels | "Act unless I say no" is enforced by Hedera, not by our server staying online |
| **Consensus Service (HCS)** | Topic `0.0.11741379` holds the full audit entry of every decision | Ordered, timestamped, tamper-proof history anyone can replay |
| **Exchange-rate system contract (`0x168`)** | Prices HBAR inside the vault and the guard; price source for Selene | A price from the network itself, which no single exchange can push around |
| **Token Service (HTS)** | USDC `0.0.5449` and WHBAR `0.0.15058`, associated to and moved by the guard | Real testnet tokens, no self-issued stablecoin on Hedera |
| **SaucerSwap V2** | DEX price sanity check; optional WHBAR → USDC swap route for the guard | Second, on-chain market price, and a way to turn collateral into a repay |
| **Hedera Agent Kit v4** | Calliope's execute tool is a `BaseTool` with three policies | Bad calls are stopped before they become transactions |
| **x402 on Hedera** | Selene pays 0.01 HBAR per independent risk report | A paid second opinion with a public payment receipt |
| **ERC-8004 agent registry** | Calliope (#1) and Selene (#2) registered as on-chain agents | Agents are identifiable, owned entities |
| **Mirror node** | Dashboard reads contract results, HCS messages and registry events | Everything shown is read live from the chain |

---

## The contracts

### `HbarLendingVault` · [`0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87`](https://hashscan.io/testnet/contract/0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87)
Source: [`contracts/src/HbarLendingVault.sol`](../contracts/src/HbarLendingVault.sol)

A minimal lending vault: **HBAR collateral, USDC debt**. HBAR is valued with Hedera's `0x168` exchange rate (`ExchangeRatePricer` `0x56F4fd089d1f2b20377897226e783f2fe6018648`).

- `depositCollateral(onBehalfOf)` (payable, HBAR) · `borrow(amount)` · `repay(asset, amount, , onBehalfOf)` · `getUserAccountData(user)` (Aave-style: collateral, debt, available, threshold, LTV, health factor) · `liquidate(user, amount)`
- **75 % LTV**, **liquidation threshold 80 %**: health factor = collateral × 0.80 / debt.
- Why our own vault: Bonzo Lend's testnet oracle cannot price assets, so no loan could be opened there.

### `GuardianGuard` (v5) · [`0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9`](https://hashscan.io/testnet/contract/0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9)
Source: [`contracts/src/GuardianGuard.sol`](../contracts/src/GuardianGuard.sol) · 32 Foundry tests pass across the project.

The only contract the agents can call. It holds the rescue funds (USDC) and enforces:

| Rule | Value |
|---|---|
| Per action | **$50** max |
| Without a human | **$5** max (above it, the user's EIP-712 device signature is required) |
| Per day | **$200** max |
| Targets | only the vault and the SaucerSwap router (`addPermittedTarget`) |
| Caller | only Calliope's key (`onlyCalliope`) |

Key functions:
- `execute(ExecuteParams)`: REPAY / ADD_COLLATERAL / SWAP. Checks caller, target, caps and (above $5) the approval: `deviceKeys[signer]`, `nonces[deviceKey]` (then incremented), `expiry`. Emits `ActionExecuted` and stores the decision hash.
- `proposeTimed(...)`: schedules the same call through the **Schedule Service** (`0x16B`, `scheduleCall`) to run after 60 s. Emits `ProposalCreated(proposalId, executeAfter, scheduleAddress)`.
- `runTimed(proposalId)`: what the scheduled transaction calls. `cancel(proposalId)`: the user's veto.
- Owner-only setup: `setPolicy`, `addPermittedTarget`, `addDeviceKey`, `associateToken` (HTS), `setPricer`, `sweep`.

### `AgentRegistry` (ERC-8004) · [`0xc98c0DEd35a8606d0536282643238Fd3a6871B48`](https://hashscan.io/testnet/contract/0xc98c0DEd35a8606d0536282643238Fd3a6871B48) (`0.0.11742822`)
Registers Calliope (#1) and Selene (#2) with an agent URI. Their ENS names point back to these entries (ENSIP-25, see [ENS.md](ENS.md)).

---

## One rescue on Hedera, step by step

```
watch ─▶ Calliope proposes ─▶ Selene checks (x402) ─▶ you approve ─▶ Agent Kit ─▶ GuardianGuard ─▶ vault.repay ─▶ HCS + ENS
```

1. **Watch (every 30 s)**: the watcher reads `getUserAccountData()` from the vault and HBAR prices from `0x168`, Pyth and the SaucerSwap pool. Below health factor **1.3** the agents wake.
2. **Propose**: Calliope (Groq gpt-oss) returns a JSON proposal, e.g. `REPAY 9 USDC → vault`. A Hedera repay is always pinned to USDC and the vault in code.
3. **Check**: Selene buys a risk report over **x402** (0.01 HBAR, settled through the public facilitator), reads the ENS policy, compares price sources, and returns APPROVE or VETO.
4. **Approve**:
   - **≤ $5**: `proposeTimed()` → the **network** runs it after 60 s unless the user rejects (which calls `cancel`).
   - **$5 to $50**: "approve Calliope" + earbud tap; the device key signs an EIP-712 approval.
   - **No reply in 120 s**: only the $5 no-human maximum is executed.
5. **Agent Kit**: `GuardianExecuteTool` runs **EnsPolicyGuard** (amount fits the ENS policy and the policy versions match), **PermittedTargetPolicy** (vault or router only) and **DexPricePolicy** (a swap must be within 5 % of the network rate). Any failure → no transaction.
6. **Execute**: `GuardianGuard.execute()` checks everything above and calls `vault.repay()` with its USDC. Debt falls, health factor rises.
7. **Record**: the full entry goes to **HCS** (native chunking for long messages; the dashboard reassembles chunks by `initial_transaction_id`), and the signed decision goes to ENS.

Code: [`agents/src/workflows/guardianCycle.ts`](../agents/src/workflows/guardianCycle.ts), [`agents/src/tools/guardian.ts`](../agents/src/tools/guardian.ts) (Agent Kit tool + policies), [`agents/src/tools/hcs.ts`](../agents/src/tools/hcs.ts), [`agents/src/tools/x402.ts`](../agents/src/tools/x402.ts), [`agents/src/tools/prices.ts`](../agents/src/tools/prices.ts).

---

## Proof (HashScan)

| What | Link |
|---|---|
| $5 repay run by the **Schedule Service** after 60 s (decision #22) | schedule [`0.0.11749854`](https://hashscan.io/testnet/schedule/0.0.11749854) · tx [`0x7313…621c`](https://hashscan.io/testnet/transaction/0x73134805751b4456c72eb5ccec01cdeedc582055dd10b96628e01438a1c6621c) |
| No reply → $5 fallback, HF 1.07 → 2.05 (decision #32) | [`0x9be7…5ad7`](https://hashscan.io/testnet/transaction/0x9be7afb59bac69387406f23ef6145a302b458c7d4dc01c7289aeb3ff065d5ad7) |
| $9 repay approved by voice + tap, signature checked on-chain (decision #33) | [`0xe123…de9e`](https://hashscan.io/testnet/transaction/0xe1232663141e9ba491c4fa0e4326a522b413876d060851fd107839a6e2b9de9e) |
| Guarded WHBAR → USDC swap through SaucerSwap V2 | [`0x1192…4087`](https://hashscan.io/testnet/transaction/0x1192a0184634a6ec3ba4ee70384bd09f41fc948278c08fc9ab7d0f4ca1f74087) |
| ERC-8004 registration: Calliope / Selene | [`0x70aa…4f51`](https://hashscan.io/testnet/transaction/0x70aa4b0c6ffa4097cd7e5e057fdfee82de8262a04ddae09324448c742eb74f51) · [`0xee04…6cb4`](https://hashscan.io/testnet/transaction/0xee04dc617a20afbc2fd81dd8ab91b8701f6e67bc425c4a26ca1e725dc0086cb4) |
| HCS audit topic | [`0.0.11741379`](https://hashscan.io/testnet/topic/0.0.11741379) |

## Other addresses

| Resource | Address |
|---|---|
| Schedule Service system contract | `0x000000000000000000000000000000000000016B` |
| Exchange-rate system contract | `0x0000000000000000000000000000000000000168` |
| SaucerSwap V2 router | `0x0000000000000000000000000000000000004b40` |
| USDC (HTS `0.0.5449`) / WHBAR (HTS `0.0.15058`) | `0x…1549` / `0x…3aD2` |

## Notes

- The agents run 24/7 on Railway; the default model is Groq gpt-oss (configurable with `GROQ_MODEL`).
- HCS entries for Bitcoin-side decisions are not used: those are audited on Tachi (see [TACHI.md](TACHI.md)).
