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

import "dotenv/config";
import { mastra } from "./mastra/index.js";
import { POLL_INTERVAL_MS } from "./config.js";
import { writeHeartbeat } from "./tools/ensRecords.js";
import { fetchHealthFactor } from "./tools/lending.js";
import { fetchPrices } from "./tools/prices.js";
import { logToHCS } from "./tools/hcs.js";
import { RuntimeContext } from "@mastra/core/di";
import { startAgentServer, onRunCycle } from "./server.js";

const HEARTBEAT_MS = 10 * 60_000;

const OWNER_ADDRESS = process.env.OWNER_ADDRESS;

if (!OWNER_ADDRESS) {
  console.error("OWNER_ADDRESS not set — set it in agents/.env");
  process.exit(1);
}

if (!process.env.GROQ_API_KEY) {
  console.error("GROQ_API_KEY not set");
  process.exit(1);
}

if (!process.env.CALLIOPE_PK) {
  console.error("CALLIOPE_PK not set");
  process.exit(1);
}

let tickCount = 0;
let running = false;

async function tick() {
  if (running) return; // a cycle may wait minutes for the user's approval
  running = true;
  tickCount++;
  const ts = new Date().toISOString();
  console.log(`\n[${ts}] ── Tick ${tickCount} ──────────────────────────`);

  try {
    const wf  = mastra.getWorkflow("guardianCycle");
    const run = await wf.createRunAsync();
    const result = await run.start({ inputData: { walletAddress: OWNER_ADDRESS! } });

    if (result.status === "success") {
      const out = result.result as { executed: boolean; txHash?: string; skipReason?: string };
      if (out?.executed) {
        console.log(`  ✅ Action executed — tx: ${out.txHash}`);
      } else if (out?.skipReason) {
        const short = out.skipReason.slice(0, 120);
        console.log(`  — ${short.startsWith("Vetoed") ? "🛡️  VETO" : "⏭️  Skip"}: ${short}`);
      } else {
        console.log(`  ⚠️  Execute returned no result (on-chain revert — no real position)`);
      }
    } else {
      console.error(`  ❌ Workflow ${result.status}:`, result);
    }
  } catch (err) {
    console.error(`  ❌ Tick error:`, err);
  } finally {
    running = false;
  }
}

async function heartbeat() {
  const runtimeContext = new RuntimeContext();
  try {
    const [pos, prices] = await Promise.all([
      fetchHealthFactor.execute!({ context: { walletAddress: OWNER_ADDRESS! }, runtimeContext }),
      fetchPrices.execute!({ context: {}, runtimeContext }),
    ]);
    const fields = {
      "health-factor": pos.healthFactor.toFixed(4),
      "hbar-usd": prices.hbarUsd.toFixed(4),
      "agents": "calliope,selene:online",
    };
    const hcs = await logToHCS.execute!({
      context: { level: "INFO", event: "HEARTBEAT", details: JSON.stringify(fields) },
      runtimeContext,
    }).catch(() => ({ sequenceNumber: undefined }));
    const tx = await writeHeartbeat({ ...fields, ...(hcs.sequenceNumber ? { hcs: `${process.env.HCS_TOPIC_ID}#${hcs.sequenceNumber}` } : {}) });
    console.log(`  💓 heartbeat → status.lpr.eth (tx ${tx})`);
  } catch (err) {
    console.error("  heartbeat failed:", err instanceof Error ? err.message : err);
  }
}

startAgentServer();
onRunCycle(() => { void tick(); });

// Run immediately, then on interval
tick();
setInterval(tick, POLL_INTERVAL_MS);
heartbeat();
setInterval(heartbeat, HEARTBEAT_MS);

console.log(`L+R watcher started — polling every ${POLL_INTERVAL_MS / 1000}s`);
console.log(`Watching: ${OWNER_ADDRESS}`);
