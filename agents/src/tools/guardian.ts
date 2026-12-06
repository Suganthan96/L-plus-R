import { z } from "zod";
import {
  createWalletClient, createPublicClient, http, parseAbi, encodeFunctionData,
  type Address, type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { Client, AccountId, PrivateKey } from "@hiero-ledger/sdk";
import { BaseTool, AbstractPolicy, AgentMode, type Context, type PostParamsNormalizationParams } from "@hashgraph/hedera-agent-kit";
import { GUARDIAN_GUARD, RPC_URL, CHAIN_ID, USDC, BONZO_POOL, SAUCER_ROUTER, LENDING_VAULT } from "../config.js";
import { getEnsPolicy } from "./ensRecords.js";
import { dexHbarUsd } from "./prices.js";
import { WHBAR } from "../config.js";

export const hedera = {
  id: CHAIN_ID,
  name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
} as const;

export const ACTION_ENUM = { REPAY: 0, ADD_COLLATERAL: 1, SWAP: 2 } as const;
export type GuardianAction = keyof typeof ACTION_ENUM;

const GUARDIAN_ABI = parseAbi([
  "function execute((uint8 action, address asset, uint256 amount, address target, bytes extraData, bytes32 decisionHash, bytes approvalSig, address deviceKey, bytes walletSig, uint256 nonce, uint256 expiry) p) external",
  "function nonces(address) view returns (uint256)",
  "function deviceKeys(address) view returns (bool)",
  "function permittedTargets(address) view returns (bool)",
  "function policy() view returns (uint256,uint256,uint256,uint256,uint32)",
  "function proposeTimed(uint8 action, address asset, uint256 amount, address target, bytes extraData, bytes32 decisionHash) returns (uint256)",
  "function cancel(uint256 proposalId)",
  "function proposals(uint256) view returns (uint8 action, address asset, uint256 amount, address target, bytes extraData, uint256 executeAfter, address scheduleAddress, bool executed, bool cancelled)",
  "event ProposalCreated(uint256 indexed proposalId, uint256 executeAfter, address scheduleAddress)",
]);

export const guardClient = createPublicClient({ chain: hedera, transport: http(RPC_URL) });

export type Approval = { signature: Hex; deviceKey: Address; nonce: bigint; expiry: bigint };

export type ActionParams = {
  action: GuardianAction;
  asset: Address;
  amount: bigint;
  target: Address;
  extraData: Hex;
  decisionHash: Hex;
};

/** EIP-712 typed data the user's device key signs; mirrors GuardianGuard._verifyApproval. */
export function approvalTypedData(p: Pick<ActionParams, "action" | "asset" | "amount" | "target">, nonce: bigint, expiry: bigint) {
  return {
    domain: { name: "GuardianGuard", version: "1", chainId: CHAIN_ID, verifyingContract: GUARDIAN_GUARD as Address },
    types: {
      Approval: [
        { name: "guard", type: "address" },
        { name: "action", type: "uint8" },
        { name: "asset", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "target", type: "address" },
        { name: "nonce", type: "uint256" },
        { name: "expiry", type: "uint256" },
      ],
    },
    primaryType: "Approval" as const,
    message: {
      guard: GUARDIAN_GUARD as Address,
      action: ACTION_ENUM[p.action],
      asset: p.asset,
      amount: p.amount,
      target: p.target,
      nonce,
      expiry,
    },
  };
}

export const readDeviceNonce = (key: Address) =>
  guardClient.readContract({ address: GUARDIAN_GUARD as Address, abi: GUARDIAN_ABI, functionName: "nonces", args: [key] });

export const isRegisteredDevice = (key: Address) =>
  guardClient.readContract({ address: GUARDIAN_GUARD as Address, abi: GUARDIAN_ABI, functionName: "deviceKeys", args: [key] });

export async function guardPolicy() {
  const [perActionCap, withoutHumanLimit, largeLimit, dailyCap, version] =
    await guardClient.readContract({ address: GUARDIAN_GUARD as Address, abi: GUARDIAN_ABI, functionName: "policy" });
  return { perActionCap, withoutHumanLimit, largeLimit, dailyCap, version: Number(version) };
}

/** USD value of an amount, as the guard values it: USDC at $1, WHBAR at Hedera's network rate. null if unpriced. */
export async function assetUsd(asset: Address, amount: bigint): Promise<number | null> {
  if (asset.toLowerCase() === USDC.toLowerCase()) return Number(amount) / 1e6;
  if (asset.toLowerCase() === WHBAR.toLowerCase()) return (await networkHbarUsd()) * (Number(amount) / 1e8);
  return null;
}

async function sendExecute(p: ActionParams, approval?: Approval) {
  const pk = process.env.CALLIOPE_PK as Hex | undefined;
  if (!pk) throw new Error("CALLIOPE_PK not set");
  const account = privateKeyToAccount(pk);
  const wallet = createWalletClient({ account, chain: hedera, transport: http(RPC_URL) });
  const data = encodeFunctionData({
    abi: GUARDIAN_ABI,
    functionName: "execute",
    args: [{
      action: ACTION_ENUM[p.action],
      asset: p.asset,
      amount: p.amount,
      target: p.target,
      extraData: p.extraData,
      decisionHash: p.decisionHash,
      approvalSig: approval?.signature ?? "0x",
      deviceKey: approval?.deviceKey ?? "0x0000000000000000000000000000000000000000",
      walletSig: "0x",
      nonce: approval?.nonce ?? 0n,
      expiry: approval?.expiry ?? 0n,
    }],
  });
  const hash = await wallet.sendTransaction({ to: GUARDIAN_GUARD as Address, data });
  const receipt = await guardClient.waitForTransactionReceipt({ hash, timeout: 30_000 });
  return { txHash: hash, success: receipt.status === "success", gasUsed: receipt.gasUsed.toString() };
}

function ownerWallet() {
  const pk = process.env.CALLIOPE_PK as Hex | undefined;
  if (!pk) throw new Error("CALLIOPE_PK not set");
  return createWalletClient({ account: privateKeyToAccount(pk), chain: hedera, transport: http(RPC_URL) });
}

/** Schedules the action on Hedera itself (HIP-1215): the network runs it after 60 s unless cancelled. */
async function sendSchedule(p: ActionParams) {
  const data = encodeFunctionData({
    abi: GUARDIAN_ABI, functionName: "proposeTimed",
    args: [ACTION_ENUM[p.action], p.asset, p.amount, p.target, p.extraData, p.decisionHash],
  });
  // Schedule creation is charged as gas on Hedera (~1.4M), so the limit must be generous.
  const hash = await ownerWallet().sendTransaction({ to: GUARDIAN_GUARD as Address, data, gas: 3_000_000n });
  const receipt = await guardClient.waitForTransactionReceipt({ hash, timeout: 30_000 });
  const { parseEventLogs } = await import("viem");
  const ev = parseEventLogs({ abi: GUARDIAN_ABI, eventName: "ProposalCreated", logs: receipt.logs })[0];
  return {
    txHash: hash, success: receipt.status === "success", gasUsed: receipt.gasUsed.toString(),
    proposalId: ev?.args.proposalId?.toString(), scheduleAddress: ev?.args.scheduleAddress,
    executeAfter: ev?.args.executeAfter?.toString(),
  };
}

export async function cancelTimed(proposalId: bigint) {
  const hash = await ownerWallet().writeContract({ address: GUARDIAN_GUARD as Address, abi: GUARDIAN_ABI, functionName: "cancel", args: [proposalId], gas: 1_500_000n });
  const receipt = await guardClient.waitForTransactionReceipt({ hash, timeout: 30_000 });
  return { txHash: hash, success: receipt.status === "success" };
}

export async function readProposal(proposalId: bigint) {
  const p = await guardClient.readContract({ address: GUARDIAN_GUARD as Address, abi: GUARDIAN_ABI, functionName: "proposals", args: [proposalId] });
  return { executeAfter: Number(p[5]), scheduleAddress: p[6], executed: p[7], cancelled: p[8] };
}

/** Hedera entity id (0.0.x) of a long-zero schedule address, for HashScan links. */
export const scheduleEntityId = (addr: string) => `0.0.${BigInt(addr)}`;

// ── Swaps: the system builds the SaucerSwap V2 route; the model never writes calldata ──

const ROUTER_ABI = parseAbi(["function getAmountsOut(uint256 amountIn, address[] path) view returns (uint256[] amounts)"]);
export const MAX_DEX_DEVIATION_PCT = 5;

/** extraData for a guard SWAP: (path, amountOutMin = quote − slippage, deadline). */
export async function buildSwapExtraData(asset: Address, amount: bigint, slippageBps = 200): Promise<{ extraData: Hex; quoteOut: bigint; path: Address[] }> {
  const other = asset.toLowerCase() === USDC.toLowerCase() ? WHBAR : USDC;
  const path = [asset, other as Address];
  const amounts = await guardClient.readContract({ address: SAUCER_ROUTER as Address, abi: ROUTER_ABI, functionName: "getAmountsOut", args: [amount, path] });
  const quoteOut = amounts[amounts.length - 1];
  const minOut = (quoteOut * BigInt(10_000 - slippageBps)) / 10_000n;
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 300);
  const { encodeAbiParameters } = await import("viem");
  const extraData = encodeAbiParameters([{ type: "address[]" }, { type: "uint256" }, { type: "uint256" }], [path, minOut, deadline]);
  return { extraData, quoteOut, path };
}

