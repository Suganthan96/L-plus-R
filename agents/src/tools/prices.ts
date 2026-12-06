import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { RPC_URL, SAUCER_ROUTER, WHBAR, USDC } from "../config.js";

async function coingecko(): Promise<number> {
  const r = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=hedera-hashgraph&vs_currencies=usd",
    { signal: AbortSignal.timeout(5_000) }
  );
  const j = await r.json() as { "hedera-hashgraph": { usd: number } };
  return j["hedera-hashgraph"].usd;
}

async function binance(): Promise<number> {
  const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=HBARUSDT",
    { signal: AbortSignal.timeout(5_000) });
  const j = await r.json() as { price: string };
  return parseFloat(j.price);
}

const PYTH_HBAR_ID = "0x3728e591097635310e6341af53db8b7ee42da9b3a8d918f9463ce9cca886dfbd";
async function pyth(): Promise<number> {
  const r = await fetch(
    `https://hermes.pyth.network/v2/updates/price/latest?ids[]=${PYTH_HBAR_ID}`,
    { signal: AbortSignal.timeout(5_000) }
  );
  const j = await r.json() as { parsed: Array<{ price: { price: string; expo: number } }> };
  const p = j.parsed[0].price;
  return parseFloat(p.price) * Math.pow(10, p.expo);
}

// Hedera network exchange rate via the 0x168 system contract (1 cent = 1e8 tinycents).
async function hederaExchangeRate(): Promise<number> {
  const data = "0x" + "43a88229" + (100_000_000).toString(16).padStart(64, "0"); // tinybarsToTinycents(1 HBAR)
  const r = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: "0x0000000000000000000000000000000000000168", data }, "latest"] }),
    signal: AbortSignal.timeout(5_000),
  });
  const j = await r.json() as { result?: string; error?: { message: string } };
  if (!j.result) throw new Error(j.error?.message ?? "0x168 call failed");
  return Number(BigInt(j.result)) / 1e8 / 100;
}

/** HBAR/USD implied by the SaucerSwap USDC/WHBAR pool (router quote for 1 WHBAR). Reported, not used in the median. */
export async function dexHbarUsd(): Promise<number> {
  const sel = "0xd06ca61f"; // getAmountsOut(uint256,address[])
  const word = (h: string) => h.replace(/^0x/, "").padStart(64, "0");
  const data = sel + word((100_000_000).toString(16)) + word("40") + word("2") + word(WHBAR) + word(USDC);
  const r = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: SAUCER_ROUTER, data }, "latest"] }),
    signal: AbortSignal.timeout(5_000),
  });
  const j = await r.json() as { result?: string; error?: { message: string } };
  if (!j.result) throw new Error(j.error?.message ?? "router quote failed");
  const out = j.result.slice(2);
  return Number(BigInt("0x" + out.slice(64 * 3, 64 * 4))) / 1e6; // amounts[1], USDC 6 dec
}

function median(vals: number[]): number {
  const s = [...vals].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 !== 0 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export const fetchPrices = createTool({
  id: "fetchPrices",
  description: "Fetch HBAR/USD from Hedera's 0x168 exchange-rate contract, Pyth, CoinGecko and Binance; return the median and the spread, plus the SaucerSwap pool price and its deviation from the median. USDC = $1.00.",
  inputSchema: z.object({}),
  outputSchema: z.object({
    hbarUsd:   z.number(),
    usdcUsd:   z.number(),
    source:    z.string(),
    sources:   z.array(z.object({ name: z.string(), hbarUsd: z.number() })),
    spreadPct: z.number().optional(),
    dexHbarUsd: z.number().optional(),
    dexDeviationPct: z.number().optional(),
  }),
  execute: async (_ctx) => {
    const dex = await dexHbarUsd().catch(() => undefined);
    const results = await Promise.allSettled([
      hederaExchangeRate().then(p => ({ name: "hedera-0x168", hbarUsd: p })),
      pyth().then(p     => ({ name: "pyth",       hbarUsd: p })),
      coingecko().then(p => ({ name: "coingecko", hbarUsd: p })),
      binance().then(p  => ({ name: "binance",   hbarUsd: p })),
    ]);
    const sources = results
      .filter((r): r is PromiseFulfilledResult<{ name: string; hbarUsd: number }> => r.status === "fulfilled")
      .map(r => r.value);
    if (sources.length === 0) throw new Error("All price sources failed");
    const mid = median(sources.map(s => s.hbarUsd));
    const vals = sources.map(s => s.hbarUsd);
    return {
      hbarUsd: mid,
      usdcUsd: 1.0,
      source:  sources.map(s => s.name).join("+"),
      sources,
      spreadPct: mid > 0 ? ((Math.max(...vals) - Math.min(...vals)) / mid) * 100 : 0,
      dexHbarUsd: dex,
      dexDeviationPct: dex !== undefined && mid > 0 ? ((dex - mid) / mid) * 100 : undefined,
    };
  },
});

/** BTC/USD median from public market sources, for the Tachi price feed. */
export async function fetchBtcUsd(): Promise<{ price: number; sources: { name: string; price: number }[]; spreadPct: number }> {
  const get = async (name: string, url: string, pick: (j: any) => number) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(5_000) });
    const p = pick(await r.json());
    if (!Number.isFinite(p) || p <= 0) throw new Error(`${name}: bad price`);
    return { name, price: p };
  };
  const results = await Promise.allSettled([
    get("coingecko", "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd", (j) => j.bitcoin.usd),
    get("binance", "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT", (j) => parseFloat(j.price)),
    get("coinbase", "https://api.coinbase.com/v2/prices/BTC-USD/spot", (j) => parseFloat(j.data.amount)),
    // Cloud hosts (US data centres) are often blocked by Binance and rate-limited by CoinGecko: more independent venues.
    get("kraken", "https://api.kraken.com/0/public/Ticker?pair=XBTUSD", (j) => parseFloat((Object.values(j.result)[0] as { c: string[] }).c[0])),
    get("bitstamp", "https://www.bitstamp.net/api/v2/ticker/btcusd/", (j) => parseFloat(j.last)),
  ]);
  const sources = results.filter((r): r is PromiseFulfilledResult<{ name: string; price: number }> => r.status === "fulfilled").map((r) => r.value);
  if (sources.length < 2) throw new Error("fewer than 2 BTC price sources available");
  const vals = sources.map((s) => s.price);
  const price = median(vals);
  return { price, sources, spreadPct: ((Math.max(...vals) - Math.min(...vals)) / price) * 100 };
}
