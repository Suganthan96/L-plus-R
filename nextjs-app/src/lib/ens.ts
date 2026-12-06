import {
  createPublicClient, http, parseAbi, namehash, toHex, encodeFunctionData, decodeFunctionResult,
  decodeAbiParameters, type Address, type Hex,
} from "viem";
import { sepolia } from "viem/chains";
import { packetToBytes } from "viem/ens";

export const ROOT = "lpr.eth";
export const AGENTS = ["calliope", "selene"] as const;
const GUARD = "0xfcaD07A48722a19455F949b8Ea139d3Ac6E007B9" as Address;
const HEDERA_RPC = "https://testnet.hashio.io/api";
const ERC8004_REGISTRY = "0xc98c0DEd35a8606d0536282643238Fd3a6871B48";
const ERC8004_CHAIN = 296;

const client = createPublicClient({
  chain: sepolia,
  transport: http(process.env.SEPOLIA_RPC ?? "https://ethereum-sepolia-rpc.publicnode.com"),
  batch: { multicall: true },
});

const RESOLVE_ABI = parseAbi(["function resolve(bytes name, bytes data) view returns (bytes)"]);
const DATA_ABI = parseAbi(["function data(bytes32 node, string key) view returns (bytes)"]);
const CONSENT_TYPES = {
  Consent: [
    { name: "node", type: "bytes32" }, { name: "accountChainId", type: "uint256" },
    { name: "account", type: "address" }, { name: "expiresAt", type: "uint256" },
  ],
} as const;

function erc7930(chainId: number, address: string) {
  let c = chainId.toString(16); if (c.length % 2) c = "0" + c;
  return `0x00010000${(c.length / 2).toString(16).padStart(2, "0")}${c}14${address.slice(2).toLowerCase()}`;
}

async function text(name: string, key: string): Promise<string | null> {
  try { const v = await client.getEnsText({ name, key }); return v || null; } catch { return null; }
}

async function texts<K extends string>(name: string, keys: readonly K[]): Promise<Record<K, string | null>> {
  const vals = await Promise.all(keys.map((k) => text(name, k)));
  return Object.fromEntries(keys.map((k, i) => [k, vals[i]])) as Record<K, string | null>;
}

async function data(resolver: Address, name: string, key: string): Promise<Hex | null> {
  try {
    const out = await client.readContract({
      address: resolver, abi: RESOLVE_ABI, functionName: "resolve",
      args: [toHex(packetToBytes(name)), encodeFunctionData({ abi: DATA_ABI, functionName: "data", args: [namehash(name), key] })],
    });
    const v = decodeFunctionResult({ abi: DATA_ABI, functionName: "data", data: out }) as Hex;
    return v === "0x" ? null : v;
  } catch { return null; }
}

async function ownedAccounts(resolver: Address, name: string, chainId: number) {
  const listing = await data(resolver, name, `accounts[${chainId}]`);
  if (!listing) return [];
  const n = (listing.length - 2) / 64;
  return Promise.all(Array.from({ length: n }, async (_, i) => {
    const [account] = decodeAbiParameters([{ type: "address" }], `0x${listing.slice(2 + i * 64, 2 + (i + 1) * 64)}`);
    const proof = await data(resolver, name, `accounts[${chainId}][${account.toLowerCase()}]`);
    if (!proof) return { account, verified: false, reason: "no proof" };
    const [expiresAt, signature] = decodeAbiParameters([{ type: "uint256" }, { type: "bytes" }], proof);
    const now = BigInt(Math.floor(Date.now() / 1000));
    if (expiresAt === BigInt(0) || now >= expiresAt || expiresAt > now + BigInt(63_072_000)) {
      return { account, verified: false, reason: "expiry out of range", expiresAt: Number(expiresAt) };
    }
    const verified = await client.verifyTypedData({
      address: account, signature, types: CONSENT_TYPES, primaryType: "Consent",
      domain: { name: "ENS Name Owned Accounts", version: "1", chainId: sepolia.id },
      message: { node: namehash(name), accountChainId: BigInt(chainId), account, expiresAt },
    }).catch(() => false);
    return { account, verified, expiresAt: Number(expiresAt), reason: verified ? undefined : "bad signature" };
  }));
}

async function guardPolicyVersion(): Promise<number | null> {
  try {
    const hedera = createPublicClient({ transport: http(HEDERA_RPC) });
    const p = await hedera.readContract({
      address: GUARD,
      abi: parseAbi(["function policy() view returns (uint256,uint256,uint256,uint256,uint32)"]),
      functionName: "policy",
    });
    return Number(p[4]);
  } catch { return null; }
}

import { decisionChain } from "./decisionChain";

const AGENT_KEYS = ["class", "schema", "agent-context", "agent-endpoint[mcp]", "agent-endpoint[a2a]", "agent-endpoint[web]", "payment-preference"] as const;
const DECISION_KEYS = ["decision.action", "decision.asset", "decision.amount", "decision.verdict", "decision.reasoning",
  "decision.ts", "reasoning-hash", "signature", "policy-version", "approval", "hcs", "hedera-tx", "tachi-tx", "tachi-audit", "chain", "result"] as const;

