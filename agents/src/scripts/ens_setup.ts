/**
 * One-time ENSv2 setup for lpr.eth on Sepolia (idempotent).
 *   status.lpr.eth registered in the lpr.eth UserRegistry
 *   guardian.policy on lpr.eth, mirroring the GuardianGuard policy on Hedera
 *   ENSIP-27 class/schema on every node
 *   ENSIP-28 owned-account listings with EIP-712 consent proofs for both agents
 *
 * Usage: cd agents && npx tsx src/scripts/ens_setup.ts
 */
import "dotenv/config";
import { createPublicClient, http, parseAbi, encodeAbiParameters, type Hex } from "viem";
import {
  ROOT_NAME, STATUS_NAME, POLICY_KEY, SCHEMA_BASE,
  registerSubname, writeRecords, buildAccountProof, accountsKey, accountProofKey, verifyOwnedAccounts, readText,
} from "../tools/ensRecords.js";
import { GUARDIAN_GUARD, RPC_URL, CHAIN_ID } from "../config.js";

const PARENT_EXPIRY = 1798887456n; // lpr.eth expiry; subnames cannot outlive it
const OWNER_ROLES = (1n << 24n) | (1n << 20n) | (1n << 16n); // SET_RESOLVER | SET_SUBREGISTRY | RENEW
const PROOF_TTL_S = 365n * 24n * 3600n;

async function guardPolicy() {
  const hedera = createPublicClient({ transport: http(RPC_URL) });
  const [perActionCap, withoutHumanLimit, largeLimit, dailyCap, version] = await hedera.readContract({
    address: GUARDIAN_GUARD as Hex,
    abi: parseAbi(["function policy() view returns (uint256,uint256,uint256,uint256,uint32)"]),
    functionName: "policy",
  });
  const usd = (v: bigint) => Number(v) / 1e6;
  return {
    perActionCap: usd(perActionCap), withoutHumanLimit: usd(withoutHumanLimit),
    largeLimit: usd(largeLimit), dailyCap: usd(dailyCap), version: Number(version),
  };
}

async function main() {
  const statusTx = await registerSubname("status", OWNER_ROLES, PARENT_EXPIRY);
  console.log(statusTx ? `status.lpr.eth registered: ${statusTx}` : "status.lpr.eth already registered");

  const p = await guardPolicy();
  const policy = JSON.stringify({ ...p, unit: "USD", asset: "USDC", guard: GUARDIAN_GUARD, guardChainId: CHAIN_ID });
  console.log("policy from GuardianGuard:", policy);

  const counter = (await readText(STATUS_NAME, "decision-counter")) ?? "0";
  const rootTx = await writeRecords([
    {
      name: ROOT_NAME,
      text: {
        [POLICY_KEY]: policy,
        class: "Org",
        description: "L+R: two AI guardians (Calliope + Selene) protecting DeFi loans on Hedera. Policy, agents and every decision live under this name.",
        "agent-context": JSON.stringify({
          system: "L+R", agents: ["calliope.lpr.eth", "selene.lpr.eth"], status: STATUS_NAME,
          decisions: "<n>.calliope.lpr.eth (proposal), <n>.selene.lpr.eth (verdict)", policyKey: POLICY_KEY,
        }),
      },
    },
    {
      name: STATUS_NAME,
      text: {
        class: "Application",
        description: "Live status of the L+R guardian: heartbeat, latest health factor, decision counter.",
        "decision-counter": counter,
      },
    },
  ]);
  console.log("root + status records:", rootTx);

  const expiresAt = BigInt(Math.floor(Date.now() / 1000)) + PROOF_TTL_S;
  const chains = encodeAbiParameters([{ type: "uint256" }], [BigInt(CHAIN_ID)]);
  const batches = [];
  for (const agent of ["calliope", "selene"] as const) {
    const name = `${agent}.${ROOT_NAME}`;
    const proof = await buildAccountProof(agent, name, CHAIN_ID, expiresAt);
    console.log(`${name}: listing ${proof.account}`);
    batches.push({
      name,
      text: {
        class: "Agent",
        schema: `${SCHEMA_BASE}/schemas/lpr-agent-v1.json`,
        [accountsKey(CHAIN_ID)]: "", // clear the earlier plain-text listing; ENSIP-28 uses data records
      },
      data: {
        [accountsKey(CHAIN_ID)]: proof.listing,
        [accountProofKey(CHAIN_ID, proof.account)]: proof.proof,
        "accounts-chains": chains,
      },
    });
  }
  const agentsTx = await writeRecords(batches);
  console.log("agent records:", agentsTx);

  for (const agent of ["calliope", "selene"]) {
    const res = await verifyOwnedAccounts(`${agent}.${ROOT_NAME}`, CHAIN_ID);
    console.log(`verify ${agent}:`, res);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
