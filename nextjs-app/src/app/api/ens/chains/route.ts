/**
 * GET /api/ens/chains
 * [{ n, chain }] for every decision record, so pages can follow the Hedera / Tachi switch.
 */
import { loadDecisionChains } from "@/lib/ens";

let cache: { at: number; body: unknown } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.at < 20_000) return Response.json(cache.body);
  try {
    const body = await loadDecisionChains();
    cache = { at: Date.now(), body };
    return Response.json(body);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
