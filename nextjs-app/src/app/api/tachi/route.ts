/**
 * GET /api/tachi
 * Live Bitcoin-side state from Tachi signet: the BTC-backed loan, the BTC/USD feed, TachiGuard's
 * policy and its on-chain decision hashes. Read-only (tachi_evmCall commits nothing).
 */
import { decodeFunctionResult, encodeFunctionData, parseAbi, type Abi, type Hex } from "viem";

const RPC = "https://rpc-signet.tachibtc.com";
export const TACHI_EXPLORER = "https://signet.tachibtcscan.com";
const T = {
  account: "0x7438371357b886247f8550e2f626b9e6c9c9ce14" as Hex,
  pubkey: "b1395f701b190cfcc86f963e29d9498fa65076b070e636d5052f24e9d207e151",
  tbtc: "0x0b1bfc685b44a7a215777a38d5f05b1d169a1557" as Hex,
  tusd: "0x9fbc75061de88769a10e20e66520089c1dfe2260" as Hex,
  feed: "0xe899124e807502eda8be9a9f183590f02e26f5d4" as Hex,
  vault: "0x01bac4d5f973a44aa2ba1ad4712e49610ef7fc52" as Hex,
  guard: "0x3257f6a5f67788abf689902c764893ad3222325b" as Hex,
};

const VAULT = parseAbi([
  "function getUserAccountData(address) view returns (uint256,uint256,uint256,uint256,uint256,uint256)",
  "function collateral(address) view returns (uint256)",
]);
const FEED = parseAbi([
  "function price() view returns (uint256)",
  "function updatedAt() view returns (uint256)",
  "function source() view returns (string)",
]);
const GUARD = parseAbi([
  "function policy() view returns (uint64,uint64,uint64,uint32)",
  "function decisionCount() view returns (uint256)",
  "function decisionHashes(uint256) view returns (bytes32)",
  "function spentToday() view returns (uint192)",
]);
const ERC20 = parseAbi(["function balanceOf(address) view returns (uint256)"]);

async function read<R>(to: Hex, abi: Abi, functionName: string, args: unknown[] = []): Promise<R> {
  const r = await fetch(`${RPC}/tachi_evmCall`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ from: T.account, to, data: encodeFunctionData({ abi, functionName, args }) }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`tachi_evmCall ${functionName}: ${r.status} ${await r.text()}`);
  const j = (await r.json()) as { status: number; return_data?: string; error?: string };
  if (j.status !== 1) throw new Error(`${functionName} reverted: ${j.error ?? j.return_data}`);
  return decodeFunctionResult({ abi, functionName, data: j.return_data as Hex }) as R;
}

let cache: { at: number; body: unknown } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.at < 30_000) return Response.json(cache.body);
  const errors: string[] = [];
  const safe = <R,>(p: Promise<R>, label: string) => p.catch((e) => { errors.push(`${label}: ${String(e).slice(0, 80)}`); return null; });

  const [acct, coll, price, updatedAt, source, policy, count, guardUsd, spent, balance] = await Promise.all([
    safe(read<readonly bigint[]>(T.vault, VAULT, "getUserAccountData", [T.account]), "loan"),
    safe(read<bigint>(T.vault, VAULT, "collateral", [T.account]), "collateral"),
    safe(read<bigint>(T.feed, FEED, "price"), "price"),
    safe(read<bigint>(T.feed, FEED, "updatedAt"), "updatedAt"),
    safe(read<string>(T.feed, FEED, "source"), "source"),
    safe(read<readonly [bigint, bigint, bigint, number]>(T.guard, GUARD, "policy"), "policy"),
    safe(read<bigint>(T.guard, GUARD, "decisionCount"), "decisionCount"),
    safe(read<bigint>(T.tusd, ERC20, "balanceOf", [T.guard]), "guardBalance"),
    safe(read<bigint>(T.guard, GUARD, "spentToday"), "spentToday"),
    safe(fetch(`${RPC}/tachi_balance?address=${T.pubkey}`, { cache: "no-store" }).then((r) => r.json()) as Promise<{ available_sat: number }>, "sats"),
  ]);

  const n = Number(count ?? 0);
  const ids = Array.from({ length: Math.min(6, n) }, (_, i) => n - i);
  const hashes = await Promise.all(ids.map((id) => safe(read<Hex>(T.guard, GUARD, "decisionHashes", [BigInt(id)]), `decision ${id}`)));

  const debt = acct ? Number(acct[1]) / 1e6 : 0;
  const hf = acct && debt > 0 ? Number(acct[5]) / 1e18 : 0;
  const body = {
    ts: new Date().toISOString(),
    network: "Tachi signet (Bitcoin)",
    explorer: TACHI_EXPLORER,
    contracts: T,
    loan: {
      collateralBtc: coll !== null ? Number(coll) / 1e8 : null,
      collateralUSD: acct ? Number(acct[0]) / 1e6 : null,
      debtUSD: acct ? debt : null,
      availableUSD: acct ? Number(acct[2]) / 1e6 : null,
      healthFactor: hf,
      status: !acct ? "price-stale" : debt === 0 ? "no-position" : hf < 1.1 ? "danger" : hf < 1.3 ? "warning" : "safe",
    },
    feed: {
      btcUsd: price !== null ? Number(price) / 1e8 : null,
      updatedAt: updatedAt !== null ? Number(updatedAt) : null,
      ageS: updatedAt !== null ? Math.floor(Date.now() / 1000) - Number(updatedAt) : null,
      source,
    },
    guard: {
      policy: policy ? { perActionCap: Number(policy[0]) / 1e6, withoutHumanLimit: Number(policy[1]) / 1e6, dailyCap: Number(policy[2]) / 1e6, version: Number(policy[3]) } : null,
      tusdBalance: guardUsd !== null ? Number(guardUsd) / 1e6 : null,
      spentTodayUSD: spent !== null ? Number(spent) / 1e6 : null,
      decisionCount: n,
      decisions: ids.map((id, i) => ({ id, decisionHash: hashes[i] })),
    },
    satsAvailable: balance?.available_sat ?? null,
    errors,
  };
  cache = { at: Date.now(), body };
  return Response.json(body);
}
