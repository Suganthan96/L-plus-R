/**
 * L+R Watcher — polls the Bonzo position every 30 seconds.
 * On each tick, runs the full guardianCycle workflow:
 *   fetch → Calliope proposes → Selene reviews → execute if approved → HCS log
 *
 * Required env vars (set in agents/.env):
 *   ANTHROPIC_API_KEY       — for Calliope (Haiku) + Selene (Sonnet)
 *   CALLIOPE_PK             — ECDSA private key for the Calliope wallet
 *   HEDERA_ACCOUNT_ID       — e.g. 0.0.11722067
 *   HEDERA_PRIVATE_KEY      — same ECDSA key (for HCS log)
 *   OWNER_ADDRESS           — the wallet whose Bonzo loan to watch
 *   HCS_TOPIC_ID            — (optional) HCS topic for audit log
 */

import { mastra } from "./mastra/index.js";
import { POLL_INTERVAL_MS } from "./config.js";

const OWNER_ADDRESS = process.env.OWNER_ADDRESS;

if (!OWNER_ADDRESS) {
  console.error("OWNER_ADDRESS not set — set it in agents/.env");
  process.exit(1);
}

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY not set");
  process.exit(1);
}

if (!process.env.CALLIOPE_PK) {
  console.error("CALLIOPE_PK not set");
  process.exit(1);
}

let tickCount = 0;

async function tick() {
  tickCount++;
  const ts = new Date().toISOString();
  console.log(`\n[${ts}] ── Tick ${tickCount} ──────────────────────────`);

  try {
    const wf  = mastra.getWorkflow("guardianCycle");
    const run = await wf.createRun();
    const result = await run.start({ inputData: { walletAddress: OWNER_ADDRESS! } });

    if (result.status === "success") {
      const out = result.result;
      if (out.executed) {
        console.log(`  ✅ Action executed — tx: ${out.txHash}`);
      } else {
        console.log(`  — No action: ${out.skipReason}`);
      }
    } else {
      console.error(`  ❌ Workflow ${result.status}:`, result);
    }
  } catch (err) {
    console.error(`  ❌ Tick error:`, err);
  }
}

// Run immediately, then on interval
tick();
setInterval(tick, POLL_INTERVAL_MS);

console.log(`L+R watcher started — polling every ${POLL_INTERVAL_MS / 1000}s`);
console.log(`Watching: ${OWNER_ADDRESS}`);
