/**
 * ENS tools for L+R — ENSIP-25, 26, 28, 31
 *
 * ENSIP-25: Agent Registration Attestation
 *   text record key: agent-registration[<erc7930-registry>][<agentId>]
 *   verifies an ENS name is linked to an ERC-8004 agent registry entry
 *
 * ENSIP-26: Agent Context & Endpoints
 *   text record keys: agent-context, agent-endpoint[mcp|a2a|web]
 *
 * ENSIP-28: Name-Owned Accounts (EIP-712 consent)
 *
 * ENSIP-31: Payment Preferences (ERC-7930 token list)
 *
 * Uses viem for ENS resolution (Ethereum mainnet via public RPC).
 */

import { createPublicClient, http, type Address, type PublicClient } from "viem";
import { mainnet, sepolia } from "viem/chains";
import { getEnsText, getEnsAddress, namehash } from "viem/ens";

// ── Clients ───────────────────────────────────────────────────────────────────

const mainnetClient = createPublicClient({
  chain: mainnet,
  transport: http("https://eth.llamarpc.com"),
});

const sepoliaClient = createPublicClient({
  chain: sepolia,
  transport: http("https://rpc.sepolia.org"),
});

// ── ERC-7930 Interoperable Address Encoder (required by ENSIP-25 & 31) ────────

/**
 * Encode an EVM address as an ERC-7930 interoperable address (version 1, EIP-155).
 *
 * Layout: version(2) | chainType(2) | chainRefLen(1) | chainRef | addrLen(1) | addr
 *
 * @param chainId  EIP-155 chain ID (e.g. 1 = Ethereum mainnet, 296 = Hedera testnet)
 * @param address  EVM address (0x-prefixed)
 */
export function encodeErc7930(chainId: number, address: Address): string {
  const chainHex = chainId.toString(16);
  const chainPadded = chainHex.length % 2 === 1 ? "0" + chainHex : chainHex;
  const chainRefLen = (chainPadded.length / 2).toString(16).padStart(2, "0");
  return (
    "0x0001" +          // version
    "0000" +            // chainType: EIP-155
    chainRefLen +       // chainRef length in bytes
    chainPadded +       // chainRef (chain ID big-endian)
    "14" +              // addrLen: 20 bytes
    address.slice(2).toLowerCase()
  );
}

/**
 * Decode an ERC-7930 interoperable address back to { chainId, address }.
 */
export function decodeErc7930(encoded: string): { chainId: number; address: Address } | null {
  try {
    const hex = encoded.startsWith("0x") ? encoded.slice(2) : encoded;
    if (hex.slice(0, 4) !== "0001") return null; // version check
    // chainType at [4..8]: 0000 = EIP-155
    const chainRefLen = parseInt(hex.slice(8, 10), 16);
    const chainRefStart = 10;
    const chainId = parseInt(hex.slice(chainRefStart, chainRefStart + chainRefLen * 2), 16);
    const addrLenOffset = chainRefStart + chainRefLen * 2;
    const addrLen = parseInt(hex.slice(addrLenOffset, addrLenOffset + 2), 16);
    if (addrLen !== 20) return null;
    const addrStart = addrLenOffset + 2;
    const address = ("0x" + hex.slice(addrStart, addrStart + 40)) as Address;
    return { chainId, address };
  } catch {
    return null;
  }
}

// ── ENSIP-25: Agent Registration Attestation ──────────────────────────────────

/**
 * Build the ENSIP-25 text record key for an agent.
 *
 * @param registry  EVM address of the ERC-8004 registry
 * @param agentId   Agent ID as string (must not contain '[' or ']')
 * @param chainId   Chain ID where the registry is deployed
 */
export function buildEnsip25Key(
  registry: Address,
  agentId: string | number,
  chainId: number,
): string {
  if (String(agentId).includes("[") || String(agentId).includes("]"))
    throw new Error("agentId must not contain [ or ]");
  const encoded = encodeErc7930(chainId, registry);
  return `agent-registration[${encoded}][${agentId}]`;
}

