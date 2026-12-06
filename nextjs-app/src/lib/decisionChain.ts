const TACHI_TUSD = "0x9fbc75061de88769a10e20e66520089c1dfe2260";
/** Network of a decision record; older records have no "chain" key, so fall back to their Tachi fields. */
export function decisionChain(r: { chain?: string | null; "tachi-tx"?: string | null; "tachi-audit"?: string | null; "decision.asset"?: string | null } | null | undefined): "hedera" | "tachi" {
  if (!r) return "hedera";
  if (r.chain === "tachi" || r.chain === "hedera") return r.chain;
  return r["tachi-tx"] || r["tachi-audit"] || (r["decision.asset"] ?? "").toLowerCase() === TACHI_TUSD ? "tachi" : "hedera";
}