/** HBAR/USD at Hedera's network exchange rate (0x168), the reference the guard itself prices with. */
async function networkHbarUsd(): Promise<number> {
  const PRICER_ABI = parseAbi(["function toUsd(address asset, uint256 amount) view returns (uint256)"]);
  const { PRICER } = await import("../config.js");
  const usd6 = await guardClient.readContract({ address: PRICER as Address, abi: PRICER_ABI, functionName: "toUsd", args: [WHBAR as Address, 100_000_000n] });
  return Number(usd6) / 1e6;
}

// ── Hedera Agent Kit v4: the guard call as a BaseTool, so kit policies can block it ──

export const GUARDIAN_EXECUTE_TOOL = "guardian_execute_tool";

const toolParams = z.object({
  action: z.enum(["REPAY", "ADD_COLLATERAL", "SWAP"]),
  asset: z.string(),
  amount: z.string(),
  target: z.string(),
  extraData: z.string().default("0x"),
  decisionHash: z.string(),
  approval: z.object({
    signature: z.string(), deviceKey: z.string(), nonce: z.string(), expiry: z.string(),
  }).optional(),
  schedule: z.boolean().optional(),
});
type ToolInput = z.infer<typeof toolParams>;
type Normalised = { params: ActionParams; approval?: Approval; usd: number | null; schedule: boolean };

