import { createTool } from "@mastra/core/tools";
import { z } from "zod";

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

function median(vals: number[]): number {
  const s = [...vals].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 !== 0 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export const fetchPrices = createTool({
  id: "fetchPrices",
  description: "Fetch HBAR/USD price from 3 sources (CoinGecko, Binance, Pyth) and return the median. USDC = $1.00.",
  inputSchema: z.object({}),
  outputSchema: z.object({
    hbarUsd:  z.number(),
    usdcUsd:  z.number(),
    source:   z.string(),
    sources:  z.array(z.object({ name: z.string(), hbarUsd: z.number() })),
  }),
  execute: async (_ctx) => {
    const results = await Promise.allSettled([
      coingecko().then(p => ({ name: "coingecko", hbarUsd: p })),
      binance().then(p  => ({ name: "binance",   hbarUsd: p })),
      pyth().then(p     => ({ name: "pyth",       hbarUsd: p })),
    ]);
    const sources = results
      .filter((r): r is PromiseFulfilledResult<{ name: string; hbarUsd: number }> => r.status === "fulfilled")
      .map(r => r.value);
    if (sources.length === 0) throw new Error("All price sources failed");
    return {
      hbarUsd: median(sources.map(s => s.hbarUsd)),
      usdcUsd: 1.0,
      source:  sources.map(s => s.name).join("+"),
      sources,
    };
  },
});
