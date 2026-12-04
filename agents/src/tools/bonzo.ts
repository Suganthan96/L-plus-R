import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { createPublicClient, http, parseAbi } from "viem";
import { BONZO_POOL, RPC_URL, CHAIN_ID } from "../config.js";

const hedera = {
  id: CHAIN_ID,
  name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
} as const;

const pubClient = createPublicClient({ chain: hedera, transport: http() });

const BONZO_ABI = parseAbi([
  "function getUserAccountData(address user) view returns (uint256 totalCollateralETH, uint256 totalDebtETH, uint256 availableBorrowsETH, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)",
]);

export const fetchHealthFactor = createTool({
  id: "fetchHealthFactor",
  description: "Read health factor and collateral/debt position from Bonzo Lend for a given wallet. Returns health factor as a decimal (e.g. 1.35). Below 1.0 means liquidatable.",
  inputSchema: z.object({
    walletAddress: z.string().describe("EVM wallet address to check"),
  }),
  outputSchema: z.object({
    healthFactor:        z.number(),
    totalCollateralUSD:  z.number(),
    totalDebtUSD:        z.number(),
    availableBorrowsUSD: z.number(),
    ltv:                 z.number(),
  }),
  execute: async (ctx) => {
    const { walletAddress } = ctx.context;
    const data = await pubClient.readContract({
      address: BONZO_POOL as `0x${string}`,
      abi: BONZO_ABI,
      functionName: "getUserAccountData",
      args: [walletAddress as `0x${string}`],
    });
    const toNum = (v: bigint, dec = 18) => Number(v) / 10 ** dec;
    return {
      healthFactor:        toNum(data[5]),
      totalCollateralUSD:  toNum(data[0]),
      totalDebtUSD:        toNum(data[1]),
      availableBorrowsUSD: toNum(data[2]),
      ltv:                 toNum(data[4], 4),
    };
  },
});