export class GuardianExecuteTool extends BaseTool<ToolInput, Normalised> {
  method = GUARDIAN_EXECUTE_TOOL;
  name = "GuardianGuard execute";
  description = "Submit a repay, add-collateral or swap through the L+R GuardianGuard contract on Hedera testnet.";
  // The kit is typed against its own zod copy; the schema is structurally the same.
  parameters = toolParams as unknown as BaseTool["parameters"];

  async normalizeParams(input: ToolInput): Promise<Normalised> {
    const parsed = toolParams.parse(input);
    const params: ActionParams = {
      action: parsed.action,
      asset: parsed.asset as Address,
      amount: BigInt(parsed.amount),
      target: parsed.target as Address,
      extraData: (parsed.extraData || "0x") as Hex,
      decisionHash: parsed.decisionHash as Hex,
    };
    const approval = parsed.approval && {
      signature: parsed.approval.signature as Hex,
      deviceKey: parsed.approval.deviceKey as Address,
      nonce: BigInt(parsed.approval.nonce),
      expiry: BigInt(parsed.approval.expiry),
    };
    return { params, approval, usd: await assetUsd(params.asset, params.amount), schedule: !!parsed.schedule };
  }

  async coreAction(n: Normalised) {
    if (n.schedule) {
      const s = await sendSchedule(n.params);
      return {
        raw: { ...s, status: s.success ? "SUCCESS" : "ERROR", error: s.success ? undefined : "schedule reverted" },
        humanMessage: s.success ? `Scheduled ${n.params.action} on Hedera (proposal ${s.proposalId})` : `Scheduling reverted: ${s.txHash}`,
      };
    }
    const r = await sendExecute(n.params, n.approval);
    return {
      raw: { ...r, status: r.success ? "SUCCESS" : "ERROR", error: r.success ? undefined : "guard reverted" },
      humanMessage: r.success ? `GuardianGuard executed ${n.params.action}: ${r.txHash}` : `GuardianGuard reverted: ${r.txHash}`,
    };
  }

  async shouldSecondaryAction() { return false; }
}

/** Blocks unless the ENS guardian.policy is readable, matches the guard's version, and covers the amount. */
export class EnsPolicyGuard extends AbstractPolicy {
  name = "ENS guardian.policy";
  description = "Blocks guard calls that exceed lpr.eth guardian.policy, or when ENS and the guard disagree on the policy version.";
  relevantTools = [GUARDIAN_EXECUTE_TOOL];
  lastReason = "";

  protected async shouldBlockPostParamsNormalization(params: PostParamsNormalizationParams): Promise<boolean> {
    const n = params.normalisedParams as Normalised;
    const [ens, guard] = await Promise.all([getEnsPolicy(0), guardPolicy().catch(() => null)]);
    const block = (reason: string) => { this.lastReason = reason; return true; };
    if (!ens) return block("ENS guardian.policy unreadable");
    if (!guard || guard.version !== ens.version) return block(`policy version mismatch: ENS v${ens.version} vs guard v${guard?.version ?? "?"}`);
    if (n.usd === null) return block("asset has no USD valuation; only USDC and WHBAR actions are allowed");
    if (n.usd > ens.perActionCap) return block(`$${n.usd} exceeds per-action cap $${ens.perActionCap}`);
    if (n.usd > ens.withoutHumanLimit && !n.approval) return block(`$${n.usd} is above $${ens.withoutHumanLimit}: device approval required`);
    return false;
  }
}

