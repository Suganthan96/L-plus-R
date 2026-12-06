/**
 * The Bitcoin-side loan on Tachi signet: read it, keep its BTC/USD feed fresh, and act through TachiGuard.
 */
import { readFileSync } from "node:fs";
import { parseAbi, type Hex } from "viem";
import { callTachi, readTachi, tachiIdentity, TACHI_EXPLORER, type TachiTxResult } from "./client.js";
import { fetchBtcUsd } from "../tools/prices.js";

export const TACHI = JSON.parse(readFileSync(new URL("./deployment.json", import.meta.url), "utf8")) as {
  account: Hex; tbtc: Hex; tusd: Hex; feed: Hex; vault: Hex; guard: Hex;
};

const VAULT_ABI = parseAbi([
  "function getUserAccountData(address) view returns (uint256,uint256,uint256,uint256,uint256,uint256)",
  "function collateral(address) view returns (uint256)",
]);
const FEED_ABI = parseAbi([
  "function price() view returns (uint256)",
  "function updatedAt() view returns (uint256)",
  "function post(uint256,string)",
]);
const GUARD_ABI = parseAbi([
  "function execute(uint8 action, address asset, uint256 amount, address target, bytes32 decisionHash, bytes approvalSig, address deviceKey, uint256 nonce, uint256 expiry)",
  "function policy() view returns (uint64,uint64,uint64,uint32)",
  "function decisionCount() view returns (uint256)",
  "function decisionHashes(uint256) view returns (bytes32)",
  "function nonces(address) view returns (uint256)",
  "function deviceKeys(address) view returns (bool)",
  "function DOMAIN_SEPARATOR() view returns (bytes32)",
]);
const ERC20_ABI = parseAbi(["function balanceOf(address) view returns (uint256)"]);

export const TACHI_ACTION = { REPAY: 0, ADD_COLLATERAL: 1 } as const;
const NO_DEBT_HF = 1_000_000;

export async function readTachiLoan() {
  const me = tachiIdentity().address;
  const [data, coll, price, updatedAt, guardUsd] = await Promise.all([
    readTachi<readonly bigint[]>(TACHI.vault, VAULT_ABI, "getUserAccountData", [me]).catch(() => null),
    readTachi<bigint>(TACHI.vault, VAULT_ABI, "collateral", [me]),
    readTachi<bigint>(TACHI.feed, FEED_ABI, "price"),
    readTachi<bigint>(TACHI.feed, FEED_ABI, "updatedAt"),
    readTachi<bigint>(TACHI.tusd, ERC20_ABI, "balanceOf", [TACHI.guard]),
  ]);
  const ageS = Math.floor(Date.now() / 1000) - Number(updatedAt);
  const debt = data ? Number(data[1]) / 1e6 : null;
  return {
    chain: "tachi" as const,
    hasPosition: (debt ?? 0) > 0,
    priceStale: data === null,
    healthFactor: data && Number(data[1]) > 0 ? Number(data[5]) / 1e18 : NO_DEBT_HF,
    totalCollateralUSD: data ? Number(data[0]) / 1e6 : 0,
    totalDebtUSD: debt ?? 0,
    collateralBtc: Number(coll) / 1e8,
    btcUsd: Number(price) / 1e8,
    priceAgeS: ageS,
    guardUsd: Number(guardUsd) / 1e6,
    account: me,
    vault: TACHI.vault,
    guard: TACHI.guard,
  };
}

/** Posts the live BTC/USD median when the feed is older than maxAgeS or has moved by more than movePct. */
export async function refreshBtcFeed(maxAgeS = 600, movePct = 0.5): Promise<TachiTxResult | null> {
  const [onchain, updatedAt, live] = await Promise.all([
    readTachi<bigint>(TACHI.feed, FEED_ABI, "price"),
    readTachi<bigint>(TACHI.feed, FEED_ABI, "updatedAt"),
    fetchBtcUsd(),
  ]);
  const age = Math.floor(Date.now() / 1000) - Number(updatedAt);
  const moved = Math.abs(live.price - Number(onchain) / 1e8) / live.price * 100;
  if (age < maxAgeS && moved < movePct) return null;
  return callTachi(TACHI.feed, FEED_ABI, "post", [BigInt(Math.round(live.price * 1e8)), `median(${live.sources.map((s) => s.name).join(",")})`]);
}

