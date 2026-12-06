/**
 * Step 1: Create HCS audit-log topic for L+R guardian
 *
 * Hedera Consensus Service (HCS) gives every Calliope proposal,
 * Selene verdict and execution an immutable, ordered, timestamped
 * record on the Hedera network — verifiable by anyone via Hashscan.
 *
 * Docs: https://docs.hedera.com/native/consensus/create-topic
 * Cost: ~$0.01 to create; $0.0008 per message
 */
import { createRequire } from "module";
const require = createRequire(
  "/Users/suganthan/projects/L-plus-R/agents/package.json"
);
const {
  Client,
  PrivateKey,
  AccountId,
  TopicCreateTransaction,
  TopicMessageSubmitTransaction,
  TopicMessageQuery,
} = require("@hashgraph/sdk");

const ACCOUNT_ID  = process.env.HEDERA_ACCOUNT_ID  || "0.0.11722067";
const PRIVATE_KEY = process.env.HEDERA_PRIVATE_KEY;

if (!PRIVATE_KEY) {
  console.error("HEDERA_PRIVATE_KEY env var required");
  process.exit(1);
}

const accountId  = AccountId.fromString(ACCOUNT_ID);
const privateKey = PrivateKey.fromStringECDSA(PRIVATE_KEY);
const client     = Client.forTestnet().setOperator(accountId, privateKey);

console.log("Creating HCS audit-log topic...");

// Create topic (public — anyone can read, operator submits)
const createTx = await new TopicCreateTransaction()
  .setTopicMemo("L+R guardian audit log v1 — testnet")
  .execute(client);

const createReceipt = await createTx.getReceipt(client);
const topicId = createReceipt.topicId.toString();

console.log(`\n✅ HCS Topic created: ${topicId}`);
console.log(`   Tx ID: ${createTx.transactionId.toString()}`);
console.log(`   HashScan: https://hashscan.io/testnet/topic/${topicId}`);
console.log(`\n👉 Add to agents/.env:\n   HCS_TOPIC_ID=${topicId}`);

// Wait for mirror node to register the topic
console.log("\nWaiting 5s for mirror node...");
await new Promise((r) => setTimeout(r, 5000));

// Send a test message to prove it works
const submitTx = await new TopicMessageSubmitTransaction({
  topicId,
  message: JSON.stringify({
    ts: new Date().toISOString(),
    level: "INFO",
    event: "TOPIC_CREATED",
    system: "L+R guardian",
    version: "1.0.0",
  }),
}).execute(client);

const submitReceipt = await submitTx.getReceipt(client);
console.log(`\n✅ Test message submitted — seq #${submitReceipt.topicSequenceNumber}`);
console.log(`   HashScan: https://hashscan.io/testnet/topic/${topicId}`);

client.close();
