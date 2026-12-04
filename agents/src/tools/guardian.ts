import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import {
  createWalletClient, createPublicClient, http, parseAbi,
  encodeFunctionData, keccak256, encodeAbiParameters, parseAbiParameters,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { GUARDIAN_GUARD, RPC_URL, CHAIN_ID, POLICY } from "../config.js";

const hedera = {
  id: CHAIN_ID,
  name: "Hedera Testnet",
  nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
} as const;

const ACTION_ENUM: Record<string, number> = { REPAY: 0, ADD_COLLATERAL: 1, SWAP: 2 };

const GUARDIAN_ABI = parseAbi([
  "function execute((uint8 action, address asset, uint256 amount, address target, bytes extraData, bytes32 decisionHash, bytes approvalSig, address deviceKey, bytes walletSig, uint256 nonce, uint256 expiry) p) external",
  "function nonces(address) view returns (uint256)",
  "function DOMAIN_SEPARATOR() view returns (bytes32)",
  "function APPROVAL_TYPEHASH() view returns (bytes32)",
]);

export const executeGuardianAction = createTool({
  id: "executeGuardianAction",
  description: "Submit a DeFi action through GuardianGuard on-chain. Only call this after Selene has approved. Signs EIP-712 approval automatically when amount > withoutHumanLimit.",
  inputSchema: z.object({
    action:       z.enum(["REPAY", "ADD_COLLATERAL", "SWAP"]),
    asset:        z.string(),
    amount:       z.string().describe("Amount in token's smallest unit"),
    target:       z.string(),
    extraData:    z.string().default("0x"),
    decisionHash: z.string().describe("keccak256 of agent decision for audit"),
  }),
  outputSchema: z.object({
    txHash:   z.string(),
    success:  z.boolean(),
    gasUsed:  z.string().optional(),
    errorMsg: z.string().optional(),
  }),
  execute: async (ctx) => {
    const { action, asset, amount, target, extraData, decisionHash } = ctx.context;

    const pk = process.env.CALLIOPE_PK as `0x${string}`;
    if (!pk) throw new Error("CALLIOPE_PK not set");

    const account   = privateKeyToAccount(pk);
    const walletCli = createWalletClient({ account, chain: hedera, transport: http() });
    const pubCli    = createPublicClient({ chain: hedera, transport: http() });

    const amountBig  = BigInt(amount);
    const actionInt  = ACTION_ENUM[action] as 0 | 1 | 2;

    let approvalSig: `0x${string}` = "0x";
    let nonce = 0n;
    let expiry = 0n;

    if (amountBig > BigInt(POLICY.withoutHumanLimit)) {
      const domainSep = await pubCli.readContract({ address: GUARDIAN_GUARD as `0x${string}`, abi: GUARDIAN_ABI, functionName: "DOMAIN_SEPARATOR" });
      const typehash  = await pubCli.readContract({ address: GUARDIAN_GUARD as `0x${string}`, abi: GUARDIAN_ABI, functionName: "APPROVAL_TYPEHASH" });
      nonce           = await pubCli.readContract({ address: GUARDIAN_GUARD as `0x${string}`, abi: GUARDIAN_ABI, functionName: "nonces", args: [account.address] });
      expiry          = BigInt(Math.floor(Date.now() / 1000) + 300);

      const structHash = keccak256(encodeAbiParameters(
        parseAbiParameters("bytes32,address,uint8,address,uint256,address,uint256,uint256"),
        [typehash, GUARDIAN_GUARD as `0x${string}`, actionInt, asset as `0x${string}`, amountBig, target as `0x${string}`, nonce, expiry]
      ));
      const digest = keccak256(encodeAbiParameters(
        parseAbiParameters("bytes2,bytes32,bytes32"),
        ["0x1901", domainSep, structHash]
      ));
      approvalSig = await account.sign({ hash: digest });
    }

    const callData = encodeFunctionData({
      abi: GUARDIAN_ABI,
      functionName: "execute",
      args: [{
        action:       actionInt,
        asset:        asset as `0x${string}`,
        amount:       amountBig,
        target:       target as `0x${string}`,
        extraData:    (extraData || "0x") as `0x${string}`,
        decisionHash: decisionHash as `0x${string}`,
        approvalSig,
        deviceKey:    account.address,
        walletSig:    "0x",
        nonce,
        expiry,
      }],
    });

    try {
      const hash    = await walletCli.sendTransaction({ to: GUARDIAN_GUARD as `0x${string}`, data: callData });
      const receipt = await pubCli.waitForTransactionReceipt({ hash, timeout: 30_000 });
      return { txHash: hash, success: receipt.status === "success", gasUsed: receipt.gasUsed.toString() };
    } catch (err: unknown) {
      return { txHash: "0x", success: false, errorMsg: err instanceof Error ? err.message : String(err) };
    }
  },
});
