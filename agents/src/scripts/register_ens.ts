/**
 * Register lpr.eth + subnames on Sepolia using viem's ENS actions
 * Usage: npx tsx src/scripts/register_ens.ts
 */

import "dotenv/config";
import {
  createPublicClient,
  createWalletClient,
  http,
  parseEther,
  type Account,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import {
  getEnsAddress,
  getEnsText,
} from "viem/ens";

// ── Sepolia ENS contracts (ENSv1 legacy, still live) ──────────────────────────
const CTRL       = "0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968" as const;
const NAMEWRAPPER = "0x0635513f179D50A207757E05759CbD106d7dFcE8" as const;
const RESOLVER   = "0xE99638b40E4Fff0129D56f03b55b6bbC4BBE49b5" as const;
const REGISTRY   = "0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e" as const;
const BASE_REG   = "0x57f1887a8BF19b14fC0dF6Fd9B2acc9Af147eA85" as const;

const SECRET: `0x${string}` = "0x4c2b522d6c70722e6574682d6861636b6174686f6e2d323032362d454e532121";
const DURATION = 28 * 24 * 60 * 60; // 28 days

const AGENT_REGISTRY = "0xc98c0DEd35a8606d0536282643238Fd3a6871B48";
const REGISTRY_CHAIN = 296;

// ── ERC-7930 encoder ──────────────────────────────────────────────────────────
function encodeErc7930(chainId: number, address: string): string {
  const chainHex = chainId.toString(16);
  const chainPadded = chainHex.length % 2 === 1 ? "0" + chainHex : chainHex;
  const chainRefLen = (chainPadded.length / 2).toString(16).padStart(2, "0");
  return "0x0001" + "0000" + chainRefLen + chainPadded + "14" + address.slice(2).toLowerCase();
}

// ── namehash ──────────────────────────────────────────────────────────────────
import { labelhash, namehash } from "viem/ens";

// ── ABIs (minimal) ────────────────────────────────────────────────────────────
const CTRL_ABI = [
  {
    name: "makeCommitment",
    type: "function",
    stateMutability: "pure",
    inputs: [
      { name: "name", type: "string" },
      { name: "owner", type: "address" },
      { name: "duration", type: "uint256" },
      { name: "secret", type: "bytes32" },
      { name: "resolver", type: "address" },
      { name: "data", type: "bytes[]" },
      { name: "reverseRecord", type: "bool" },
      { name: "ownerControlledFuses", type: "uint16" },
    ],
    outputs: [{ type: "bytes32" }],
  },
  {
    name: "commit",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "commitment", type: "bytes32" }],
    outputs: [],
  },
  {
    name: "register",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "name", type: "string" },
      { name: "owner", type: "address" },
      { name: "duration", type: "uint256" },
      { name: "secret", type: "bytes32" },
      { name: "resolver", type: "address" },
      { name: "data", type: "bytes[]" },
      { name: "reverseRecord", type: "bool" },
      { name: "ownerControlledFuses", type: "uint16" },
    ],
    outputs: [],
  },
  {
    name: "rentPrice",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "name", type: "string" },
      { name: "duration", type: "uint256" },
    ],
    outputs: [
      { name: "base", type: "uint256" },
      { name: "premium", type: "uint256" },
    ],
  },
  {
    name: "available",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "name", type: "string" }],
    outputs: [{ type: "bool" }],
  },
  {
    name: "minCommitmentAge",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
] as const;

const NAMEWRAPPER_ABI = [
  {
    name: "setSubnodeOwner",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "parentNode", type: "bytes32" },
      { name: "label", type: "string" },
      { name: "owner", type: "address" },
      { name: "fuses", type: "uint32" },
      { name: "expiry", type: "uint64" },
    ],
    outputs: [{ type: "bytes32" }],
  },
] as const;

const RESOLVER_ABI = [
  {
    name: "setText",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "node", type: "bytes32" },
      { name: "key", type: "string" },
      { name: "value", type: "string" },
    ],
    outputs: [],
  },
  {
    name: "setAddr",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "node", type: "bytes32" },
      { name: "addr", type: "address" },
    ],
    outputs: [],
  },
] as const;

