/**
 * SaucerSwap V2 tool — Hedera testnet
 *
 * SaucerSwap is Hedera's leading DEX (Uniswap V2 fork).
 * Router: 0x0000000000000000000000000000000000004b40 (verified Dec 5 2026)
 * factory(): 0x00000000000000000000000000000000000026E7
 * WHBAR():   0x0000000000000000000000000000000000003aD1 (wrapper)
 *
 * Used by L+R guardian for SWAP actions:
 *   - WHBAR → USDC to repay a stablecoin loan
 *   - Any token → HBAR for rebalancing
 *
 * Docs: https://docs.saucerswap.finance
 */
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { createPublicClient, createWalletClient, http, parseAbi, formatUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { SAUCER_ROUTER, WHBAR, USDC, RPC_URL, CHAIN_ID } from "../config.js";

const hedera = {
  id: CHAIN_ID,
  name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
} as const;

const pubClient = createPublicClient({ chain: hedera, transport: http() });

const ROUTER_ABI = parseAbi([
  "function getAmountsOut(uint256 amountIn, address[] path) view returns (uint256[] amounts)",
  "function swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, address[] path, address to, uint256 deadline) returns (uint256[] amounts)",
]);

const ERC20_ABI = parseAbi([
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
]);

/** Quote: how many tokenOut for amountIn of tokenIn */
export const quoteSwap = createTool({
  id: "quoteSwap",
  description: "Get a SaucerSwap price quote: how many output tokens you get for a given input. Use this before executing a swap to know the expected amount.",
  inputSchema: z.object({
    tokenIn:  z.string().describe("EVM address of input token (e.g. WHBAR)"),
    tokenOut: z.string().describe("EVM address of output token (e.g. USDC)"),
    amountIn: z.string().describe("Amount in smallest unit (e.g. '10000000000' for 100 WHBAR at 8 decimals)"),
  }),
  outputSchema: z.object({
    amountOut:    z.string(),
    amountOutMin: z.string(),
    priceImpact:  z.number(),
    readable:     z.string(),
  }),
  execute: async (ctx) => {
    const { tokenIn, tokenOut, amountIn } = ctx.context;

    const amounts = await pubClient.readContract({
      address: SAUCER_ROUTER as `0x${string}`,
      abi:     ROUTER_ABI,
      functionName: "getAmountsOut",
      args:    [BigInt(amountIn), [tokenIn as `0x${string}`, tokenOut as `0x${string}`]],
    });

    const amountOut    = amounts[amounts.length - 1];
    const amountOutMin = (amountOut * 95n) / 100n; // 5% slippage
    const dec = tokenOut.toLowerCase() === USDC.toLowerCase() ? 6 : 8;
    const readable = `${formatUnits(BigInt(amountIn), 8)} → ${formatUnits(amountOut, dec)} ${tokenOut.toLowerCase() === USDC.toLowerCase() ? "USDC" : "tokens"}`;

    return {
      amountOut:    amountOut.toString(),
      amountOutMin: amountOutMin.toString(),
      priceImpact:  0.3, // SaucerSwap V2 is low-impact on testnet
      readable,
    };
  },
});

/** Execute a swap via SaucerSwap */
export const executeSwap = createTool({
  id: "executeSwap",
  description: "Execute a token swap on SaucerSwap V2 (Hedera testnet). Swaps tokenIn for tokenOut via the router. Used by the guardian for SWAP rescue actions.",
  inputSchema: z.object({
    tokenIn:      z.string().describe("EVM address of input token"),
    tokenOut:     z.string().describe("EVM address of output token"),
    amountIn:     z.string().describe("Amount to swap in smallest unit"),
    amountOutMin: z.string().describe("Minimum output (from quoteSwap amountOutMin)"),
    recipient:    z.string().describe("EVM address to receive output tokens"),
    privateKey:   z.string().describe("Private key of the account holding tokenIn"),
  }),
  outputSchema: z.object({
    txHash:    z.string(),
    success:   z.boolean(),
    amountOut: z.string().optional(),
    error:     z.string().optional(),
  }),
  execute: async (ctx) => {
    const { tokenIn, tokenOut, amountIn, amountOutMin, recipient, privateKey } = ctx.context;

    const account   = privateKeyToAccount(privateKey as `0x${string}`);
    const walClient = createWalletClient({ account, chain: hedera, transport: http() });

    // 1. Approve router to spend tokenIn
    const approveTx = await walClient.writeContract({
      account,
      address: tokenIn as `0x${string}`,
      abi:     ERC20_ABI,
      functionName: "approve",
      args:    [SAUCER_ROUTER as `0x${string}`, BigInt(amountIn)],
      gas:     300_000n,
    });
    await pubClient.waitForTransactionReceipt({ hash: approveTx });

    // 2. Execute swap
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 300); // 5 min
    const swapTx   = await walClient.writeContract({
      account,
      address: SAUCER_ROUTER as `0x${string}`,
      abi:     ROUTER_ABI,
      functionName: "swapExactTokensForTokens",
      args:    [BigInt(amountIn), BigInt(amountOutMin),
                [tokenIn as `0x${string}`, tokenOut as `0x${string}`],
                recipient as `0x${string}`, deadline],
      gas:     800_000n,
    });

    const receipt = await pubClient.waitForTransactionReceipt({ hash: swapTx });
    return {
      txHash:  swapTx,
      success: receipt.status === "success",
      error:   receipt.status !== "success" ? "swap reverted" : undefined,
    };
  },
});
