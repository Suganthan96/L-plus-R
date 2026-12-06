/**
 * GET /api/guardian
 * Returns live L+R guardian state: health factor, on-chain policy, HCS audit log.
 * Uses raw JSON-RPC to Hedera testnet + Hedera mirror node REST API.
 */

const RPC    = "https://testnet.hashio.io/api";
const MIRROR = "https://testnet.mirrornode.hedera.com";

const GUARDIAN_GUARD  = "0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9";
// L+R lending vault: HBAR collateral priced by Hedera's 0x168 exchange-rate contract, USDC debt.
// (Bonzo Lend testnet cannot price assets, so no loan can be opened there.)
const LENDING_VAULT   = "0x72C666FC6B59dC935568F4DD6378cbeCcF64Cf87";
const OWNER           = "0xD32432814ECF32035087929D4653315A20c3ba98";
const HCS_TOPIC_ID    = process.env.HCS_TOPIC_ID ?? "0.0.11741379";
// ERC-8004 Agent Identity Registry (deployed Dec 5 2026, Hedera testnet)
const AGENT_REGISTRY  = "0xc98c0DEd35a8606d0536282643238Fd3a6871B48";

// ABI selectors (keccak256 of function signatures)
const SEL_GET_ACCOUNT_DATA = "0xbf92857c"; // getUserAccountData(address)
const SEL_HBAR_COLLATERAL  = "0xcb880ce5"; // hbarCollateral(address)
const SEL_POLICY           = "0x0505c8c9"; // policy()
const SEL_PROPOSAL_COUNT   = "0xda35c664"; // proposalCount()
const SEL_AGENT_URI        = "0x78396cb3"; // agentURI(uint256)
const SEL_TOTAL_AGENTS     = "0xc5053712"; // totalAgents()

function padAddr(addr: string): string {
  return "000000000000000000000000" + addr.slice(2).toLowerCase();
}

async function ethCall(to: string, data: string): Promise<string> {
  const r = await fetch(RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call",
      params: [{ to, data }, "latest"] }),
    cache: "no-store",
  });
  const j = await r.json() as { result?: string; error?: { message: string } };
  if (j.error) throw new Error(j.error.message);
  return j.result ?? "0x";
}

function decodeUint(hex: string, slot = 0): bigint {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  const start = slot * 64;
  return BigInt("0x" + (clean.slice(start, start + 64) || "0").padStart(64, "0"));
}

type MirrorMsg = {
  consensus_timestamp: string; message: string; sequence_number: number;
  chunk_info?: { number: number; total: number; initial_transaction_id?: { transaction_valid_start: string; account_id: string } } | null;
};

const decode = (b64: string) => { try { return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))); } catch { return b64; } };
const tryJson = (s: string) => { try { return JSON.parse(s) as Record<string, unknown>; } catch { return null; } };

/** Reads the audit topic and reassembles multi-chunk entries into one JSON record each. */
async function fetchHcsMessages(topicId: string, limit = 10) {
  try {
    const r = await fetch(`${MIRROR}/api/v1/topics/${topicId}/messages?limit=100&order=desc`, { cache: "no-store" });
    const j = await r.json() as { messages?: MirrorMsg[] };
    const msgs = [...(j.messages ?? [])].reverse(); // oldest first
    const out: { seq: number; ts: string; text: string; parsed: Record<string, unknown> | null }[] = [];
    const groups = new Map<string, { parts: string[]; total: number; seq: number; ts: string }>();
    for (const m of msgs) {
      const text = decode(m.message);
      const ci = m.chunk_info;
      if (ci && ci.total > 1 && ci.initial_transaction_id) {
        const key = `${ci.initial_transaction_id.account_id}@${ci.initial_transaction_id.transaction_valid_start}`;
        const g = groups.get(key) ?? { parts: [], total: ci.total, seq: m.sequence_number, ts: m.consensus_timestamp };
        g.parts[ci.number - 1] = text;
        groups.set(key, g);
        if (g.parts.filter((x) => x !== undefined).length === g.total) {
          const full = g.parts.join("");
          out.push({ seq: g.seq, ts: g.ts, text: full, parsed: tryJson(full) });
        }
        continue;
      }
      // Older entries were split into separate messages: join a continuation onto the entry before it.
      const prev = out[out.length - 1];
      if (!text.trimStart().startsWith("{") && prev && !prev.parsed) {
        prev.text += text; prev.parsed = tryJson(prev.text);
        continue;
      }
      out.push({ seq: m.sequence_number, ts: m.consensus_timestamp, text, parsed: tryJson(text) });
    }
    // Routine "no action" ticks every 30 s would push real decisions off the list.
    return out.reverse().filter((m) => m.parsed?.event !== "CYCLE_NO_ACTION").slice(0, limit);
  } catch {
    return [];
  }
}