/**
 * Verify that an ENS name attests to an ERC-8004 agent registration (ENSIP-25).
 *
 * @returns { verified, key, value }
 */
export async function verifyEnsip25(
  ensName: string,
  registry: Address,
  agentId: string | number,
  registryChainId: number,
  options?: { testnet?: boolean },
): Promise<{ verified: boolean; key: string; value: string | null; error?: string }> {
  const key = buildEnsip25Key(registry, agentId, registryChainId);
  try {
    const client = (options?.testnet ? sepoliaClient : mainnetClient) as unknown as PublicClient;
    const value = await getEnsText(client, { name: ensName, key });
    return { verified: typeof value === "string" && value.length > 0, key, value: value ?? null };
  } catch (e) {
    return { verified: false, key, value: null, error: String(e).slice(0, 80) };
  }
}

// ── ENSIP-26: Agent Context & Endpoints ───────────────────────────────────────

export type AgentIdentity = {
  name: string;
  address: Address | null;
  context: string | null;
  endpoints: { mcp: string | null; a2a: string | null; web: string | null };
};

/**
 * Resolve an ENS name as an AI agent (ENSIP-26).
 * Reads agent-context + agent-endpoint[mcp|a2a|web] text records.
 */
export async function resolveAgentIdentity(
  ensName: string,
  options?: { testnet?: boolean },
): Promise<AgentIdentity> {
  const client = (options?.testnet ? sepoliaClient : mainnetClient) as unknown as PublicClient;
  const [address, context, mcp, a2a, web] = await Promise.allSettled([
    getEnsAddress(client, { name: ensName }),
    getEnsText(client, { name: ensName, key: "agent-context" }),
    getEnsText(client, { name: ensName, key: "agent-endpoint[mcp]" }),
    getEnsText(client, { name: ensName, key: "agent-endpoint[a2a]" }),
    getEnsText(client, { name: ensName, key: "agent-endpoint[web]" }),
  ]);

  return {
    name: ensName,
    address: (address.status === "fulfilled" ? address.value : null) as Address | null,
    context: context.status === "fulfilled" ? context.value ?? null : null,
    endpoints: {
      mcp:  mcp.status === "fulfilled" ? mcp.value ?? null : null,
      a2a:  a2a.status === "fulfilled" ? a2a.value ?? null : null,
      web:  web.status === "fulfilled" ? web.value ?? null : null,
    },
  };
}

// ── ENSIP-28: Name-Owned Accounts ─────────────────────────────────────────────

/**
 * Build the ENSIP-28 record key for a chain's account list.
 */
export function ensip28AccountsKey(chainId: number): string {
  return `accounts[${chainId}]`;
}

/**
 * Build the ENSIP-28 record key for an account's proof.
 */
export function ensip28ProofKey(chainId: number, account: Address): string {
  return `accounts[${chainId}][${account.toLowerCase()}]`;
}

// ── ENSIP-31: Payment Preferences ─────────────────────────────────────────────

export type PaymentEntry = {
  chainId: number;
  address: Address | null; // null = native asset
  raw: string;
};

/**
 * Encode a payment preference list (ENSIP-31) from token entries.
 * Concatenates ERC-7930 interoperable addresses.
 *
 * @param entries  Array of { chainId, address } where address=null means native asset
 */
export function encodePaymentPreference(
  entries: Array<{ chainId: number; address: Address | null }>,
): string {
  return (
    "0x" +
    entries
      .map(({ chainId, address }) => {
        if (address === null) {
          // Native asset: ERC-7930 with zero-length target
          const chainHex = chainId.toString(16);
          const chainPadded = chainHex.length % 2 === 1 ? "0" + chainHex : chainHex;
          const refLen = (chainPadded.length / 2).toString(16).padStart(2, "0");
          return "0001" + "0000" + refLen + chainPadded + "00";
        }
        return encodeErc7930(chainId, address).slice(2); // drop 0x
      })
      .join("")
  );
}