const REGISTRY_ABI = [
  {
    name: "setResolver",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "node", type: "bytes32" },
      { name: "resolver", type: "address" },
    ],
    outputs: [],
  },
] as const;

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const pk = process.env.CALLIOPE_PK as `0x${string}`;
  if (!pk) throw new Error("CALLIOPE_PK not set");

  const owner = process.env.OWNER_ADDRESS as `0x${string}`;
  if (!owner) throw new Error("OWNER_ADDRESS not set");

  const account: Account = privateKeyToAccount(pk);
  const RPC = "https://ethereum-sepolia-rpc.publicnode.com";

  const publicClient = createPublicClient({ chain: sepolia, transport: http(RPC) });
  const walletClient = createWalletClient({ account, chain: sepolia, transport: http(RPC) });

  console.log("Owner:", owner);
  console.log("Chain: Sepolia");

  // ── 1. Check availability ─────────────────────────────────────────────────
  const available = await publicClient.readContract({
    address: CTRL, abi: CTRL_ABI, functionName: "available", args: ["lpr"],
  });
  if (!available) throw new Error("lpr.eth is NOT available on Sepolia");
  console.log("✓ lpr.eth is available");

  // ── 2. Get price ──────────────────────────────────────────────────────────
  const { base, premium } = await publicClient.readContract({
    address: CTRL, abi: CTRL_ABI, functionName: "rentPrice",
    args: ["lpr", BigInt(DURATION)],
  }) as { base: bigint; premium: bigint };
  const price = base + premium;
  const budget = price + parseEther("0.01");
  console.log("Price:", price.toString(), "wei (~", Number(price) / 1e18, "ETH)");

  // ── 3. Make commitment hash ───────────────────────────────────────────────
  let commitment: `0x${string}`;
  try {
    commitment = await publicClient.readContract({
      address: CTRL, abi: CTRL_ABI, functionName: "makeCommitment",
      args: ["lpr", owner, BigInt(DURATION), SECRET, RESOLVER, [], false, 0],
    }) as `0x${string}`;
    console.log("Commitment:", commitment);
  } catch (e) {
    // makeCommitment not available — compute it ourselves (ENS formula)
    const { keccak256, encodePacked, toBytes } = await import("viem");
    const labelHash = labelhash("lpr");
    const nodeHash = namehash("lpr.eth");
    // ENS commitment = keccak256(abi.encode(label, owner, duration, secret, resolver, data[], reverseRecord, fuses))
    commitment = keccak256(
      encodePacked(
        ["bytes32", "address", "uint256", "bytes32", "address", "bytes32", "bool", "uint16"],
        [labelHash, owner, BigInt(DURATION), SECRET, RESOLVER, keccak256("0x"), false, 0]
      )
    );
    console.log("Commitment (computed):", commitment);
  }

  // ── 4. Commit ─────────────────────────────────────────────────────────────
  console.log("\nStep 1: Committing...");
  const commitHash = await walletClient.writeContract({
    address: CTRL, abi: CTRL_ABI, functionName: "commit", args: [commitment],
  });
  console.log("Commit tx:", commitHash);
  await publicClient.waitForTransactionReceipt({ hash: commitHash });
  console.log("✓ Committed");

  // ── 5. Wait 65 seconds ────────────────────────────────────────────────────
  console.log("\nWaiting 70 seconds for commitment to mature...");
  await new Promise(resolve => setTimeout(resolve, 70_000));
  console.log("✓ Commitment matured");

  // ── 6. Register ───────────────────────────────────────────────────────────
  console.log("\nStep 2: Registering lpr.eth...");
  const regHash = await walletClient.writeContract({
    address: CTRL, abi: CTRL_ABI, functionName: "register",
    args: ["lpr", owner, BigInt(DURATION), SECRET, RESOLVER, [], false, 0],
    value: budget,
  });
  console.log("Register tx:", regHash);
  await publicClient.waitForTransactionReceipt({ hash: regHash });
  console.log("✓ lpr.eth registered!");

  // ── compute nodes ─────────────────────────────────────────────────────────
  const lprNode       = namehash("lpr.eth");
  const calliopeNode  = namehash("calliope.lpr.eth");
  const seleneNode    = namehash("selene.lpr.eth");
  const subExpiry     = BigInt(Math.floor(Date.now() / 1000) + DURATION);

  // ── 7. Set resolver on lpr.eth ────────────────────────────────────────────
  const resolverHash = await walletClient.writeContract({
    address: REGISTRY, abi: REGISTRY_ABI, functionName: "setResolver",
    args: [lprNode, RESOLVER],
  });
  await publicClient.waitForTransactionReceipt({ hash: resolverHash });
  console.log("✓ Resolver set on lpr.eth");

  // ── 8. Create calliope.lpr.eth subname ───────────────────────────────────
  console.log("\nCreating calliope.lpr.eth...");
  const calHash = await walletClient.writeContract({
    address: NAMEWRAPPER, abi: NAMEWRAPPER_ABI, functionName: "setSubnodeOwner",
    args: [lprNode, "calliope", owner, 0, subExpiry],
  });
  await publicClient.waitForTransactionReceipt({ hash: calHash });

  await walletClient.writeContract({
    address: REGISTRY, abi: REGISTRY_ABI, functionName: "setResolver",
    args: [calliopeNode, RESOLVER],
  });
  console.log("✓ calliope.lpr.eth created");

  // ── 9. Create selene.lpr.eth subname ─────────────────────────────────────
  console.log("Creating selene.lpr.eth...");
  const selHash = await walletClient.writeContract({
    address: NAMEWRAPPER, abi: NAMEWRAPPER_ABI, functionName: "setSubnodeOwner",
    args: [lprNode, "selene", owner, 0, subExpiry],
  });
  await publicClient.waitForTransactionReceipt({ hash: selHash });

  await walletClient.writeContract({
    address: REGISTRY, abi: REGISTRY_ABI, functionName: "setResolver",
    args: [seleneNode, RESOLVER],
  });
  console.log("✓ selene.lpr.eth created");

  // ── compute ENSIP keys ────────────────────────────────────────────────────
  const registryEncoded = encodeErc7930(REGISTRY_CHAIN, AGENT_REGISTRY);
  const calliope25Key   = `agent-registration[${registryEncoded}][1]`;
  const selene25Key     = `agent-registration[${registryEncoded}][2]`;

  // ── 10. Set ENSIP-25/26/28/31 records ─────────────────────────────────────
  console.log("\nSetting ENSIP records...");

  async function setText(node: `0x${string}`, key: string, value: string) {
    const h = await walletClient.writeContract({
      address: RESOLVER, abi: RESOLVER_ABI, functionName: "setText",
      args: [node, key, value],
    });
    await publicClient.waitForTransactionReceipt({ hash: h });
  }

  async function setAddr(node: `0x${string}`, addr: `0x${string}`) {
    const h = await walletClient.writeContract({
      address: RESOLVER, abi: RESOLVER_ABI, functionName: "setAddr",
      args: [node, addr],
    });
    await publicClient.waitForTransactionReceipt({ hash: h });
  }

  // ENSIP-25
  await setText(calliopeNode, calliope25Key, "1");
  await setText(seleneNode,   selene25Key,   "1");
  console.log("✓ ENSIP-25 registration attestations set");

  // ENSIP-26 — Calliope
  await setText(calliopeNode, "agent-context", JSON.stringify({
    name: "Calliope", role: "defi-guardian-strategist", system: "L+R",
    "erc8004-registry": AGENT_REGISTRY, "erc8004-chain": REGISTRY_CHAIN, "erc8004-agent-id": 1,
  }));
  await setText(calliopeNode, "agent-endpoint[mcp]", "https://lpr.demo/calliope/mcp");
  await setText(calliopeNode, "agent-endpoint[a2a]", "https://lpr.demo/calliope/a2a");
  await setText(calliopeNode, "agent-endpoint[web]", "https://lpr.vercel.app");

  // ENSIP-26 — Selene
  await setText(seleneNode, "agent-context", JSON.stringify({
    name: "Selene", role: "defi-guardian-veto", system: "L+R",
    "erc8004-registry": AGENT_REGISTRY, "erc8004-chain": REGISTRY_CHAIN, "erc8004-agent-id": 2,
  }));
  await setText(seleneNode, "agent-endpoint[mcp]", "https://lpr.demo/selene/mcp");
  await setText(seleneNode, "agent-endpoint[a2a]", "https://lpr.demo/selene/a2a");
  await setText(seleneNode, "agent-endpoint[web]", "https://lpr.vercel.app");
  console.log("✓ ENSIP-26 context + endpoint records set");

  // ENSIP-28
  await setText(calliopeNode, `accounts[${REGISTRY_CHAIN}]`, owner);
  await setText(seleneNode,   `accounts[${REGISTRY_CHAIN}]`, owner);
  console.log("✓ ENSIP-28 account list set");

  // ENSIP-31
  const paymentPref = "0x" +
    "0001" + "0000" + "02" + "0128" + "14" + "0000000000000000000000000000000000001549" +
    "0001" + "0000" + "02" + "0128" + "00";
  await setText(calliopeNode, "payment-preference", paymentPref);
  await setText(seleneNode,   "payment-preference", paymentPref);
  console.log("✓ ENSIP-31 payment preferences set");

  // Address records
  await setAddr(lprNode,      owner);
  await setAddr(calliopeNode, owner);
  await setAddr(seleneNode,   owner);
  console.log("✓ Address records set");

  console.log("\n=== Done ===");
  console.log("calliope.lpr.eth ENSIP-25:", calliope25Key);
  console.log("selene.lpr.eth   ENSIP-25:", selene25Key);
  console.log("\nVerify:");
  console.log("  https://app.ens.domains/calliope.lpr.eth?tab=records&chain=sepolia");
  console.log("  https://app.ens.domains/selene.lpr.eth?tab=records&chain=sepolia");
}

main().catch(e => { console.error(e); process.exit(1); });
