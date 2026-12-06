/**
 * One-off: Tachi decisions made before TachiAuditLog existed were audited on the Hedera HCS topic.
 * Copies each of those entries onto TachiAuditLog (original timestamp kept, source noted), then points the
 * decision's ENS records at the Tachi entry ("tachi-audit") instead of HCS, and tags them chain=tachi.
 * The HCS messages themselves are immutable and stay where they are.
 *   npx tsx src/scripts/move_tachi_audit.ts 11 12 13 14 15 34 35 36
 * Reads the reassembled HCS entry from the local dashboard API (http://localhost:3001).
 */
import "dotenv/config";
import { logToTachi } from "../tachi/loan.js";
import { writeRecords, ROOT_NAME, type RecordBatch } from "../tools/ensRecords.js";

const WEB = process.env.WEB_URL ?? "http://localhost:3001";
const ids = process.argv.slice(2).map(Number).filter((n) => Number.isInteger(n) && n > 0);
if (!ids.length) throw new Error("usage: move_tachi_audit.ts <decision numbers>");

const batches: RecordBatch[] = [];
for (const n of ids) {
  const d = await fetch(`${WEB}/api/ens/decision/${n}`).then((r) => r.json());
  const c = d.calliope;
  if (c["tachi-audit"]) { console.log(`#${n}: already on Tachi (${c["tachi-audit"]})`); continue; }
  const e = d.hcsEntry?.parsed as Record<string, unknown> | undefined;
  if (!e || !c.hcs) { console.log(`#${n}: no readable HCS entry, skipped`); continue; }
  const { level, event, ...rest } = e as { level: string; event: string } & Record<string, unknown>;
  const t = await logToTachi(level, event, { ...rest, chain: "tachi", copiedFromHcs: c.hcs, copiedAt: new Date().toISOString() });
  if (!t) throw new Error(`#${n}: Tachi audit write failed`);
  console.log(`#${n}: ${event} → ${t.link}`);
  for (const agent of ["calliope", "selene"]) {
    batches.push({ name: `${n}.${agent}.${ROOT_NAME}`, text: { "tachi-audit": t.hash, hcs: "", chain: "tachi" } });
  }
}
if (batches.length) console.log(`ENS records updated for ${batches.length / 2} decisions: tx ${await writeRecords(batches)}`);
