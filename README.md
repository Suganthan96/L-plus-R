# L+R

**Two AI guardians in your earbuds that keep your DeFi loan from being liquidated.**

Calliope speaks in your left ear. Selene speaks in your right. When your loan gets close to liquidation, Calliope proposes the smallest repay that makes it safe, Selene checks the prices and the policy, and you approve by saying **"approve Calliope"** and tapping your earbud. A guard contract enforces every limit on-chain, and every decision is signed, logged and published under an ENS name.

L+R runs on **Hedera** (the main loan, the guard, the timer, the audit log, the agent registry, x402 payments), on **Bitcoin through Tachi** (a BTC-backed loan with the same guard), and uses **ENS** as the agents' identity and the public record of every decision.

> Built for ETHGlobal Agentic Markets 2026. Everything runs on testnets (Hedera testnet, Tachi signet, Sepolia). All transactions linked below are real.

**Detailed docs:** [Hedera](docs/HEDERA.md) · [ENS](docs/ENS.md) · [Tachi (Bitcoin)](docs/TACHI.md)

## Sponsor code

Direct links to where each sponsor's technology is used (pinned to commit `e91c85f`):

**Hedera**
- [GuardianGuard.execute()](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/GuardianGuard.sol#L179): the on-chain guard: caps, permitted targets, EIP-712 device signature ([_verifyApproval](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/GuardianGuard.sol#L391))
- [GuardianGuard.proposeTimed()](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/GuardianGuard.sol#L216): **Schedule Service (HIP-1215)**: the network runs small rescues after 60 s
- [GuardianExecuteTool](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/guardian.ts#L206) with [EnsPolicyGuard](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/guardian.ts#L251) and [DexPricePolicy](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/guardian.ts#L287): **Hedera Agent Kit v4** tool and policies
- [logToHCS](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/hcs.ts#L35): **HCS** audit log (topic `0.0.11741379`)
- [buyWithX402](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/x402.ts#L121): **x402 on Hedera**: Selene pays 0.01 HBAR per risk report
- [hederaExchangeRate](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/prices.ts#L33) and [ExchangeRatePricer](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/ExchangeRatePricer.sol#L7): **0x168** exchange-rate system contract
- [HbarLendingVault](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/HbarLendingVault.sol#L98): the HBAR-collateral / USDC loan · [AgentRegistry](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/AgentRegistry.sol#L123): **ERC-8004** agents on Hedera

**ENS**
- [writeDecision](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/ensRecords.ts#L259): signed decision records written as `N.calliope.lpr.eth` / `N.selene.lpr.eth` in one resolver multicall
- [registerDecisionLabels](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/ensRecords.ts#L244) and [ens_subnames.ts](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/scripts/ens_subnames.ts#L54): **ENSv2** subregistries (VerifiableFactory + UserRegistry) and owned decision subnames
- [fetchEnsPolicy](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/ensRecords.ts#L122): the public `guardian.policy` the agents and contracts must match
- [ENSIP-28 consent proofs](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/ensRecords.ts#L143) and [ENSIP-25/26/28/31 helpers](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tools/ens.ts#L4): agent identity records
- [loadDecision](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/nextjs-app/src/lib/ens.ts#L168): the dashboard reads each decision and verifies both signatures

**Tachi**
- [sendTachi](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tachi/client.ts#L52): Tachi SDK: simulate, pay gas in sats from VTXOs, sign with BIP-340 Schnorr, broadcast
- [TachiGuard.execute()](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/tachi/TachiGuard.sol#L71): the same caps and EIP-712 device signature on Bitcoin · [typed data (chain TCHI)](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tachi/loan.ts#L86)
- [BtcLoanVault](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/tachi/BtcLoanVault.sol#L46): the BTC-backed loan · [BtcPriceFeed.post()](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/tachi/BtcPriceFeed.sol#L21): BTC/USD median
- [TachiAuditLog.log()](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/contracts/src/tachi/TachiAuditLog.sol#L19) and [logToTachi](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tachi/loan.ts#L125): Bitcoin-side audit log · [executeTachi](https://github.com/Suganthan96/L-plus-R/blob/e91c85f7d768436df6fc1b71aca1fa23beda885e/agents/src/tachi/loan.ts#L102): the rescue on Tachi


---

## The problem

Borrowing against crypto is simple until the price moves. When collateral falls, the loan's **health factor** drops, and below 1.0 anyone can liquidate it: the borrower loses a chunk of collateral plus a penalty. This happens at 3 a.m., on weekends, while you are driving.

The options today are bad:

- **Watch it yourself.** Nobody can watch a chart 24/7.
- **Price alerts.** A notification at 3 a.m. still needs you to wake up, unlock a wallet and sign, and by then it can be too late.
- **Give a bot your keys.** An autonomous agent with unlimited access to your funds is a bigger risk than the liquidation. One hallucination, one prompt injection or one bad price feed and the money is gone.

**How big the problem is (real numbers):**

| Fact | Source |
|---|---|
| On **October 10–11, 2025** more than **$19 billion** of leveraged crypto positions were liquidated in about a day, the largest liquidation event in crypto history. It was triggered by tariff news late on a Friday, US time. | [CoinGecko](https://www.coingecko.com/learn/october-10-crypto-crash-explained), [CryptoSlate](https://cryptoslate.com/weekend-crypto-black-friday-liquidation-cascade-what-actually-happened/) (CoinGlass data) |
| In that crash, **Aave** (the largest DeFi lending protocol) liquidated about **$180 million** of collateral in roughly **one hour**. | [CoinDesk](https://www.coindesk.com/markets/2025/10/11/aave-sees-64-flash-crash-as-defi-protocol-endures-largest-stress-test) |
| Forced liquidations across crypto passed **$150 billion in 2025**. | [ForkLog](https://forklog.com/en/news/forced-liquidations-in-2025-surpass-150-billion), [CryptoSlate](https://cryptoslate.com/?p=512566) |
| In one week of the **February 2026** sell-off, Aave processed a record **$511 million** of liquidations. | [Cryptopolitan](https://www.cryptopolitan.com/aave-liquidated-record-kulechov-stress-test/) |

Liquidations happen in minutes, often outside working hours. A person asleep, driving or in a meeting cannot react in time, and that is exactly the window L+R covers.

What is missing is an agent that **acts fast, but cannot act alone**: hard limits it cannot exceed, a second agent that can say no, a human who can approve in seconds without opening a laptop, and a public record that proves what happened.

## The solution

L+R splits the job between two agents and a contract, and puts the human approval in the place you already are: your earbuds.

| Role | Who | What they can do |
|---|---|---|
| **Strategist** | Calliope (left ear) | Reads the loan and prices, proposes the smallest safe rescue. Cannot execute anything herself. |
| **Guardian** | Selene (right ear) | Independently checks prices (several sources), the policy and the proposal. Can veto anything. |
| **You** | Voice + tap | Above $5 nothing moves until you say "approve Calliope" and tap your earbud. Your device signs the approval. |
| **Guard contract** | GuardianGuard (Hedera), TachiGuard (Bitcoin) | The only path to your loan. Enforces the per-action cap, the no-human limit, the daily cap, the allowed targets, and verifies your device signature on-chain. |

The rules, enforced on-chain and mirrored in ENS as `guardian.policy`:

| Amount of one action | What happens |
|---|---|
| **Up to $5** | The agents may act alone. On Hedera it is scheduled on-chain and runs after 60 s unless you cancel. |
| **$5 to $50** | Needs you: "approve Calliope" + earbud tap, signed by your registered device key (EIP-712). |
| **Over $50** | Blocked by the guard contract. |
| **Per day** | At most $200 in total. |
| **No reply in 120 s** | The agents still protect you, but only with the $5 no-human maximum. |

The agents stay quiet when the loan is healthy. They only wake up, speak and ask when the health factor drops below 1.3.

---

## Why earbuds

The approval has to reach you **where you already are, in seconds, without unlocking a laptop or a wallet**. For most people that place is their ears.

| Fact | Source |
|---|---|
| **61 %** of consumers own true wireless earbuds, in a survey of **more than 10,000 people** across the US, UK, Germany, Japan and China. | [Futuresource Consulting](https://www.futuresource-consulting.com/the-source/industry-pulse/headphones-market-expands-with-a-growing-repair-culture-multi-device-ownership-and-feature-upgrades/) |
| Ownership is highest among younger adults: **71 %** of Gen Z and **65 %** of Millennials owned them in the previous survey round. | [Futuresource Consulting](https://www.futuresource-consulting.com/insights/tws-headphones-still-lead-the-market-yet-consumer-preferences-are-changing/), [TWICE](https://www.twice.com/blog/executive-insight/tws-and-headphones-rethinking-consumer-preferences-and-longevity) |
| **331.6 million** true wireless earbuds were shipped worldwide in **2024**, and shipments grew **18 %** year over year to **78 million** in Q1 2025. | [Canalys via FoneArena](https://www.fonearena.com/blog/454296/global-tws-earbuds-shipments-q1-2025-canalys.html), [Databoks](https://databoks.katadata.co.id/en/consumer-durables-apparel/statistics/67c7df868d2de/apple-to-dominate-global-tws-shipments-in-2024) |
| Americans aged **13–34** spend about **4.5 hours a day** listening through headphones or earbuds. | [poll reported by A Journal of Musical Things](https://www.ajournalofmusicalthings.com/theres-a-new-warning-about-headphones/) |

What this means for L+R:

- **Always within reach.** The device that hears the alert is already in your ears for hours a day: commuting, at the gym, working. No app to open, no screen to unlock.
- **Two ears, two agents.** Stereo lets you tell the strategist (left) from the guardian (right) without looking, so you hear the proposal and the objection side by side.
- **Seconds, not minutes.** Saying "approve Calliope" and tapping the earbud takes about five seconds. In a crash where $180 million is liquidated in an hour, that difference decides whether the rescue lands in time.
- **Still secure.** The tap and the phrase are not the security; your registered device key signs the approval (EIP-712), and the guard contract checks that signature on-chain.

> Survey figures come from different populations and years, so they show scale, not one exact global number.

## How it works

```
 watch ──▶ Calliope proposes ──▶ Selene checks ──▶ you approve ──▶ guard executes ──▶ recorded
 (30 s)    (smallest rescue)     (prices, policy,   (voice + tap,    (on-chain caps,    (ENS records,
                                  can veto)          device sig)      sig verified)      audit log)
```

1. **Watch.** Every 30 seconds the watcher reads the loan from the vault (Hedera and Tachi) and prices from several sources.
2. **Propose.** If the health factor is below 1.3, Calliope (Groq, `gpt-oss-120b`) proposes an action, for example "repay 9 USDC", as validated JSON.
3. **Check.** Selene buys an independent risk report over **x402** (paid in HBAR on Hedera), compares price sources, checks the ENS policy, and approves or vetoes.
4. **Ask.** The approval page (an installable PWA) speaks both agents in stereo: Calliope in the left ear, Selene in the right. Earbud taps arrive through the Media Session API, and the microphone listens for "approve".
5. **Execute.** The action goes through the **Hedera Agent Kit** tool with three policies (ENS policy, permitted target, DEX price sanity), then to the guard contract, which enforces the caps and verifies the device signature.
6. **Record.** The decision is written to **ENS** (`N.calliope.lpr.eth`, `N.selene.lpr.eth`, signed by each agent) and to the audit log (**HCS** on Hedera, **TachiAuditLog** on Bitcoin). The guard stores the decision hash on-chain.

---

## Architecture

```mermaid
flowchart TB
  subgraph You
    PWA["Approval PWA<br/>stereo voices · earbud tap · mic<br/>device key (EIP-712)"]
    DASH["Dashboard<br/>loan · loop · decisions"]
  end

  subgraph Agents["Agent server (always on)"]
    W["Watcher · every 30 s"]
    C["Calliope · strategist<br/>Groq gpt-oss-120b"]
    S["Selene · guardian<br/>Groq gpt-oss-120b"]
    AK["Hedera Agent Kit tool<br/>EnsPolicyGuard · PermittedTarget · DexPrice"]
    AH["Approval hub<br/>phrase + tap + device signature"]
  end

  subgraph Hedera["Hedera testnet"]
    GG["GuardianGuard<br/>caps · device sig · HIP-1215 timer"]
    V["HbarLendingVault<br/>HBAR collateral · USDC debt"]
    PR["0x168 exchange rate<br/>ExchangeRatePricer"]
    SS["SaucerSwap V2"]
    HSS["Schedule Service 0x16b"]
    HCS["HCS topic 0.0.11741379<br/>audit log"]
    REG["ERC-8004 AgentRegistry"]
    X["x402 risk report<br/>paid in HBAR"]
  end

  subgraph Tachi["Tachi signet (Bitcoin)"]
    TG["TachiGuard<br/>same caps · device sig"]
    BV["BtcLoanVault<br/>tBTC collateral · tUSD debt"]
    BF["BtcPriceFeed"]
    TA["TachiAuditLog"]
  end

  subgraph ENS["ENS v2 on Sepolia"]
    POL["lpr.eth · guardian.policy"]
    AG["calliope / selene .lpr.eth<br/>ENSIP-25/26/27/28"]
    DEC["N.calliope / N.selene .lpr.eth<br/>signed decision records"]
    ST["status.lpr.eth · heartbeat"]
  end

  W --> C --> S --> AH
  AH <--> PWA
  S -- buys --> X
  AH --> AK --> GG --> V
  GG --> HSS
  GG --> SS
  V --> PR
  AH --> TG --> BV --> BF
  AK -. reads .-> POL
  C & S -. log .-> HCS
  AH -. log .-> TA
  AH -. record .-> DEC
  W -. heartbeat .-> ST
  AG -. attests .-> REG
  DASH -. reads .-> V & BV & DEC & HCS & TA
```

**Stack**

| Layer | Technology |
|---|---|
| Agents | TypeScript, Mastra workflows, Groq (`gpt-oss-120b`, Whisper STT, Orpheus TTS), Hedera Agent Kit v4 |
| Contracts | Solidity, Foundry (32 tests passing) |
| Web | Next.js 16 PWA, Web Audio (stereo panning), Media Session API, Web Push |
| Chains | Hedera testnet (chain 296), Tachi signet (chain id `0x54434849`), Sepolia (ENS v2) |

---

## Hedera: what we use and why

Hedera is where the main loan lives and where most of the protection happens. Every Hedera feature below is used for a specific job in the rescue.

| Hedera feature | How L+R uses it | Why it matters for this use case |
|---|---|---|
| **Smart contracts (Hedera EVM)** | `GuardianGuard` is the only path the agents have to the loan. It enforces the per-action cap ($50), the no-human limit ($5), the daily cap ($200), the permitted targets, and verifies the user's EIP-712 device signature on-chain. `HbarLendingVault` holds the real loan (HBAR collateral, USDC debt). | Limits that live in a prompt can be talked around. Limits in a contract cannot. Low fixed fees mean a $5 rescue does not cost more than it saves. |
| **Schedule Service (HIP-1215, `0x16b`)** | Small rescues (≤ $5) are scheduled **on-chain** with `proposeTimed`. The network itself runs them after 60 s unless the user cancels (`cancel`). | "Act unless I say no" is enforced by the network, not by our server staying online. If our server dies after scheduling, the rescue still happens. |
| **Consensus Service (HCS)** | Topic `0.0.11741379` is the public audit log. Every proposal, verdict, veto, approval, expiry and execution is a message (native chunking for long entries). | Anyone can replay what the agents did and why, in order, with consensus timestamps. It cannot be edited after the fact. |
| **Exchange-rate system contract (`0x168`)** | The vault and the guard price HBAR with Hedera's own network exchange rate (`ExchangeRatePricer`). It is also price source 1 for Selene. | A price that comes from the network itself cannot be pushed around by one exchange. The Bonzo testnet oracle was broken, so this made a real, priceable loan possible. |
| **Token Service (HTS)** | USDC (`0.0.5449`) and WHBAR (`0.0.15058`) are HTS tokens; the guard associates them (`associateToken`) and moves them. | Real testnet tokens, no self-issued stablecoin on Hedera. |
| **SaucerSwap V2** | Price source 3 (pool price) and the swap route: the guard can swap WHBAR → USDC to fund a repay. | A second, on-chain market price, and a way to turn collateral into a repay. |
| **Hedera Agent Kit v4** | Calliope's execute tool is a Hedera Agent Kit `BaseTool` with three policies: `EnsPolicyGuard` (amount must fit the ENS policy), `PermittedTargetPolicy` (only the vault or the router), `DexPricePolicy` (blocks a trade more than 5 % worse than the network rate). | A bad call is stopped **before** it becomes a transaction, then the contract stops it again. Two layers. |
| **x402 on Hedera** | Selene pays 0.01 HBAR per risk report from her own Hedera account (`@x402/hedera`, settled by the public facilitator). | The guardian pays for an independent second opinion, and the payment is a public receipt that she actually checked. |
| **ERC-8004 agent registry** | `AgentRegistry` on Hedera registers Calliope (#1) and Selene (#2) as agents, linked from their ENS names. | Agents are identifiable, owned entities, not anonymous API calls. |
| **Mirror node** | The dashboard and decision pages read HCS messages, contract results and registry events from the mirror node. | Everything shown in the UI is read live from the chain, nothing is hard-coded. |

---

## ENS: what we use and why

ENS is the agents' **identity** and the **public, signed record** of every decision. It is also where the policy lives, so anyone (or any other agent) can read the rules before trusting L+R.

All of it is on **ENS v2 on Sepolia**: the ENSv2 `ETHRegistry`, a `UserRegistry` for `lpr.eth`, and a Permissioned Resolver.

| ENS feature / ENSIP | Name and records | How L+R uses it | Why it matters |
|---|---|---|---|
| **Policy record** | `lpr.eth` → `guardian.policy` | JSON copy of the guard policy (caps, no-human limit, version). The Agent Kit's `EnsPolicyGuard` reads it and refuses anything that does not fit; a version mismatch with the on-chain guard blocks execution. | The rules are public and checkable by anyone. If the agents and the contract ever disagree on the rules, nothing moves. |
| **ENSIP-25** agent registration | `agent-registration[<erc7930 registry>][<id>]` on `calliope.lpr.eth`, `selene.lpr.eth` | Attests that the ENS name is the ERC-8004 agent registered on Hedera. | Name ↔ on-chain agent identity, verifiable both ways. |
| **ENSIP-26** agent context | `agent-context`, `agent-endpoint[web]` | What each agent does, its role and how to reach it. | Other agents and people can discover and understand them from the name alone. |
| **ENSIP-27** class / schema | `class`, `schema` on every node (`Agent`, `Decision`, `Status`) | Typed records. | Records are machine-readable, not free text. |
| **ENSIP-28** name-owned accounts | Data records with **EIP-712 consent proofs** | Each agent's signing account is listed under its name, with the account's own signed consent. | The dashboard verifies that each decision was signed by the account the name actually owns. |
| **Decision subnames** | `N.calliope.lpr.eth`, `N.selene.lpr.eth` (one pair per decision) | Action, amount, reasoning, reasoning hash, the agent's signature, approval method, result, links to the Hedera / Tachi tx and the audit entry. Calliope signs her proposal, Selene signs her verdict. | Every decision has a permanent, human-readable address. A judge can open `33.calliope.lpr.eth` and check the signature. |
| **Status record** | `status.lpr.eth` | Heartbeat, current health factor, decision counter. | Proof the guardians are alive and watching. |
| **Batch writes** | Resolver `multicall` | Both decision records are written in one transaction. | One decision, one atomic record. |

**The four locks on every decision.** A decision is (1) signed by the agent's key listed in ENS, (2) written to the audit log (HCS or TachiAuditLog), (3) hashed and stored by the guard contract, and (4) recorded in the ENS subname. Faking one would mean faking all four.

---

## Tachi (Bitcoin): what we use and why

Most borrowed value in crypto is backed by Bitcoin, so a guardian that only protects one chain covers only part of the risk. Tachi brings an EVM to Bitcoin signet without a bridge, so the same guard design can protect a BTC-backed loan.

| Tachi feature | How L+R uses it | Why it matters |
|---|---|---|
| **Tachi EVM on Bitcoin signet** | `BtcLoanVault` (tBTC collateral, tUSD debt, 70 % LTV, 80 % liquidation), `TachiGuard` (same caps and device-signature check as Hedera), `BtcPriceFeed`, `TachiAuditLog`. | The guard logic runs on Bitcoin directly, with no bridge to trust. |
| **`@tachibtc/tachi-sdk-ts`** | Transactions are built with `buildCallTx` / `buildDeployTx`, signed with **BIP-340 Schnorr**, gas is paid in **sats from VTXOs**, receipts read with `tachi_evmReceipt`. | Native Bitcoin signing: the same secp256k1 key controls the Hedera owner and the Tachi account. |
| **EIP-712 on Tachi** | Domain `TachiGuard`, chain id `0x54434849` ("TCHI"). Your phone's device key is registered on TachiGuard and signs approvals above $5. | The same "approve Calliope + tap" works on Bitcoin, verified on-chain. |
| **BTC/USD feed** | The agents post the live median (CoinGecko, Binance, Coinbase) to `BtcPriceFeed` before reading the loan; the vault rejects stale prices. | The loan is always valued at the real market price. |
| **TachiAuditLog** | Every Bitcoin-side decision is emitted as an event on Tachi and read back from the receipt. | Bitcoin decisions are audited on Bitcoin. They never depend on Hedera. |

The full flow is tested end to end on Tachi: phrase + tap with a device signature (decision #34), the 60-second timer (#35, #36), and the $5 no-reply fallback (#37).

---

## What breaks without each piece

| Remove... | What breaks |
|---|---|
| **GuardianGuard / TachiGuard** | The agents would hold direct access to funds. A hallucination or prompt injection could drain the loan. There would be no enforced cap and no on-chain check of your approval. |
| **Hedera Schedule Service** | "Run in 60 s unless you cancel" would depend on our server staying up. A crash after the decision would mean no rescue. |
| **HCS** | No ordered, timestamped, tamper-proof history. You would have to trust our database about what the agents did. |
| **`0x168` exchange rate** | No reliable on-chain HBAR price: the vault could not value the loan (the Bonzo testnet oracle is broken), and Selene would lose her network price source. |
| **Hedera Agent Kit policies** | Bad proposals would reach the chain and only be caught by the contract, with no pre-check of the ENS policy, targets or swap price. |
| **x402** | Selene would have no independent, paid second opinion and no receipt proving she checked. |
| **ERC-8004 registry** | The agents would be anonymous processes with no on-chain identity or owner. |
| **ENS `guardian.policy`** | The rules would be hidden in code. No one could check them, and the agents and the contract could drift apart without anyone noticing. |
| **ENS agent names (ENSIP-25/26/28)** | No verifiable link between "Calliope" and the key that signs her decisions. |
| **ENS decision subnames** | No permanent, human-readable, signed record per decision. Proof would be scattered across tx hashes. |
| **Tachi** | BTC-backed loans would be unprotected. The guardian would cover only one chain. |
| **Earbuds + device key** | Approval would mean unlocking a laptop and a wallet at 3 a.m. Too slow, so in practice users would hand over full control or nothing. |

---

## Proof: real transactions and accounts

Every link below is a real testnet transaction or account.

### Accounts

| Who | Network | Account |
|---|---|---|
| Owner (borrower, guard owner) and Calliope's signing key | Hedera | [`0.0.11722067`](https://hashscan.io/testnet/account/0.0.11722067) · EVM [`0xD32432814ECF32035087929D4653315A20c3ba98`](https://hashscan.io/testnet/account/0xD32432814ECF32035087929D4653315A20c3ba98) |
| Selene (pays for x402 risk reports) | Hedera | [`0.0.11745553`](https://hashscan.io/testnet/account/0.0.11745553) |
| x402 facilitator (settles Selene's payments) | Hedera | [`0.0.9185802`](https://hashscan.io/testnet/account/0.0.9185802) |
| Same owner key on Bitcoin (Schnorr, x-only) | Tachi | [`0x7438371357b886247f8550e2f626b9e6c9c9ce14`](https://signet.tachibtcscan.com/address/0x7438371357b886247f8550e2f626b9e6c9c9ce14) |
| Calliope's ENS signer (owner key) / Selene's ENS signer | Sepolia | [`0xD324…ba98`](https://sepolia.etherscan.io/address/0xD32432814ECF32035087929D4653315A20c3ba98) / [`0xdA3C…8b84`](https://sepolia.etherscan.io/address/0xdA3C896dB861D22A6576887b49B86207d5F38b84) |
| User device keys (EIP-712 approvals), registered on both guards | Hedera + Tachi | `0x8c3DF5c5736A8a617ECdE5AeD5FAbc76dDC91900` (installed PWA) · `0x6112133Ff42159A8c4f1B8e436Ed81c39dB3c1f1` · `0x8a230d84AB69337a05D149EC6282c280c5F9417d` (Tachi test device) |

### Hedera testnet ([HashScan](https://hashscan.io/testnet))

| What | Proof |
|---|---|
| $5 repay run by the **Schedule Service** after 60 s (decision #22) | schedule [`0.0.11749854`](https://hashscan.io/testnet/schedule/0.0.11749854) · tx [`0x73134805…621c`](https://hashscan.io/testnet/transaction/0x73134805751b4456c72eb5ccec01cdeedc582055dd10b96628e01438a1c6621c) |
| Selene **vetoed** a $9.90 repay (decision #27) | HCS message [#156](https://hashscan.io/testnet/topic/0.0.11741379/message/156) |
| No reply in 120 s: **$5 fallback**, HF 1.07 → 2.05 (decision #32) | [`0x9be7afb5…5ad7`](https://hashscan.io/testnet/transaction/0x9be7afb59bac69387406f23ef6145a302b458c7d4dc01c7289aeb3ff065d5ad7) |
| $9 repay approved by **voice + tap**, device signature checked on-chain (decision #33) | [`0xe1232663…de9e`](https://hashscan.io/testnet/transaction/0xe1232663141e9ba491c4fa0e4326a522b413876d060851fd107839a6e2b9de9e) · HCS [#187](https://hashscan.io/testnet/topic/0.0.11741379/message/187) |
| Guarded **WHBAR → USDC swap** through SaucerSwap V2 | [`0x1192a018…4087`](https://hashscan.io/testnet/transaction/0x1192a0184634a6ec3ba4ee70384bd09f41fc948278c08fc9ab7d0f4ca1f74087) |
| **x402** risk-report payments by Selene (examples) | [`0.0.9185802@1796555702.976242352`](https://hashscan.io/testnet/transaction/0.0.9185802-1796555702-976242352) · [`0.0.9185802@1796555957.878820684`](https://hashscan.io/testnet/transaction/0.0.9185802-1796555957-878820684) |
| **ERC-8004** registration: Calliope (#1) / Selene (#2) | [`0x70aa4b0c…4f51`](https://hashscan.io/testnet/transaction/0x70aa4b0c6ffa4097cd7e5e057fdfee82de8262a04ddae09324448c742eb74f51) · [`0xee04dc61…6cb4`](https://hashscan.io/testnet/transaction/0xee04dc617a20afbc2fd81dd8ab91b8701f6e67bc425c4a26ca1e725dc0086cb4) |
| **HCS** audit topic (every decision, ordered) | [`0.0.11741379`](https://hashscan.io/testnet/topic/0.0.11741379) |
| Contracts | GuardianGuard [`0xfcaD…07B9`](https://hashscan.io/testnet/contract/0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9) · HbarLendingVault [`0x72C6…Cf87`](https://hashscan.io/testnet/contract/0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87) · AgentRegistry [`0.0.11742822`](https://hashscan.io/testnet/contract/0xc98c0DEd35a8606d0536282643238Fd3a6871B48) |

### Tachi signet ([tachibtcscan](https://signet.tachibtcscan.com))

| What | Proof |
|---|---|
| Deploy tBTC / tUSD test tokens | [`ded89936…d9bd`](https://signet.tachibtcscan.com/tx/ded89936242c9b1fc3c69c32b81d5656e103e9b8545d8ae11b85e856f028d9bd) · [`cb4a3485…2ea9`](https://signet.tachibtcscan.com/tx/cb4a3485aeaafad1b5b89855c81260ac283089eb7caedf55dd34f40a0cf42ea9) |
| Deploy BtcPriceFeed / BtcLoanVault / TachiGuard / TachiAuditLog | [`464d4dce…1d41`](https://signet.tachibtcscan.com/tx/464d4dce2e6efe130986e251d0cf934c0c3111fdba5d5628267f9064b01e1d41) · [`abd6b375…bae0`](https://signet.tachibtcscan.com/tx/abd6b37582bd22bb72c4f72c968b577ec3f16ed17d9f40bfc8261f9ce678bae0) · [`493db477…544d`](https://signet.tachibtcscan.com/tx/493db477404ca9e924aab997d4b74678ddc4057e7ddcb00a16a1293d4b79544d) · [`f0472924…2516`](https://signet.tachibtcscan.com/tx/f047292411e4932d30a26ba39874f1ebf9e146ec2b5ac90765b42ae5474c2516) |
| Open the loan: liquidity, guard funds, collateral mint / approve / deposit, borrow | [`9f06f302…9eac`](https://signet.tachibtcscan.com/tx/9f06f302465c39d19ea58c64c74cef66e06970525c3b4db719a9edd7c71c9eac) · [`88a26cb9…0a6c`](https://signet.tachibtcscan.com/tx/88a26cb91de50391301203bdd251a226e787dbba21e8aafb1f7f3a04879a0a6c) · [`e7f1c0f8…cb3c`](https://signet.tachibtcscan.com/tx/e7f1c0f866f9b66576cae3060f7cf4ea1fa2deded3ad9d2176c648935667cb3c) · [`0bc24e94…fe9d`](https://signet.tachibtcscan.com/tx/0bc24e94229c0e0b428a9af046d597c0bd167a44f779b04cfdff71573383fe9d) · [`8ae36eb7…224a`](https://signet.tachibtcscan.com/tx/8ae36eb794c1d7c3644261ebe794e0a6dfcbdd6c29ee1bb923f0d3288cc8224a) · [`a91bc67e…1148`](https://signet.tachibtcscan.com/tx/a91bc67ea1f39c4f5d5ccce521c87a8193371c4236d6a3343bb3a994f2671148) |
| Policy rejection recorded on-chain | [`bcbda33c…7d22`](https://signet.tachibtcscan.com/tx/bcbda33c9811cc0aac252b32d83ef5e2dc0eaae4163e4c763e23077a9b1b7d22) |
| $10 repay by **voice + tap**, signature checked by TachiGuard (decision #34) | [`2480773f…bdf0`](https://signet.tachibtcscan.com/tx/2480773f3f56d08d8930460d9b1ef54af1a55781621bdf7025b7b0ac5406bdf0) |
| $5 repay on the **60 s timer** (decisions #35, #36) | [`ea6e2377…1912`](https://signet.tachibtcscan.com/tx/ea6e2377335cb6eafe8be56b88bfd5aca32902174ed7b0fc77f1c3fb38781912) · [`319acba6…0a34`](https://signet.tachibtcscan.com/tx/319acba6fbd27cff26b1c4627a2f032ecca3c5415a8427c5d14bee826a0e0a34) |
| No reply: $9 requested, **$5 fallback** (decision #37) | [`f85241fd…6d71`](https://signet.tachibtcscan.com/tx/f85241fd591545efefb5f4156c7f5f1575c834cd47256847c5581ffc9f026d71) · audit entry [`541c8913…d028`](https://signet.tachibtcscan.com/tx/541c8913b6bf9913abc658f233dd735b5255015eb3a3e7804ce44d004cf2d028) |
| Same flow run by the **cloud agents on Railway** (decision #43) | [`029e85b6…63c9`](https://signet.tachibtcscan.com/tx/029e85b67ae8ee6075db63b1cbb7e2c629c1be0e6a23ff28b975786a415b63c9) · audit entry [`6d7c5ecc…2e93`](https://signet.tachibtcscan.com/tx/6d7c5ecc5ffaef590cf07f239b5b104b9dce350fe3ae0eb039fa451cd6612e93) |
| Contracts | TachiGuard [`0x3257…325b`](https://signet.tachibtcscan.com/address/0x3257f6a5f67788abf689902c764893ad3222325b) · BtcLoanVault [`0x01ba…fc52`](https://signet.tachibtcscan.com/address/0x01bac4d5f973a44aa2ba1ad4712e49610ef7fc52) · TachiAuditLog [`0x34ed…996a`](https://signet.tachibtcscan.com/address/0x34ed2638b9d76252308411990608eedb23bb996a) |

### ENS v2 on Sepolia ([ENS app](https://sepolia.app.ens.domains) · [Etherscan](https://sepolia.etherscan.io))

**Names and records**

| Name | What it holds |
|---|---|
| [`lpr.eth`](https://sepolia.app.ens.domains/lpr.eth) | `guardian.policy` (the public limits), `class`, `description`, `agent-context` |
| [`calliope.lpr.eth`](https://sepolia.app.ens.domains/calliope.lpr.eth) · [`selene.lpr.eth`](https://sepolia.app.ens.domains/selene.lpr.eth) | ENSIP-25 link to the ERC-8004 agents, ENSIP-26 context, ENSIP-27 class, ENSIP-28 owned account + EIP-712 consent |
| [`status.lpr.eth`](https://sepolia.app.ens.domains/status.lpr.eth) | heartbeat, health factor, `decision-counter` (43 decisions) |
| [`33.calliope.lpr.eth`](https://sepolia.app.ens.domains/33.calliope.lpr.eth) · [`33.selene.lpr.eth`](https://sepolia.app.ens.domains/33.selene.lpr.eth) | decision #33: REPAY 9 USDC by voice + tap; both records signed |
| [`37.calliope.lpr.eth`](https://sepolia.app.ens.domains/37.calliope.lpr.eth) · [`43.calliope.lpr.eth`](https://sepolia.app.ens.domains/43.calliope.lpr.eth) | Tachi decisions: $5 fallback, and the cloud run |
| `1.calliope.lpr.eth` … `43.calliope.lpr.eth` (and `selene`) | every decision, registered as an owned ENS v2 subname |

**Transactions**

| What | Proof |
|---|---|
| `calliope.lpr.eth` registry: deploy (VerifiableFactory) / attach (`setSubregistry`) | [`0x7e7a0bee…13f5`](https://sepolia.etherscan.io/tx/0x7e7a0bee274716ae976072af217748023a53e156a783c81ccb6632d5a21213f5) · [`0x9f1a0301…ef7d`](https://sepolia.etherscan.io/tx/0x9f1a03013e60327b16adcfa365738acd34c7380093887ccaa2cbed699ea6ef7d) |
| `selene.lpr.eth` registry: deploy / attach | [`0xa6237723…5872`](https://sepolia.etherscan.io/tx/0xa6237723b7e292a984b922effbb6f106f3f1d9a8ee3848baa782632e227d5872) · [`0xd3fc6b3a…f2a7`](https://sepolia.etherscan.io/tx/0xd3fc6b3a53bbcc12da6cfb5d81949ef7191773bb825ec225bb243fd951ebf2a7) |
| Register `33.calliope.lpr.eth` / `33.selene.lpr.eth` | [`0xe594efd7…3ed9`](https://sepolia.etherscan.io/tx/0xe594efd7b3b7bed809314522d4309418d2ad21d5f7b97be03cf01d3bf9e73ed9) · [`0x0bdee5e8…deaf`](https://sepolia.etherscan.io/tx/0x0bdee5e8ddb75d51731e46c0b44b5eaca4a2916bef48ba5216bee7a86a74deaf) |
| Decision records (both agents, one multicall): #32 · #33 · #34 · #37 · #43 | [`#32`](https://sepolia.etherscan.io/tx/0xbeed200235d6d6873a4d372b28f044525b01e187860a189c7c865b1c4e656bb7) · [`#33`](https://sepolia.etherscan.io/tx/0x661c3398897e564c0ce28bdc691aab42ff010671faaac05f58cdf2a957ffc21d) · [`#34`](https://sepolia.etherscan.io/tx/0x0e0c8ebc19bca0cfcbcebd2fb504372a7e72cf6c323c8262ddcba12e31575094) · [`#37`](https://sepolia.etherscan.io/tx/0x26a8fdf670bfe6fb3a7b3e75ce0cae5fc8dd543b834ed467e47f186a4b8443d1) · [`#43`](https://sepolia.etherscan.io/tx/0xded0c08c9deb69cfd86c1fcfee94608d76578567e8ea65424ccd96597c12db4c) |
| Heartbeat to `status.lpr.eth` (example) | [`0xa655b23b…7e8d`](https://sepolia.etherscan.io/tx/0xa655b23b372893588b7054e0ede71f963a89ca3abae29efce2b29b5f803c7e8d) |

Check a record yourself: `getEnsText({ name: "33.calliope.lpr.eth", key: "decision.action" })` on Sepolia returns `REPAY`. The dashboard's decision page (`/dashboard/decision/33`) shows both records with their signature checks.

---

## Deployed contracts and addresses

**Hedera testnet (chain 296)**

| Contract / resource | Address |
|---|---|
| GuardianGuard v5 | [`0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9`](https://hashscan.io/testnet/contract/0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9) |
| HbarLendingVault | [`0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87`](https://hashscan.io/testnet/contract/0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87) |
| ExchangeRatePricer (0x168) | `0x56F4fd089d1f2b20377897226e783f2fe6018648` |
| ERC-8004 AgentRegistry | [`0xc98c0DEd35a8606d0536282643238Fd3a6871B48`](https://hashscan.io/testnet/contract/0xc98c0DEd35a8606d0536282643238Fd3a6871B48) (`0.0.11742822`) |
| HCS audit topic | [`0.0.11741379`](https://hashscan.io/testnet/topic/0.0.11741379) |
| Schedule Service system contract | `0x000000000000000000000000000000000000016B` |
| Exchange-rate system contract | `0x0000000000000000000000000000000000000168` |
| SaucerSwap V2 router | `0x0000000000000000000000000000000000004b40` |
| USDC (HTS `0.0.5449`) / WHBAR (HTS `0.0.15058`) | `0x…1549` / `0x…3aD2` |

**Tachi signet**

| Contract | Address |
|---|---|
| TachiGuard | [`0x3257f6a5f67788abf689902c764893ad3222325b`](https://signet.tachibtcscan.com/address/0x3257f6a5f67788abf689902c764893ad3222325b) |
| BtcLoanVault | [`0x01bac4d5f973a44aa2ba1ad4712e49610ef7fc52`](https://signet.tachibtcscan.com/address/0x01bac4d5f973a44aa2ba1ad4712e49610ef7fc52) |
| BtcPriceFeed | `0xe899124e807502eda8be9a9f183590f02e26f5d4` |
| TachiAuditLog | [`0x34ed2638b9d76252308411990608eedb23bb996a`](https://signet.tachibtcscan.com/address/0x34ed2638b9d76252308411990608eedb23bb996a) |
| tBTC / tUSD (test tokens) | `0x0b1bfc685b44a7a215777a38d5f05b1d169a1557` / `0x9fbc75061de88769a10e20e66520089c1dfe2260` |

**ENS v2 (Sepolia)**

| Item | Value |
|---|---|
| Root name | `lpr.eth` |
| Agents | `calliope.lpr.eth`, `selene.lpr.eth` |
| Decisions / status | `N.calliope.lpr.eth`, `N.selene.lpr.eth`, `status.lpr.eth` |
| ENSv2 ETHRegistry | `0xD4eBcbBdF463C9c45784603Db0dDD499BC44A8B4` |
| UserRegistry (lpr.eth) | `0xb82467c20bc54388efc253a19f0b184c0930a479` |
| Permissioned Resolver | `0x5771cae3c16496382f5f56e480c5dba04e116a3d` |
| `calliope.lpr.eth` / `selene.lpr.eth` registries (decision subnames) | `0x465301dA0174C47AC61Dd4355CeBCeB1644625eE` / `0x5239407D69b8776B17Bc39e49ce54C6fdFCCcfe2` |

---

## Repository layout

```
L-plus-R/
├── contracts/                 Foundry
│   ├── src/GuardianGuard.sol      Hedera guard: caps, device sig, HIP-1215 timer, swaps
│   ├── src/HbarLendingVault.sol   HBAR collateral / USDC debt, priced by 0x168
│   ├── src/ExchangeRatePricer.sol
│   ├── src/AgentRegistry.sol      ERC-8004 identity registry
│   ├── src/tachi/                 TachiGuard, BtcLoanVault, BtcPriceFeed, TachiAuditLog, test token
│   └── test/                      32 tests
├── agents/                    Agent server (TypeScript, Mastra)
│   ├── src/agents/                Calliope, Selene
│   ├── src/workflows/guardianCycle.ts   watch → propose → check → ask → execute → record
│   ├── src/approvals.ts           phrase + tap + EIP-712 device approvals
│   ├── src/server.ts              approvals API, STT/TTS, x402 paywall, demo trigger
│   ├── src/tools/                 guardian (Agent Kit tool + policies), hcs, prices, saucerswap,
│   │                              lending, x402, ens, ensRecords
│   ├── src/tachi/                 Tachi client (Schnorr, VTXO gas) and loan helpers
│   └── src/scripts/               setup, proofs and the Tachi end-to-end test
└── nextjs-app/                Next.js 16 PWA
    ├── src/app/approve/           voice + tap approval page
    ├── src/app/dashboard/         live dashboard, visual explainers, decision pages
    └── src/app/api/               guardian (Hedera), tachi, ens, decision detail
```

---

## Run it yourself

Testnet only, no real funds. You need Node 20+, Foundry, a Hedera testnet account, a Groq API key and some Sepolia ETH for ENS writes.

```bash
# 1. Contracts
cd contracts && forge test

# 2. Agents
cd agents
npm install
cp .env.example .env      # fill in your own keys; never commit .env
TACHI_ENABLED=true npx tsx src/watcher.ts    # agent server on :8787, checks every 30 s

# 3. Web app
cd nextjs-app
npm install
npm run dev -- --port 3001    # http://localhost:3001
```

Main settings in `agents/.env` (names only): `GROQ_API_KEY`, `CALLIOPE_PK`, `SELENE_PK`, `HEDERA_ACCOUNT_ID`, `HEDERA_PRIVATE_KEY`, `SELENE_ACCOUNT_ID`, `OWNER_ADDRESS`, `HCS_TOPIC_ID`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `TACHI_ENABLED`.

**Try the demo**

1. Open `/approve`, install it as an app, and turn on listening. Your device key registers itself on the guard.
2. Pick **Hedera** or **Tachi** in the header and press **Create danger (demo)**. It makes a real borrow that pushes the loan near liquidation.
3. Calliope speaks in your left ear, Selene in your right. Say **"approve Calliope"** and tap your earbud, or stay silent to see the $5 fallback.
4. Open `/dashboard` to watch the loop step light up, then open the decision to see the transaction, both signatures and the audit entry.

End-to-end test for the Bitcoin side, without a phone: `npx tsx src/scripts/tachi_e2e.ts` (it signs the approval with a test device key).

---

## Limits and honest notes

- **Testnets only.** Hedera testnet, Tachi signet, Sepolia.
- **The Hedera loan uses our own vault.** Bonzo Lend testnet cannot price assets (its oracle is broken), so no loan could be opened there. `HbarLendingVault` is a minimal lending vault priced by Hedera's own `0x168` exchange rate, with real testnet USDC and HBAR.
- **Tachi uses test tokens.** Tachi has no official stablecoin or wrapped BTC yet and contracts cannot hold native BTC, so tBTC and tUSD are test tokens we issued for the vault. The guard, the signatures and the audit log on Tachi are all real.
- **iOS** limits background audio and push. Earbud taps and voice approvals are most reliable on Mac and Android; the on-screen buttons work everywhere.
