/**
 * GET /api/ens
 * Live ENSv2 state for lpr.eth on Sepolia: policy, status, agent identities
 * (ENSIP-25/26/27/28/31) and the latest decision records with signature checks.
 * Everything is resolved on request; nothing here is hard-coded record data.
 */
import { loadEnsState } from "@/lib/ens";

let cache: { at: number; body: unknown } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.at < 15_000) return Response.json(cache.body);
  try {
    const body = await loadEnsState();
    cache = { at: Date.now(), body };
    return Response.json(body);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
