/**
 * Reads the user's real loan from the L+R lending vault on Hedera testnet.
 *
 * Bonzo Lend testnet cannot price assets (its oracle reverts with UnsupportedAsset for every
 * reserve), so no borrow can be opened there. The vault prices HBAR with Hedera's exchange-rate
 * system contract (0x168) and exposes the same getUserAccountData shape.
 * With no loan this reports hasPosition=false; it never invents a position.
 */
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { createPublicClient, http, parseAbi, type Address } from "viem";
import { LENDING_VAULT, RPC_URL, CHAIN_ID, GUARDIAN_GUARD, USDC } from "../config.js";

const hedera = {
  id: CHAIN_ID,
  name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
} as const;

const client = createPublicClient({ chain: hedera, transport: http(RPC_URL) });

const VAULT_ABI = parseAbi([
  "function getUserAccountData(address user) view returns (uint256 totalCollateralUSD, uint256 totalDebtUSD, uint256 availableBorrowsUSD, uint256 currentLiquidationThreshold, uint256 ltv, uint256 hf)",
  "function hbarCollateral(address) view returns (uint256)",
  "function usdcCollateral(address) view returns (uint256)",
]);

/** Health factor reported when there is no debt (finite so it survives JSON and zod). */
export const NO_DEBT_HF = 1_000_000;

/** USDC (6 dec) the guard holds and can spend on repays or collateral top-ups. */
export async function guardUsdcBalance(): Promise<bigint> {
  return client.readContract({
    address: USDC as Address, abi: parseAbi(["function balanceOf(address) view returns (uint256)"]),
    functionName: "balanceOf", args: [GUARDIAN_GUARD as Address],
  });
}

export async function readPosition(user: Address) {
  const [data, hbar, usdc] = await Promise.all([
    client.readContract({ address: LENDING_VAULT as Address, abi: VAULT_ABI, functionName: "getUserAccountData", args: [user] }),
    client.readContract({ address: LENDING_VAULT as Address, abi: VAULT_ABI, functionName: "hbarCollateral", args: [user] }),
    client.readContract({ address: LENDING_VAULT as Address, abi: VAULT_ABI, functionName: "usdcCollateral", args: [user] }),
  ]);
  const [collateral, debt, available, , ltv, hf] = data;
  const hasPosition = debt > 0n;
  return {
    hasPosition,
    healthFactor: hasPosition ? Number(hf) / 1e18 : NO_DEBT_HF,
    totalCollateralUSD: Number(collateral) / 1e6,
    totalDebtUSD: Number(debt) / 1e6,
    availableBorrowsUSD: Number(available) / 1e6,
    ltv: Number(ltv) / 10_000,
    collateralHbar: Number(hbar) / 1e8,
    collateralUsdc: Number(usdc) / 1e6,
  };
}

export const fetchHealthFactor = createTool({
  id: "fetchHealthFactor",
  description: "Read the user's real loan from the L+R lending vault on Hedera (HBAR collateral priced by Hedera's 0x168 exchange-rate contract, USDC debt). Health factor below 1.0 is liquidatable; 1,000,000 means no debt.",
  inputSchema: z.object({ walletAddress: z.string() }),
  outputSchema: z.object({
    hasPosition: z.boolean(),
    healthFactor: z.number(),
    totalCollateralUSD: z.number(),
    totalDebtUSD: z.number(),
    availableBorrowsUSD: z.number(),
    ltv: z.number(),
    collateralHbar: z.number(),
    collateralUsdc: z.number(),
  }),
  execute: async (ctx) => readPosition(ctx.context.walletAddress as Address),
});