export async function GET() {
  const errors: string[] = [];

  // --- Real loan from the lending vault (values are USD with 6 decimals) ---
  let healthFactor     = 0;
  let collateralUSD    = 0;
  let debtUSD          = 0;
  let availableBorrows = 0;
  let collateralHbar   = 0;
  const hfSource       = "vault";

  try {
    const [raw, hbarRaw] = await Promise.all([
      ethCall(LENDING_VAULT, SEL_GET_ACCOUNT_DATA + padAddr(OWNER)),
      ethCall(LENDING_VAULT, SEL_HBAR_COLLATERAL + padAddr(OWNER)),
    ]);
    collateralUSD    = Number(decodeUint(raw, 0)) / 1e6;
    debtUSD          = Number(decodeUint(raw, 1)) / 1e6;
    availableBorrows = Number(decodeUint(raw, 2)) / 1e6;
    collateralHbar   = Number(decodeUint(hbarRaw)) / 1e8;
    healthFactor     = debtUSD > 0 ? Number(decodeUint(raw, 5)) / 1e18 : 0;
  } catch (e) {
    errors.push("vault: " + String(e).slice(0, 60));
  }

  // --- GuardianGuard on-chain policy ---
  let policy: { perActionCap: number; withoutHumanLimit: number; largeLimit: number; dailyCap: number; policyVersion: number } | null = null;
  let proposalCount = 0;
  try {
    const [polRaw, countRaw] = await Promise.all([
      ethCall(GUARDIAN_GUARD, SEL_POLICY),
      ethCall(GUARDIAN_GUARD, SEL_PROPOSAL_COUNT),
    ]);
    policy = {
      perActionCap:       Number(decodeUint(polRaw, 0)) / 1e6,
      withoutHumanLimit:  Number(decodeUint(polRaw, 1)) / 1e6,
      largeLimit:         Number(decodeUint(polRaw, 2)) / 1e6,
      dailyCap:           Number(decodeUint(polRaw, 3)) / 1e6,
      policyVersion:      Number(decodeUint(polRaw, 4)),
    };
    proposalCount = Number(decodeUint(countRaw));
  } catch (e) {
    errors.push("policy: " + String(e).slice(0, 60));
  }

  // --- HCS audit log + ERC-8004 agent identities (parallel) ---
  const [hcsMessages, agentIdentities] = await Promise.all([
    fetchHcsMessages(HCS_TOPIC_ID),
    fetchAgentIdentities(),
  ]);

  // --- Compose response ---
  const hfStatus =
    healthFactor === 0 ? "no-position"
    : healthFactor < 1.1 ? "danger"
    : healthFactor < 1.3 ? "warning"
    : "safe";

  return Response.json({
    ts: new Date().toISOString(),
    position: { healthFactor, collateralUSD, debtUSD, availableBorrows, collateralHbar, hfSource, hfStatus, vault: LENDING_VAULT },
    guardian: { address: GUARDIAN_GUARD, policy, proposalCount },
    hcs: { topicId: HCS_TOPIC_ID, messages: hcsMessages },
    agents: agentIdentities,
    hedera: { rpc: RPC, chain: 296, owner: OWNER },
    errors,
  });
}

// Fetch ERC-8004 agent identities from AgentRegistry on Hedera testnet
async function fetchAgentIdentities() {
  try {
    const [totalRaw, registrations] = await Promise.all([ethCall(AGENT_REGISTRY, SEL_TOTAL_AGENTS), agentRegistrations()]);
    const total    = Number(decodeUint(totalRaw));

    const agents = await Promise.all(
      Array.from({ length: total }, (_, i) => i + 1).map(async (id) => {
        const idHex = id.toString(16).padStart(64, "0");
        const uriRaw = await ethCall(AGENT_REGISTRY, SEL_AGENT_URI + idHex);
        // decode ABI-encoded string
        const clean  = uriRaw.startsWith("0x") ? uriRaw.slice(2) : uriRaw;
        const length = parseInt(clean.slice(64, 128), 16);
        const uri    = Buffer.from(clean.slice(128, 128 + length * 2), "hex").toString("utf8");
        // parse data: URI → JSON
        let meta: Record<string, unknown> | null = null;
        try {
          const json = uri.replace("data:application/json,", "");
          meta = JSON.parse(json);
        } catch { /* keep null */ }
        return { agentId: id, uri, meta, registration: registrations.get(id) ?? null };
      }),
    );

    return { registry: AGENT_REGISTRY, hederaId: "0.0.11742822", standard: "ERC-8004", agents };
  } catch (e) {
    return { registry: AGENT_REGISTRY, error: String(e).slice(0, 80), agents: [] };
  }
}

// keccak256("AgentRegistered(uint256,address,string)"): emitted once per agent by the ERC-8004 registry
const TOPIC_AGENT_REGISTERED = "0x0d063c6022";

/** The Hedera transaction that registered each agent, read from the registry's event logs on the mirror node. */
async function agentRegistrations() {
  const out = new Map<number, { txHash: string; timestamp: string; owner: string }>();
  try {
    const r = await fetch(`${MIRROR}/api/v1/contracts/0.0.11742822/results/logs?limit=100&order=asc`, { cache: "no-store" });
    const j = await r.json() as { logs?: { transaction_hash: string; timestamp: string; topics: string[] }[] };
    for (const l of j.logs ?? []) {
      if (!l.topics[0]?.startsWith(TOPIC_AGENT_REGISTERED)) continue;
      out.set(Number(BigInt(l.topics[1])), { txHash: l.transaction_hash, timestamp: l.timestamp, owner: "0x" + l.topics[2].slice(-40) });
    }
  } catch { /* registry still readable without the tx links */ }
  return out;
}
