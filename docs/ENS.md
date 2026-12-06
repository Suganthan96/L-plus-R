# L+R on ENS

ENS is L+R's **identity and proof layer**. It gives the two agents verifiable names, publishes the rules both the agents and the contracts must follow, and stores a signed, human-readable record of every decision, such as `33.calliope.lpr.eth`.

Everything is on **ENS v2 on Sepolia**.

---

## What we use, and why

| ENS feature | Name / record | What L+R does with it | Why it matters |
|---|---|---|---|
| **Public policy** | `lpr.eth` → `guardian.policy` | JSON of the limits ($50 per action, $5 without a human, $200 a day, version). The Hedera Agent Kit's `EnsPolicyGuard` reads it; a version mismatch with the on-chain guard blocks execution. | Rules anyone can read. If the agents and the contract ever disagree, nothing moves. |
| **ENSIP-25** agent registration | `agent-registration[<erc7930 registry>][<id>]` on `calliope.lpr.eth`, `selene.lpr.eth` | Attests that each name is the ERC-8004 agent registered on Hedera (#1, #2) | Name ↔ on-chain agent, verifiable both ways |
| **ENSIP-26** agent context | `agent-context`, `agent-endpoint[web]` | What each agent does and where to reach it | Discoverable by people and other agents |
| **ENSIP-27** class / schema | `class` (`Agent`, `Decision`, `Status`), `schema` | Typed records | Machine-readable, not free text |
| **ENSIP-28** owned accounts | data records with **EIP-712 consent** | Each agent's signing account, with the account's own signed consent | The dashboard checks that a decision was signed by the account the name owns |
| **Decision subnames** | `N.calliope.lpr.eth`, `N.selene.lpr.eth` | One pair per decision: action, amount, reasoning, reasoning hash, **the agent's signature**, approval method, result, links to the Hedera / Tachi tx and the audit entry | A permanent, readable, signed record per decision |
| **Status** | `status.lpr.eth` | Heartbeat, current health factor, decision counter | Proof the agents are alive |
| **Batch writes** | resolver `multicall` | Both agents' records written in one transaction | One decision, one atomic write |

---

## How it's built on ENS v2

ENS v2 uses **hierarchical registries**: each name can have its own registry for its subnames, and records live in a resolver.

```
ETHRegistry (ENSv2) ── lpr.eth ──▶ UserRegistry 0xb824…a479
                                     ├── status    (resolver: Permissioned Resolver)
                                     ├── calliope ─▶ UserRegistry 0x4653…25eE ── 1, 2, … 33, …   (N.calliope.lpr.eth)
                                     └── selene   ─▶ UserRegistry 0x5239…cfe2 ── 1, 2, … 33, …   (N.selene.lpr.eth)

Permissioned Resolver 0x5771…3a3d: records for every full name above (text + data records)
```

| Contract | Sepolia address |
|---|---|
| ENSv2 ETHRegistry | `0xD4eBcbBdF463C9c45784603Db0dDD499BC44A8B4` |
| `lpr.eth` UserRegistry | `0xb82467c20bc54388efc253a19f0b184c0930a479` |
| `calliope.lpr.eth` UserRegistry | `0x465301dA0174C47AC61Dd4355CeBCeB1644625eE` |
| `selene.lpr.eth` UserRegistry | `0x5239407D69b8776B17Bc39e49ce54C6fdFCCcfe2` |
| Permissioned Resolver (all records) | `0x5771cae3c16496382f5f56e480c5dba04e116a3d` |
| VerifiableFactory (deploys registries) | `0xda70306c98e97ece36f997a21368e53298572991` |
| UserRegistry implementation | `0x0822d199699f0a9d378617817a1439663234a126` |

**Decision names are real, owned subnames.** `calliope.lpr.eth` and `selene.lpr.eth` each have their own `UserRegistry`, deployed through ENS's official `VerifiableFactory` and attached with `setSubregistry` on the `lpr.eth` registry. Every decision number is registered in both (`register(label, owner, 0x0, resolver, roles, expiry)`), so `33.calliope.lpr.eth` exists as a name. Its records sit in the Permissioned Resolver, keyed by the full name.

Roles: in ENS v2 each role takes one 4-bit slot (`ROLE_REGISTRAR 1<<0`, `RENEW 1<<16`, `SET_SUBREGISTRY 1<<20`, `SET_RESOLVER 1<<24`; admin roles are 128 bits higher). Decision names are registered with `SET_RESOLVER | RENEW` and expire with `lpr.eth`.

Resolution: standard ENS lookups work (Universal Resolver, ENSIP-10). For example `getEnsText("33.calliope.lpr.eth", "decision.action")` returns `REPAY`.

---

## How a decision is written

1. The cycle finishes (executed, vetoed, rejected or expired).
2. `recordDecision()` reads `decision-counter` on `status.lpr.eth` and takes the next number `N`.
3. It **registers** `N` in the calliope and selene registries (owned subnames).
4. Calliope signs `keccak256(proposal)`, Selene signs `keccak256(verdict)`.
5. One resolver **multicall** writes both records:
   - `N.calliope.lpr.eth`: `decision.action`, `decision.asset`, `decision.amount`, `decision.reasoning`, `reasoning-hash`, `signature`, `approval`, `result`, `chain`, `hcs` or `tachi-audit`, `hedera-tx` or `tachi-tx`, `policy-version`, `decision.ts`
   - `N.selene.lpr.eth`: `decision.verdict`, `decision.reasoning`, `reasoning-hash`, `signature`, …
6. The counter on `status.lpr.eth` moves to `N`.

The dashboard's decision page (`/dashboard/decision/N`) reads both records back, recovers each signer from its signature, and checks it against the agent's ENSIP-28 owned account.

Code: [`agents/src/tools/ensRecords.ts`](../agents/src/tools/ensRecords.ts) (`recordDecision`, `writeRecords`, policy, ENSIP-28), [`agents/src/tools/ens.ts`](../agents/src/tools/ens.ts) (ENSIP-25/26/28/31 helpers), [`agents/src/scripts/ens_setup.ts`](../agents/src/scripts/ens_setup.ts), [`agents/src/scripts/ens_subnames.ts`](../agents/src/scripts/ens_subnames.ts) (subregistries and backfill), [`nextjs-app/src/lib/ens.ts`](../nextjs-app/src/lib/ens.ts) (reading and signature checks).

---

## The four locks on every decision

A decision is (1) **signed by the agent's key** listed in ENS, (2) written to the **audit log** (HCS on Hedera, TachiAuditLog on Bitcoin), (3) **hashed and stored by the guard contract**, and (4) published as an **ENS subname**. Faking one would mean faking all four.

## Try it

- [`lpr.eth`](https://sepolia.app.ens.domains/lpr.eth) · [`calliope.lpr.eth`](https://sepolia.app.ens.domains/calliope.lpr.eth) · [`selene.lpr.eth`](https://sepolia.app.ens.domains/selene.lpr.eth)
- Decisions: [`33.calliope.lpr.eth`](https://sepolia.app.ens.domains/33.calliope.lpr.eth) (voice + tap approval on Hedera), [`37.calliope.lpr.eth`](https://sepolia.app.ens.domains/37.calliope.lpr.eth) ($5 no-reply fallback on Tachi)
