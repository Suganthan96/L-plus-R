# L+R — Earbud DeFi Guardian

> **ETHGlobal Agentic Markets 2026** · Hedera testnet · Dec 5–6, 2026

Two AI agents in your earbuds, protecting your DeFi loans 24/7.

**Calliope** (left ear) is your strategist — she watches your health factor and proposes emergency repays.  
**Selene** (right ear) is your guardian — she vetoes any action that violates policy or looks suspicious.

---

## Demo Links

| Component | URL |
|---|---|
| Live Dashboard | http://localhost:3000/dashboard |
| GuardianGuard on-chain | https://hashscan.io/testnet/address/0xf2900aE20E931C68d17841860d80FCA249b86a88 |
| HCS Audit Log | https://hashscan.io/testnet/topic/0.0.11741379 |
| Bonzo Finance | https://testnet.bonzo.finance |

---

## Architecture

```
                    ┌─────────────────────────────────┐
                    │       guardianCycle (Mastra)     │
                    │          every 30 seconds        │
                    └─────┬──────────────────┬─────────┘
                          │                  │
                   ┌──────▼──────┐    ┌──────▼──────┐
                   │  Calliope   │    │   Selene     │
                   │  Strategist │    │   Guardian   │
                   │  (Groq LLM) │    │  (Groq LLM)  │
                   │  proposals  │    │  vetoes      │
                   └──────┬──────┘    └──────┬───────┘
                          │                  │
                          └────────┬─────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │      GuardianGuard.sol       │
                    │   Hedera EVM (chain 296)     │
                    │                              │
                    │  Policy:                     │
                    │   perActionCap = $50         │
                    │   withoutHumanLimit = $5     │
                    │   dailyCap = $200            │
                    │                              │
                    │  EIP-712 sig required >$5    │
                    └─────────────┬────────────────┘
                                  │
              ┌───────────────────┼──────────────────┐
              │                   │                  │
    ┌─────────▼─────────┐  ┌──────▼──────┐  ┌───────▼──────┐
    │   Bonzo Finance   │  │  HCS Topic  │  │  HIP-1215    │
    │   (Aave V2 fork)  │  │ 0.0.11741379│  │  Schedule    │
    │   Hedera EVM      │  │  audit log  │  │  Service     │
    └───────────────────┘  └─────────────┘  └──────────────┘
```

---

## Hedera Tech Stack

| Technology | Usage | Status |
|---|---|---|
| **HCS** (Hedera Consensus Service) | Immutable guardian audit log | ✅ Live |
| **Hedera EVM** | GuardianGuard.sol smart contract | ✅ Live |
| **HTS** (Hedera Token Service) | WHBAR/USDC token association | ✅ Live |
| **Bonzo Finance** (Aave V2) | DeFi lending position | ✅ Monitored |
| **HIP-1215** Schedule Service | Time-delayed rescue actions | 🔧 Implemented |

> See [HEDERA.md](HEDERA.md) for full documentation with addresses, selectors, and test scripts.

---

## Project Structure

```
L+R/
├── agents/              # Mastra agent loop
│   ├── src/
│   │   ├── agents/
│   │   │   ├── calliope.ts   # Left ear — strategist agent
│   │   │   └── selene.ts     # Right ear — guardian agent
│   │   ├── tools/
│   │   │   ├── bonzo.ts      # Bonzo health factor reader (w/ fallback)
│   │   │   ├── guardian.ts   # GuardianGuard execute + EIP-712
│   │   │   └── hcs.ts        # HCS audit log writer
│   │   ├── workflows/
│   │   │   └── guardianCycle.ts  # Mastra workflow orchestrator
│   │   ├── config.ts         # All Hedera testnet addresses
│   │   └── watcher.ts        # Entry point (polls every 30s)
│   └── scripts/
│       ├── 01-create-hcs-topic.mjs     # Created HCS topic
│       ├── 02-bonzo-loan.mjs            # Bonzo deposit/borrow
│       ├── 03-test-guardian-execute.mjs # GuardianGuard test
│       ├── 04-test-hss-schedule.mjs     # HIP-1215 test
│       └── 05-seed-hcs-demo.mjs         # Seed audit log for demo
│
├── contracts/           # Foundry smart contracts
│   ├── src/
│   │   ├── GuardianGuard.sol            # Main guardian contract
│   │   └── interfaces/IScheduleService.sol
│   └── script/
│       └── Deploy.s.sol
│
├── nextjs-app/          # PWA demo UI
│   └── src/app/
│       ├── dashboard/page.tsx           # Live guardian dashboard
│       └── api/guardian/route.ts        # REST API (HF + policy + HCS)
│
├── HEDERA.md            # Full Hedera tech documentation
└── README.md            # This file
```

---

## Quick Start

### Prerequisites

```bash
# Node.js 20+, Bun or npm
# Hedera testnet account with HBAR
# Groq API key
```

### 1. Configure environment

```bash
cp agents/.env.example agents/.env
# Fill in:
# GROQ_API_KEY=gsk_...
# CALLIOPE_PK=0x...           (Hedera testnet ECDSA private key)
# HEDERA_ACCOUNT_ID=0.0.xxxxx
# HEDERA_PRIVATE_KEY=0x...
# OWNER_ADDRESS=0xYourEVMAddress
# HCS_TOPIC_ID=0.0.11741379
```

### 2. Start the agent loop

```bash
cd agents && npm run dev
# Polls Bonzo every 30s, logs all decisions to HCS
```

### 3. Start the dashboard

```bash
cd nextjs-app && HCS_TOPIC_ID=0.0.11741379 npm run dev
# Open http://localhost:3000/dashboard
```

### 4. Seed demo HCS messages (optional)

```bash
cd agents && node scripts/05-seed-hcs-demo.mjs
```

---

## On-Chain Addresses (Hedera testnet)

| Contract | Address |
|---|---|
| GuardianGuard | `0xf2900aE20E931C68d17841860d80FCA249b86a88` |
| Bonzo LendingPool | `0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2` |
| WHBAR | `0x0000000000000000000000000000000000003aD2` |
| USDC | `0x0000000000000000000000000000000000001549` |
| HCS Topic | `0.0.11741379` |

---

## How It Works

1. **Monitor**: The agent loop reads the user's Bonzo health factor every 30 seconds.
2. **Propose**: When HF < 1.3, Calliope drafts an action (REPAY/ADD_COLLATERAL).
3. **Veto**: Selene evaluates the proposal against policy, context, and risk.
4. **Execute**: If approved, GuardianGuard.execute() is called on-chain.
5. **Log**: Every decision is permanently logged to the HCS audit topic.

For large actions (> $5 USDC), GuardianGuard requires an EIP-712 signature from the device key — Selene's on-chain veto power baked into the contract.

---

## Known Testnet Limitations

- **Bonzo oracle** (Supra): Not configured on testnet — `getUserAccountData` returns $0 collateral/debt. L+R falls back to reading aToken balances + CoinGecko price.
- **HIP-1215**: The EVM interface for `scheduleCall()` reverts on current testnet. The GuardianGuard contract is fully implemented — it will work once the testnet consensus node is upgraded.
- To test with real health factor drops, open a Bonzo position at https://testnet.bonzo.finance using HashPack wallet.

---

Built with ❤️ for ETHGlobal Agentic Markets 2026 · Hedera testnet