export async function loadEnsState(decisionLimit = 16) {
  const resolver = await client.getEnsResolver({ name: ROOT }).catch(() => null);

  const [root, status, guardVersion, rootAddr] = await Promise.all([
    texts(ROOT, ["guardian.policy", "class", "description", "agent-context"] as const),
    texts(`status.${ROOT}`, ["class", "heartbeat", "health-factor", "hbar-usd", "agents", "hcs", "decision-counter", "last-decision"] as const),
    guardPolicyVersion(),
    client.getEnsAddress({ name: ROOT }).catch(() => null),
  ]);

  let policy: Record<string, unknown> | null = null;
  try { policy = root["guardian.policy"] ? JSON.parse(root["guardian.policy"]) : null; } catch { policy = null; }

  const agents = await Promise.all(AGENTS.map(async (agent, i) => {
    const name = `${agent}.${ROOT}`;
    const regKey = `agent-registration[${erc7930(ERC8004_CHAIN, ERC8004_REGISTRY)}][${i + 1}]`;
    const [records, address, ensip25, accounts] = await Promise.all([
      texts(name, AGENT_KEYS),
      client.getEnsAddress({ name }).catch(() => null),
      text(name, regKey),
      resolver ? ownedAccounts(resolver, name, ERC8004_CHAIN) : Promise.resolve([]),
    ]);
    let context: unknown = null;
    try { context = records["agent-context"] ? JSON.parse(records["agent-context"]) : null; } catch { context = records["agent-context"]; }
    return {
      name, address, records: { ...records, "agent-context": context },
      ensip25: { key: regKey, verified: !!ensip25, registry: ERC8004_REGISTRY, registryChainId: ERC8004_CHAIN, agentId: i + 1 },
      ensip28: { chainId: ERC8004_CHAIN, accounts },
    };
  }));

  const counter = Number(status["decision-counter"] ?? "0") || 0;
  const signers = Object.fromEntries(agents.map((a) => [a.name.split(".")[0], a.ensip28.accounts.filter((x) => x.verified).map((x) => x.account)]));
  const ids = Array.from({ length: Math.min(decisionLimit, counter) }, (_, i) => counter - i);
  const decisions = await Promise.all(ids.map(async (n) => {
    const [cal, sel] = await Promise.all(AGENTS.map((a) => texts(`${n}.${a}.${ROOT}`, DECISION_KEYS)));
    const check = async (rec: Record<string, string | null>, agent: "calliope" | "selene") => {
      const hash = rec["reasoning-hash"] as Hex | null, sig = rec.signature as Hex | null;
      if (!hash || !sig) return { valid: false, signer: null };
      for (const addr of signers[agent] ?? []) {
        if (await client.verifyMessage({ address: addr, message: { raw: hash }, signature: sig }).catch(() => false)) {
          return { valid: true, signer: addr };
        }
      }
      return { valid: false, signer: null };
    };
    const [calSig, selSig] = await Promise.all([check(cal, "calliope"), check(sel, "selene")]);
    return {
      n,
      calliope: { name: `${n}.calliope.${ROOT}`, ...cal, signatureCheck: calSig },
      selene: { name: `${n}.selene.${ROOT}`, ...sel, signatureCheck: selSig },
    };
  }));

  return {
    ts: new Date().toISOString(),
    network: "sepolia",
    resolver,
    root: {
      name: ROOT, address: rootAddr, class: root.class, description: root.description,
      policy, policyVersion: policy ? Number(policy.version) : null,
      guardPolicyVersion: guardVersion,
      policyInSync: policy != null && guardVersion != null && Number(policy.version) === guardVersion,
    },
    status: { name: `status.${ROOT}`, ...status },
    agents,
    decisions,
  };
}

export type EnsState = Awaited<ReturnType<typeof loadEnsState>>;

/** One decision, both agents' records, signature checks against their ENSIP-28 accounts. */
export async function loadDecision(n: number) {
  const resolver = await client.getEnsResolver({ name: ROOT }).catch(() => null);
  const signers = Object.fromEntries(await Promise.all(AGENTS.map(async (a) => {
    const accts = resolver ? await ownedAccounts(resolver, `${a}.${ROOT}`, ERC8004_CHAIN) : [];
    return [a, accts.filter((x) => x.verified).map((x) => x.account)] as const;
  })));
  const [cal, sel] = await Promise.all(AGENTS.map((a) => texts(`${n}.${a}.${ROOT}`, DECISION_KEYS)));
  if (!cal["decision.action"] && !sel["decision.verdict"]) return null;
  const check = async (rec: Record<string, string | null>, agent: "calliope" | "selene") => {
    const hash = rec["reasoning-hash"] as Hex | null, sig = rec.signature as Hex | null;
    if (!hash || !sig) return { valid: false, signer: null as Address | null };
    for (const addr of signers[agent] ?? []) {
      if (await client.verifyMessage({ address: addr, message: { raw: hash }, signature: sig }).catch(() => false)) return { valid: true, signer: addr };
    }
    return { valid: false, signer: null as Address | null };
  };
  const [calSig, selSig] = await Promise.all([check(cal, "calliope"), check(sel, "selene")]);
  return {
    n,
    calliope: { name: `${n}.calliope.${ROOT}`, ...cal, signatureCheck: calSig },
    selene: { name: `${n}.selene.${ROOT}`, ...sel, signatureCheck: selSig },
  };
}
export type DecisionDetail = NonNullable<Awaited<ReturnType<typeof loadDecision>>>;

/** Which network each decision belongs to (for the Hedera / Tachi switch). Only reads a few keys per decision. */
export async function loadDecisionChains() {
  const counter = Number((await text(`status.${ROOT}`, "decision-counter")) ?? "0") || 0;
  const ids = Array.from({ length: counter }, (_, i) => i + 1);
  return Promise.all(ids.map(async (n) => {
    const r = await texts(`${n}.calliope.${ROOT}`, ["chain", "tachi-tx", "tachi-audit", "decision.asset"] as const);
    return { n, chain: decisionChain(r) };
  }));
}