export async function tachiGuardPolicy() {
  const [perActionCap, withoutHumanLimit, dailyCap, version] = await readTachi<readonly [bigint, bigint, bigint, number]>(TACHI.guard, GUARD_ABI, "policy");
  return { perActionCap: Number(perActionCap) / 1e6, withoutHumanLimit: Number(withoutHumanLimit) / 1e6, dailyCap: Number(dailyCap) / 1e6, version: Number(version) };
}

export const isTachiDevice = (key: Hex) => readTachi<boolean>(TACHI.guard, GUARD_ABI, "deviceKeys", [key]);
export const tachiDeviceNonce = (key: Hex) => readTachi<bigint>(TACHI.guard, GUARD_ABI, "nonces", [key]);

/** EIP-712 approval for TachiGuard (chain id 0x54434849 "TCHI"). */
export function tachiApprovalTypedData(p: { action: keyof typeof TACHI_ACTION; asset: Hex; amount: bigint }, nonce: bigint, expiry: bigint) {
  return {
    domain: { name: "TachiGuard", version: "1", chainId: 0x54434849, verifyingContract: TACHI.guard },
    types: {
      Approval: [
        { name: "guard", type: "address" }, { name: "action", type: "uint8" }, { name: "asset", type: "address" },
        { name: "amount", type: "uint256" }, { name: "target", type: "address" }, { name: "nonce", type: "uint256" },
        { name: "expiry", type: "uint256" },
      ],
    },
    primaryType: "Approval" as const,
    message: { guard: TACHI.guard, action: TACHI_ACTION[p.action], asset: p.asset, amount: p.amount, target: TACHI.vault, nonce, expiry },
  };
}

/** Executes through TachiGuard. With expectRevert the rejection itself is recorded on Tachi. */
export async function executeTachi(p: {
  action: keyof typeof TACHI_ACTION; amount: bigint; decisionHash: Hex;
  approval?: { signature: Hex; deviceKey: Hex; nonce: bigint; expiry: bigint };
  target?: Hex; expectRevert?: boolean;
}): Promise<TachiTxResult> {
  const asset = p.action === "REPAY" ? TACHI.tusd : TACHI.tbtc;
  return callTachi(TACHI.guard, GUARD_ABI, "execute", [
    TACHI_ACTION[p.action], asset, p.amount, p.target ?? TACHI.vault, p.decisionHash,
    p.approval?.signature ?? "0x", p.approval?.deviceKey ?? "0x0000000000000000000000000000000000000000",
    p.approval?.nonce ?? 0n, p.approval?.expiry ?? 0n,
  ], p.expectRevert ? { expectRevert: true, gasLimit: 120_000 } : {});
}

export async function tachiDecisions(limit = 8) {
  const count = Number(await readTachi<bigint>(TACHI.guard, GUARD_ABI, "decisionCount"));
  const ids = Array.from({ length: Math.min(limit, count) }, (_, i) => count - i);
  const hashes = await Promise.all(ids.map((id) => readTachi<Hex>(TACHI.guard, GUARD_ABI, "decisionHashes", [BigInt(id)])));
  return { count, decisions: ids.map((id, i) => ({ id, decisionHash: hashes[i] })), explorer: TACHI_EXPLORER };
}

const AUDIT_ABI = parseAbi(["function log(string level, string eventName, string entry) returns (uint256)"]);

/** Appends an audit entry to TachiAuditLog on Tachi: the Bitcoin-side counterpart of the HCS topic. */
export async function logToTachi(level: string, event: string, details: object): Promise<{ hash: string; link: string } | null> {
  const audit = (TACHI as { audit?: Hex }).audit;
  if (!audit) return null;
  const entry = JSON.stringify({ ts: new Date().toISOString(), level, event, ...details });
  const r = await callTachi(audit, AUDIT_ABI, "log", [level, event, entry]);
  return r.status === 1 ? { hash: r.hash, link: r.link } : null;
}
