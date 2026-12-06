/**
 * GET /api/ens/decision/:n
 * One decision record from ENS (n.calliope.lpr.eth + n.selene.lpr.eth), with signature checks,
 * plus the matching HCS audit entry and the Hedera transaction result from the mirror node.
 */
import { loadDecision } from "@/lib/ens";

const MIRROR = "https://testnet.mirrornode.hedera.com/api/v1";

type MirrorMsg = { consensus_timestamp: string; message: string; sequence_number: number;
  chunk_info?: { number: number; total: number; initial_transaction_id?: { account_id: string; transaction_valid_start: string } } | null };
const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));

/** Reads the HCS entry, reassembling it when the SDK split it into several chunks. */
async function hcsEntry(ref: string | null | undefined) {
  if (!ref) return null;
  const [topic, seqStr] = ref.split("#");
  const seq = Number(seqStr);
  try {
    // The recorded number is the last chunk's; read a window around it and join chunks of the same submit.
    const from = Math.max(1, seq - 20);
    const j = await fetch(`${MIRROR}/topics/${topic}/messages?sequencenumber=gte:${from}&sequencenumber=lte:${seq + 20}&limit=50&order=asc`, { cache: "no-store" }).then((r) => r.json()) as { messages?: MirrorMsg[] };
    const msgs = j.messages ?? [];
    const own = msgs.find((m) => m.sequence_number === seq);
    if (!own) return null;
    const ci = own.chunk_info;
    let text = decode(own.message);
    let first = own;
    if (ci && ci.total > 1 && ci.initial_transaction_id) {
      const id = `${ci.initial_transaction_id.account_id}@${ci.initial_transaction_id.transaction_valid_start}`;
      const parts = msgs.filter((m) => m.chunk_info?.initial_transaction_id && `${m.chunk_info.initial_transaction_id.account_id}@${m.chunk_info.initial_transaction_id.transaction_valid_start}` === id)
        .sort((a, b) => (a.chunk_info!.number - b.chunk_info!.number));
      if (parts.length === ci.total) { text = parts.map((m) => decode(m.message)).join(""); first = parts[0]; }
    }
    let parsed: Record<string, unknown> | null = null;
    try { parsed = JSON.parse(text); } catch { /* raw */ }
    return { topic, seq, firstSeq: first.sequence_number, chunks: ci?.total ?? 1, ts: own.consensus_timestamp, text, parsed };
  } catch { return null; }
}

async function hederaTx(hash: string | null | undefined) {
  if (!hash) return null;
  try {
    const r = await fetch(`${MIRROR}/contracts/results/${hash}`, { cache: "no-store" }).then((x) => x.json());
    if (!r || r._status) return { hash, found: false };
    return { hash, found: true, result: r.result as string, status: r.status as string, gasUsed: r.gas_used as number, from: r.from as string, to: r.to as string, timestamp: r.timestamp as string };
  } catch { return { hash, found: false }; }
}

export async function GET(_req: Request, ctx: RouteContext<"/api/ens/decision/[n]">) {
  const { n } = await ctx.params;
  const id = Number(n);
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "bad decision number" }, { status: 400 });
  try {
    const d = await loadDecision(id);
    if (!d) return Response.json({ error: `decision ${id} not found on ENS` }, { status: 404 });
    const [hcs, tx] = await Promise.all([hcsEntry(d.calliope.hcs), hederaTx(d.calliope["hedera-tx"])]);
    return Response.json({ ...d, hcsEntry: hcs, hederaTx: tx });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
