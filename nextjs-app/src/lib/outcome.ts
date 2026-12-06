import { tone } from "@/components/app/ui";

/** Plain-language outcome of a decision record (an unanswered request is "expired", not "rejected"). */
export function outcomeOf(result?: string | null, approval?: string | null) {
  if (result === "rejected" && approval === "expired") return { label: "expired · no reply", color: tone.warn };
  if (result === "rejected" && approval?.startsWith("user-rejected")) return { label: "rejected by you", color: tone.bad };
  if (result === "executed") return { label: "executed", color: tone.ok };
  if (result === "vetoed") return { label: "vetoed by Selene", color: tone.right };
  return { label: result ?? "—", color: tone.warn };
}