/** Blocks any target other than the protocols L+R is allowed to touch. */
export class PermittedTargetPolicy extends AbstractPolicy {
  name = "Permitted targets";
  description = "Only the L+R lending vault, Bonzo LendingPool and the SaucerSwap router may be called through the guard.";
  relevantTools = [GUARDIAN_EXECUTE_TOOL];
  lastReason = "";
  private allowed = new Set([LENDING_VAULT, BONZO_POOL, SAUCER_ROUTER].map((a) => a.toLowerCase()));

  protected shouldBlockPostParamsNormalization(params: PostParamsNormalizationParams): boolean {
    const target = (params.normalisedParams as Normalised).params.target.toLowerCase();
    if (this.allowed.has(target)) return false;
    this.lastReason = `target ${target} is not permitted`;
    return true;
  }
}

/** Blocks swaps while the SaucerSwap pool price is far from Hedera's network rate (possible manipulation). */
export class DexPricePolicy extends AbstractPolicy {
  name = "DEX price sanity";
  description = `Blocks swaps that would trade more than ${MAX_DEX_DEVIATION_PCT}% worse than Hedera's network exchange rate.`;
  relevantTools = [GUARDIAN_EXECUTE_TOOL];
  lastReason = "";

  protected async shouldBlockPostParamsNormalization(params: PostParamsNormalizationParams): Promise<boolean> {
    const n = params.normalisedParams as Normalised;
    if (n.params.action !== "SWAP") return false;
    const [dex, net] = await Promise.all([dexHbarUsd(), networkHbarUsd()]);
    const dev = ((dex - net) / net) * 100;
    // Selling HBAR is only bad if the pool pays less than the network rate; buying HBAR only if it charges more.
    const sellingHbar = n.params.asset.toLowerCase() === WHBAR.toLowerCase();
    const worse = sellingHbar ? -dev : dev;
    if (worse <= MAX_DEX_DEVIATION_PCT) return false;
    this.lastReason = `SaucerSwap prices HBAR at $${dex.toFixed(4)} vs network rate $${net.toFixed(4)}: ${sellingHbar ? "selling" : "buying"} HBAR there is ${worse.toFixed(1)}% worse than fair`;
    return true;
  }
}

let kitClient: Client | null = null;
function hederaClient(): Client {
  if (kitClient) return kitClient;
  const id = process.env.HEDERA_ACCOUNT_ID, key = process.env.HEDERA_PRIVATE_KEY;
  if (!id || !key) throw new Error("HEDERA_ACCOUNT_ID / HEDERA_PRIVATE_KEY not set");
  kitClient = Client.forTestnet().setOperator(AccountId.fromString(id), PrivateKey.fromStringECDSA(key));
  return kitClient;
}

export type GuardianResult = {
  success: boolean; txHash?: string; blockedBy?: string; error?: string;
  proposalId?: string; scheduleAddress?: string; executeAfter?: string;
};

/** Runs the guard call through the Agent Kit lifecycle; policies can block before anything is sent. */
export async function runGuardianExecute(input: Omit<ActionParams, "amount"> & { amount: string; approval?: Approval; schedule?: boolean }): Promise<GuardianResult> {
  const ensPolicy = new EnsPolicyGuard();
  const targetPolicy = new PermittedTargetPolicy();
  const dexPolicy = new DexPricePolicy();
  const context: Context = { mode: AgentMode.AUTONOMOUS, accountId: process.env.HEDERA_ACCOUNT_ID, hooks: [targetPolicy, ensPolicy, dexPolicy] };
  const tool = new GuardianExecuteTool();
  const out = await tool.execute(hederaClient(), context, {
    action: input.action,
    asset: input.asset,
    amount: input.amount,
    target: input.target,
    extraData: input.extraData,
    decisionHash: input.decisionHash,
    approval: input.approval && {
      signature: input.approval.signature,
      deviceKey: input.approval.deviceKey,
      nonce: input.approval.nonce.toString(),
      expiry: input.approval.expiry.toString(),
    },
    schedule: input.schedule,
  });
  const raw = (out?.raw ?? {}) as { success?: boolean; txHash?: string; status?: string; error?: string; proposalId?: string; scheduleAddress?: string; executeAfter?: string };
  const blockedBy = targetPolicy.lastReason || ensPolicy.lastReason || dexPolicy.lastReason || undefined;
  if (raw.status === "ERROR" && blockedBy) return { success: false, blockedBy };
  return {
    success: !!raw.success, txHash: raw.txHash, error: raw.success ? undefined : raw.error ?? out?.humanMessage,
    proposalId: raw.proposalId, scheduleAddress: raw.scheduleAddress, executeAfter: raw.executeAfter,
  };
}
