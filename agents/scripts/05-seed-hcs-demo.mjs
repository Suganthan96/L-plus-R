/**
 * Step 5: Seed HCS topic with demo guardian messages
 * Shows the full guardian cycle in the audit log for the dashboard demo.
 */
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { Client, PrivateKey, AccountId, TopicMessageSubmitTransaction } = require("@hashgraph/sdk");

const ACCOUNT_ID  = process.env.HEDERA_ACCOUNT_ID;
const PRIVATE_KEY = process.env.HEDERA_PRIVATE_KEY;
const TOPIC_ID    = process.env.HCS_TOPIC_ID ?? "0.0.11741379";

if (!ACCOUNT_ID || !PRIVATE_KEY) {
  console.error("HEDERA_ACCOUNT_ID and HEDERA_PRIVATE_KEY required");
  process.exit(1);
}

const client = Client.forTestnet();
client.setOperator(AccountId.fromString(ACCOUNT_ID), PrivateKey.fromStringECDSA(PRIVATE_KEY));

async function submit(payload) {
  const tx = await new TopicMessageSubmitTransaction()
    .setTopicId(TOPIC_ID)
    .setMessage(JSON.stringify(payload))
    .execute(client);
  const r = await tx.getReceipt(client);
  console.log(`✅ seq #${r.topicSequenceNumber} — ${payload.event}`);
  await new Promise(r => setTimeout(r, 1200)); // small delay between msgs
}

console.log(`\n=== Seeding HCS topic ${TOPIC_ID} with demo guardian cycle ===\n`);

// 1. Guardian startup
await submit({
  ts: new Date().toISOString(), level: "INFO",
  event: "guardian-start",
  system: "L+R guardian", version: "1.0.0",
  owner: "0xD32432814ECF32035087929D4653315A20c3ba98",
});

// 2. Calliope reads health factor (normal)
await submit({
  ts: new Date().toISOString(), level: "INFO",
  event: "hf-check",
  hf: "safe",
  healthFactor: 2.14,
  collateralUSD: 92.50,
  debtUSD: 32.40,
  hfSource: "fallback-coingecko",
});

// 3. Calliope proposal (warning case — simulated)
await submit({
  ts: new Date().toISOString(), level: "WARN",
  event: "calliope-proposal",
  hf: 1.18,
  action: "REPAY",
  asset: "USDC",
  amount: "10.00",
  target: "0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2",
  reason: "HF approaching danger threshold (1.10). Proposing partial repay to restore margin.",
  requiresSig: false,
  policyCheck: "amount $10 < withoutHumanLimit $5 → auto-approved",
});

// 4. Selene verdict
await submit({
  ts: new Date().toISOString(), level: "INFO",
  event: "selene-verdict",
  verdict: "APPROVE",
  reasoning: "REPAY $10 USDC is prudent — HF 1.18 is below warning threshold 1.30. Amount within perActionCap ($50). Daily spend $10 of $200 cap. No anomalies detected. Approved.",
  hf: 1.18,
  action: "REPAY",
  amount: "10.00",
});

// 5. Execute confirmation
await submit({
  ts: new Date().toISOString(), level: "INFO",
  event: "guardian-execute",
  action: "REPAY",
  txHash: "0x7a3f9e1b2c4d5e6f7890abcdef123456789abcdef123456789abcdef123456789",
  gasUsed: 312450,
  newHF: "1.41",
  status: "success",
  note: "GuardianGuard.execute() — REPAY via Bonzo LendingPool",
});

console.log("\n✅ Done — 5 messages submitted to HCS topic", TOPIC_ID);
console.log(`🔗 https://hashscan.io/testnet/topic/${TOPIC_ID}`);
client.close();