/**
 * Parse a payment preference record (ENSIP-31).
 * Returns null if any entry is malformed (spec: ignore whole record on error).
 */
export function parsePaymentPreference(hex: string): PaymentEntry[] | null {
  try {
    const data = hex.startsWith("0x") ? hex.slice(2) : hex;
    const entries: PaymentEntry[] = [];
    let offset = 0;
    while (offset < data.length) {
      // version
      const version = data.slice(offset, offset + 4);
      if (version !== "0001") return null;
      offset += 4;
      // chainType (skip, assume EIP-155)
      offset += 4;
      // chainRefLen
      const chainRefLen = parseInt(data.slice(offset, offset + 2), 16);
      offset += 2;
      const chainId = parseInt(data.slice(offset, offset + chainRefLen * 2), 16);
      offset += chainRefLen * 2;
      // addrLen
      const addrLen = parseInt(data.slice(offset, offset + 2), 16);
      offset += 2;
      if (addrLen === 0) {
        entries.push({ chainId, address: null, raw: "0x0001" + "0000" + data.slice(offset - chainRefLen * 2 - 6, offset) });
      } else if (addrLen === 20) {
        const address = ("0x" + data.slice(offset, offset + 40)) as Address;
        offset += 40;
        entries.push({ chainId, address, raw: hex });
      } else {
        return null;
      }
    }
    return entries;
  } catch {
    return null;
  }
}

// ── L+R Agent ENS config (what records should exist) ─────────────────────────

export const LPR_REGISTRY_CHAIN_ID = 296; // Hedera testnet
export const LPR_REGISTRY_ADDRESS  = "0xc98c0DEd35a8606d0536282643238Fd3a6871B48" as Address;

/** What ENSIP-25 key Calliope's ENS name should set */
export const CALLIOPE_ENSIP25_KEY = buildEnsip25Key(LPR_REGISTRY_ADDRESS, 1, LPR_REGISTRY_CHAIN_ID);

/** What ENSIP-25 key Selene's ENS name should set */
export const SELENE_ENSIP25_KEY = buildEnsip25Key(LPR_REGISTRY_ADDRESS, 2, LPR_REGISTRY_CHAIN_ID);

/** What agent-context Calliope should set (ENSIP-26) */
export const CALLIOPE_AGENT_CONTEXT = JSON.stringify({
  name: "Calliope",
  role: "defi-guardian-strategist",
  description: "Left ear of L+R. Monitors Bonzo Finance health factor on Hedera, proposes REPAY/ADD_COLLATERAL/SWAP actions. Runs on Groq fast inference.",
  system: "L+R",
  registry: `erc8004:${LPR_REGISTRY_ADDRESS}@hedera-testnet:1`,
  "agent-registration": CALLIOPE_ENSIP25_KEY,
});

/** What agent-context Selene should set (ENSIP-26) */
export const SELENE_AGENT_CONTEXT = JSON.stringify({
  name: "Selene",
  role: "defi-guardian-veto",
  description: "Right ear of L+R. Reviews Calliope proposals, applies veto power via EIP-712. Runs on Claude Sonnet (OpenRouter).",
  system: "L+R",
  registry: `erc8004:${LPR_REGISTRY_ADDRESS}@hedera-testnet:2`,
  "agent-registration": SELENE_ENSIP25_KEY,
});

/** ENSIP-31 payment preference for L+R guardian wallet (USDC on Hedera testnet) */
export const LPR_PAYMENT_PREFERENCE = encodePaymentPreference([
  // USDC on Hedera testnet (chain 296)
  { chainId: 296, address: "0x0000000000000000000000000000000000001549" as Address },
  // Native HBAR on Hedera testnet
  { chainId: 296, address: null },
]);
