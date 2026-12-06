import {
  createPublicClient, createWalletClient, http, parseAbi, toHex, keccak256, namehash,
  encodeFunctionData, decodeFunctionResult, encodeAbiParameters, decodeAbiParameters,
  type Address, type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { packetToBytes } from "viem/ens";

export const ENS_RPC       = process.env.SEPOLIA_RPC ?? "https://ethereum-sepolia-rpc.publicnode.com";
export const ENS_RESOLVER  = "0x5771cae3c16496382f5f56e480c5dba04e116a3d" as Address; // Permissioned Resolver (Verifiable Factory proxy)
export const ENS_REGISTRY  = "0xD4eBcbBdF463C9c45784603Db0dDD499BC44A8B4" as Address; // ENSv2 ETHRegistry
export const ENS_USER_REG  = "0xb82467c20bc54388efc253a19f0b184c0930a479" as Address; // UserRegistry for lpr.eth
export const ROOT_NAME     = "lpr.eth";
export const POLICY_KEY    = "guardian.policy";
export const SCHEMA_BASE   = process.env.LPR_PUBLIC_URL ?? "https://lpr.vercel.app";

export const ENSIP28_DOMAIN_NAME = "ENS Name Owned Accounts";

const RESOLVER_ABI = parseAbi([
  "function setText(bytes name, string key, string value)",
  "function setData(bytes name, string key, bytes value)",
  "function setAddress(bytes name, uint256 coinType, bytes value)",
  "function multicall(bytes[] data) returns (bytes[] results)",
  "function resolve(bytes name, bytes data) view returns (bytes)",
]);
const DATA_ABI = parseAbi(["function data(bytes32 node, string key) view returns (bytes)"]);
const REGISTRY_ABI = parseAbi([
  "function register(string label, address owner, address registry, address resolver, uint256 roleBitmap, uint64 expiry) returns (uint256)",
]);

export const publicClient = createPublicClient({ chain: sepolia, transport: http(ENS_RPC) });

export const dnsName = (name: string): Hex => toHex(packetToBytes(name));

function ownerWallet() {
  const pk = process.env.CALLIOPE_PK as Hex | undefined;
  if (!pk) throw new Error("CALLIOPE_PK not set");
  const account = privateKeyToAccount(pk);
  return { account, wallet: createWalletClient({ account, chain: sepolia, transport: http(ENS_RPC) }) };
}

export function agentAccount(agent: "calliope" | "selene") {
  const pk = (agent === "calliope" ? process.env.CALLIOPE_PK : process.env.SELENE_PK) as Hex | undefined;
  if (!pk) throw new Error(`${agent === "calliope" ? "CALLIOPE_PK" : "SELENE_PK"} not set`);
  return privateKeyToAccount(pk);
}

// ── Writes ────────────────────────────────────────────────────────────────────

export type RecordBatch = {
  name: string;
  text?: Record<string, string>;
  data?: Record<string, Hex>;
};

/** Writes many text/data records for many names in one resolver multicall transaction. */
export async function writeRecords(batches: RecordBatch[]): Promise<Hex> {
  const { wallet } = ownerWallet();
  const calls: Hex[] = [];
  for (const b of batches) {
    const n = dnsName(b.name);
    for (const [key, value] of Object.entries(b.text ?? {})) {
      calls.push(encodeFunctionData({ abi: RESOLVER_ABI, functionName: "setText", args: [n, key, value] }));
    }
    for (const [key, value] of Object.entries(b.data ?? {})) {
      calls.push(encodeFunctionData({ abi: RESOLVER_ABI, functionName: "setData", args: [n, key, value] }));
    }
  }
  if (calls.length === 0) throw new Error("no records to write");
  const hash = await wallet.writeContract({
    address: ENS_RESOLVER, abi: RESOLVER_ABI, functionName: "multicall", args: [calls],
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`ENS record write reverted: ${hash}`);
  return hash;
}

/** Registers a subname token in the lpr.eth UserRegistry (idempotent: skips if already registered). */
export async function registerSubname(label: string, roleBitmap: bigint, expiry: bigint): Promise<Hex | null> {
  const { wallet, account } = ownerWallet();
  const existing = await publicClient.readContract({
    address: ENS_USER_REG,
    abi: parseAbi(["function getState(uint256 anyId) view returns (uint8)"]),
    functionName: "getState",
    args: [BigInt(keccak256(toHex(label)))],
  }).catch(() => 0);
  if (Number(existing) === 2) return null;
  const hash = await wallet.writeContract({
    address: ENS_USER_REG, abi: REGISTRY_ABI, functionName: "register",
    args: [label, account.address, "0x0000000000000000000000000000000000000000", ENS_RESOLVER, roleBitmap, expiry],
  });
  await publicClient.waitForTransactionReceipt({ hash });
  return hash;
}

// ── Reads ─────────────────────────────────────────────────────────────────────

export async function readText(name: string, key: string): Promise<string | null> {
  try { return (await publicClient.getEnsText({ name, key })) ?? null; } catch { return null; }
}

/** ENSIP-24 data record, read through the resolver's resolve(). */
export async function readData(name: string, key: string): Promise<Hex | null> {
  try {
    const inner = encodeFunctionData({ abi: DATA_ABI, functionName: "data", args: [namehash(name), key] });
    const out = await publicClient.readContract({
      address: ENS_RESOLVER, abi: RESOLVER_ABI, functionName: "resolve", args: [dnsName(name), inner],
    });
    const value = decodeFunctionResult({ abi: DATA_ABI, functionName: "data", data: out }) as Hex;
    return value === "0x" ? null : value;
  } catch { return null; }
}

// ── Policy (guardian.policy on lpr.eth) ───────────────────────────────────────

export type EnsPolicy = {
  perActionCap: number; withoutHumanLimit: number; largeLimit: number; dailyCap: number;
  version: number; unit: string;
};

export async function fetchEnsPolicy(): Promise<EnsPolicy | null> {
  const raw = await readText(ROOT_NAME, POLICY_KEY);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    return {
      perActionCap: Number(p.perActionCap), withoutHumanLimit: Number(p.withoutHumanLimit),
      largeLimit: Number(p.largeLimit), dailyCap: Number(p.dailyCap),
      version: Number(p.version), unit: String(p.unit ?? "USD"),
    };
  } catch { return null; }
}

let policyCache: { at: number; value: EnsPolicy | null } | null = null;
export async function getEnsPolicy(maxAgeMs = 60_000): Promise<EnsPolicy | null> {
  if (policyCache && Date.now() - policyCache.at < maxAgeMs) return policyCache.value;
  const value = await fetchEnsPolicy();
  policyCache = { at: Date.now(), value };
  return value;
}

// ── ENSIP-28: owned-account consent ───────────────────────────────────────────

export const CONSENT_TYPES = {
  Consent: [
    { name: "node", type: "bytes32" },
    { name: "accountChainId", type: "uint256" },
    { name: "account", type: "address" },
    { name: "expiresAt", type: "uint256" },
  ],
} as const;

export const ensip28Domain = (ensChainId: number) =>
  ({ name: ENSIP28_DOMAIN_NAME, version: "1", chainId: ensChainId }) as const;

export const accountsKey = (chainId: number) => `accounts[${chainId}]`;
export const accountProofKey = (chainId: number, account: Address) => `accounts[${chainId}][${account.toLowerCase()}]`;

export async function buildAccountProof(
  agent: "calliope" | "selene", ensName: string, accountChainId: number, expiresAt: bigint,
): Promise<{ account: Address; listing: Hex; proof: Hex }> {
  const account = agentAccount(agent);
  const signature = await account.signTypedData({
    domain: ensip28Domain(sepolia.id),
    types: CONSENT_TYPES,
    primaryType: "Consent",
    message: { node: namehash(ensName), accountChainId: BigInt(accountChainId), account: account.address, expiresAt },
  });
  return {
    account: account.address,
    listing: encodeAbiParameters([{ type: "address" }], [account.address]),
    proof: encodeAbiParameters([{ type: "uint256" }, { type: "bytes" }], [expiresAt, signature]),
  };
}

export type OwnedAccount = { account: Address; verified: boolean; expiresAt?: number; reason?: string };

export async function verifyOwnedAccounts(ensName: string, accountChainId: number): Promise<OwnedAccount[]> {
  const listing = await readData(ensName, accountsKey(accountChainId));
  if (!listing) return [];
  const words = (listing.length - 2) / 64;
  const out: OwnedAccount[] = [];
  for (let i = 0; i < words; i++) {
    const [account] = decodeAbiParameters([{ type: "address" }], `0x${listing.slice(2 + i * 64, 2 + (i + 1) * 64)}` as Hex);
    const proof = await readData(ensName, accountProofKey(accountChainId, account));
    if (!proof) { out.push({ account, verified: false, reason: "no proof record" }); continue; }
    const [expiresAt, signature] = decodeAbiParameters([{ type: "uint256" }, { type: "bytes" }], proof);
    const now = BigInt(Math.floor(Date.now() / 1000));
    if (expiresAt === 0n || signature === "0x") { out.push({ account, verified: false, reason: "empty proof" }); continue; }
    if (now >= expiresAt) { out.push({ account, verified: false, reason: "proof expired" }); continue; }
    if (expiresAt > now + 63_072_000n) { out.push({ account, verified: false, reason: "expiry > 2 years" }); continue; }
    const ok = await publicClient.verifyTypedData({
      address: account, signature,
      domain: ensip28Domain(sepolia.id), types: CONSENT_TYPES, primaryType: "Consent",
      message: { node: namehash(ensName), accountChainId: BigInt(accountChainId), account, expiresAt },
    }).catch(() => false);
    out.push({ account, verified: ok, expiresAt: Number(expiresAt), reason: ok ? undefined : "signature mismatch" });
  }
  return out;
}

// ── Decision records (wildcard names under each agent) ────────────────────────

export const STATUS_NAME = `status.${ROOT_NAME}`;

export type DecisionInput = {
  proposal: { action: string; asset: string; amount: string; urgency?: string; confidence?: number; reasoning: string };
  verdict:  { verdict: string; reasoning: string; conditions: string };
  result:   "executed" | "vetoed" | "rejected" | "no-action";
  policyVersion: number;
  approval: string;
  hcs?: string;
  hederaTx?: string;
  tachiTx?: string;
  /** Tachi tx hash of the TachiAuditLog entry (Bitcoin-side decisions use it instead of HCS). */
  tachiAudit?: string;
};

async function signHash(agent: "calliope" | "selene", hash: Hex): Promise<Hex> {
  return agentAccount(agent).signMessage({ message: { raw: hash } });
}

let decisionQueue: Promise<unknown> = Promise.resolve();

/** Writes N.calliope.lpr.eth and N.selene.lpr.eth in one transaction and bumps the counter on status.lpr.eth. */
export function recordDecision(d: DecisionInput): Promise<{ n: number; tx: Hex; calliope: string; selene: string }> {
  // Serialised: the counter is read-then-written, so concurrent cycles would otherwise reuse a number.
  const run = decisionQueue.then(() => writeDecision(d));
  decisionQueue = run.catch(() => undefined);
  return run;
}

// ── ENSv2 owned subnames for decisions ───────────────────────────────────────
// calliope.lpr.eth and selene.lpr.eth each have their own UserRegistry (see scripts/ens_subnames.ts), so every
// decision number is registered there too: N.calliope.lpr.eth becomes a real name the ENS app can show, with the
// Permissioned Resolver that already holds its records.
const SUBREG_ABI = parseAbi([
  "function getSubregistry(string label) view returns (address)",
  "function register(string label, address owner, address registry, address resolver, uint256 roleBitmap, uint64 expiry) returns (uint256)",
]);
const DECISION_EXPIRY = 1798887456n; // lpr.eth expiry; subnames cannot outlive it
const DECISION_ROLES = (1n << 24n) | (1n << 16n); // SET_RESOLVER | RENEW
async function registerDecisionLabels(n: number) {
  const { wallet, account } = ownerWallet();
  for (const agent of ["calliope", "selene"]) {
    const registry = await publicClient.readContract({ address: ENS_USER_REG, abi: SUBREG_ABI, functionName: "getSubregistry", args: [agent] }).catch(() => null);
    if (!registry || registry === "0x0000000000000000000000000000000000000000") continue;
    try {
      const hash = await wallet.writeContract({ address: registry, abi: SUBREG_ABI, functionName: "register",
        args: [String(n), account.address, "0x0000000000000000000000000000000000000000", ENS_RESOLVER, DECISION_ROLES, DECISION_EXPIRY] });
      await publicClient.waitForTransactionReceipt({ hash });
    } catch (e) {
      console.error(`  ENS: could not register ${n}.${agent}.${ROOT_NAME}:`, e instanceof Error ? e.message.split("\n")[0] : e);
    }
  }
}

async function writeDecision(d: DecisionInput): Promise<{ n: number; tx: Hex; calliope: string; selene: string }> {
  const prev = Number((await readText(STATUS_NAME, "decision-counter")) ?? "0") || 0;
  const n = prev + 1;
  const proposalHash = keccak256(toHex(JSON.stringify(d.proposal)));
  const verdictHash  = keccak256(toHex(JSON.stringify(d.verdict)));
  const [calSig, selSig] = await Promise.all([signHash("calliope", proposalHash), signHash("selene", verdictHash)]);
  const ts = new Date().toISOString();
  const shared = {
    class: "Decision",
    "policy-version": String(d.policyVersion),
    result: d.result,
    ...(d.hcs ? { hcs: d.hcs } : {}),
    ...(d.hederaTx ? { "hedera-tx": d.hederaTx } : {}),
    ...(d.tachiTx ? { "tachi-tx": d.tachiTx } : {}),
    ...(d.tachiAudit ? { "tachi-audit": d.tachiAudit } : {}),
    chain: d.proposal && "chain" in d.proposal ? String((d.proposal as { chain?: string }).chain ?? "hedera") : "hedera",
    "decision.ts": ts,
  };
  await registerDecisionLabels(n); // owned subnames first, so the names exist in the ENS app
  const calliope = `${n}.calliope.${ROOT_NAME}`;
  const selene   = `${n}.selene.${ROOT_NAME}`;
  const tx = await writeRecords([
    {
      name: calliope,
      text: {
        ...shared,
        "decision.action": d.proposal.action, "decision.asset": d.proposal.asset, "decision.amount": d.proposal.amount,
        "decision.reasoning": d.proposal.reasoning.slice(0, 600),
        "reasoning-hash": proposalHash, signature: calSig, approval: d.approval,
      },
    },
    {
      name: selene,
      text: {
        ...shared,
        "decision.verdict": d.verdict.verdict, "decision.reasoning": d.verdict.reasoning.slice(0, 600),
        "reasoning-hash": verdictHash, signature: selSig,
      },
    },
    { name: STATUS_NAME, text: { "decision-counter": String(n), "last-decision": ts } },
  ]);
  return { n, tx, calliope, selene };
}

export function verifyDecisionSignature(hash: Hex, signature: Hex, expected: Address) {
  return publicClient.verifyMessage({ address: expected, message: { raw: hash }, signature });
}

export async function writeHeartbeat(fields: Record<string, string>): Promise<Hex> {
  return writeRecords([{ name: STATUS_NAME, text: { heartbeat: new Date().toISOString(), ...fields } }]);
}
