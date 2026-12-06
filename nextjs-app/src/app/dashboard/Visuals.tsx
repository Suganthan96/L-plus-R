"use client";
/**
 * Visual explainers for the dashboard: what state the loan is in, where the guardians are in their loop,
 * how close the loan is to liquidation, and where the money sits. Everything is drawn from live data.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Box, tone } from "@/components/app/ui";

const AGENT = process.env.NEXT_PUBLIC_AGENT_URL ?? "http://localhost:8787";
const ACT_BELOW = 1.3; // the guardians start proposing a rescue below this health factor

type Approval = { id: string; chain: "hedera" | "tachi"; kind: "timer" | "required"; status: string; createdAt: number; expiresAt: number; usd: number; action: string; response?: { at: number } };

/** Approval requests from the agent server (same feed the approval page uses). Empty when the agents are offline. */
export function useApprovals(chain: "hedera" | "tachi") {
  const [list, setList] = useState<Approval[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetch(`${AGENT}/approvals`, { cache: "no-store" }).then((r) => r.json())
      .then((j: Approval[] | { approvals: Approval[] }) => { if (alive) setList((Array.isArray(j) ? j : j.approvals).filter((a) => a.chain === chain)); })
      .catch(() => { if (alive) setList(null); });
    void load();
    const id = setInterval(load, 5000);
    return () => { alive = false; clearInterval(id); };
  }, [chain]);
  return list;
}

/** Wall clock that only runs in the browser (reading Date.now() during render breaks prerendering). */
export function useNow(everyMs = 1000) {
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), everyMs); return () => clearInterval(id); }, [everyMs]);
  return now;
}

export type LoanView = {
  healthFactor: number;   // 0 = no loan
  collateralUSD: number;
  debtUSD: number;
  ltv: number;            // max borrow as a share of collateral (0.75 Hedera, 0.70 Tachi)
  threshold: number;      // liquidation threshold share (0.80 on both)
  unit: string;           // USDC or tUSD
  collateralLabel: string; // "120.5 HBAR" / "0.0005 tBTC"
};

const hfTone = (hf: number) => (hf === 0 ? tone.dim : hf < 1.1 ? tone.bad : hf < ACT_BELOW ? tone.warn : tone.ok);
const fmt = (n: number) => `$${n.toFixed(2)}`;

// ─── 1. Status card: health ring + one plain sentence ─────────────────────────────────────────────

export function LoanStory({ loan, chainLabel, pending, children }: { loan: LoanView | null; chainLabel: string; pending?: Approval | null; children?: ReactNode }) {
  const hf = loan?.healthFactor ?? 0;
  const c = hfTone(hf);
  const status = !loan ? "Loading" : hf === 0 ? "No loan" : hf < 1.1 ? "In danger" : hf < ACT_BELOW ? "Watching closely" : "Safe";
  const sentence = !loan ? "Reading the loan…"
    : pending ? `The guardians want to ${pending.action.toLowerCase()} $${pending.usd.toFixed(2)} and are waiting for you${pending.kind === "required" ? ": say “approve Calliope” and tap" : ": it runs on its own in 60 s unless you say no"}.`
    : hf === 0 ? `There is no open loan on ${chainLabel}, so there is nothing to protect yet.`
    : hf < 1.1 ? `Your loan is close to liquidation. Calliope is drafting a rescue and Selene is checking it.`
    : hf < ACT_BELOW ? `Your loan is getting tight. The guardians are watching and will propose a small repay if it slips further.`
    : `Your loan is safe. The guardians are watching ${chainLabel} every 30 seconds and stay quiet until the health factor drops below ${ACT_BELOW}.`;
  // Ring fills with the health factor on a 1.0 → 3.0 scale (full ring = very safe).
  const frac = hf === 0 ? 0 : Math.max(0.03, Math.min(1, (hf - 1) / 2));
  const R = 52, C = 2 * Math.PI * R;
  return (
    <Box style={{ padding: 0, overflow: "hidden", marginBottom: 72 }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(200px, 260px) 1fr", alignItems: "stretch" }}>
        <div style={{ display: "grid", placeItems: "center", padding: 32, background: `radial-gradient(circle at 50% 50%, ${c}22, transparent 70%)`, borderRight: `1px solid ${tone.line}` }}>
          <svg width="150" height="150" viewBox="0 0 128 128" role="img" aria-label={`Health factor ${hf ? hf.toFixed(2) : "none"}`}>
            <circle cx="64" cy="64" r={R} stroke={tone.line} strokeWidth="9" fill="none" />
            <circle cx="64" cy="64" r={R} stroke={c} strokeWidth="9" fill="none" strokeLinecap="round"
              strokeDasharray={`${C * frac} ${C}`} transform="rotate(-90 64 64)" style={{ transition: "stroke-dasharray .8s ease" }} />
            <text x="64" y="62" textAnchor="middle" fill="#fff" style={{ fontSize: 26, fontWeight: 500 }}>{hf === 0 ? "—" : hf > 99 ? "99+" : hf.toFixed(2)}</text>
            <text x="64" y="82" textAnchor="middle" fill={tone.dim} style={{ fontSize: 10, letterSpacing: "0.12em" }}>HEALTH</text>
          </svg>
        </div>
        <div style={{ padding: "32px 36px" }}>
          <span className="text-label-1" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px", borderRadius: 999, background: `${c}1f`, color: c }}>
            <span style={{ width: 7, height: 7, borderRadius: 999, background: c }} />{status}
          </span>
          <p className="t3 text-w100" style={{ fontSize: 26, lineHeight: 1.3, marginTop: 18, maxWidth: 760 }}>{sentence}</p>
          {children && <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>{children}</div>}
        </div>
      </div>
    </Box>
  );
}

// ─── 2. The guardians' loop, with the current step lit ────────────────────────────────────────────

const STEPS = [
  { key: "watch", title: "Watch", sub: "Read the loan and prices every 30 s", color: tone.dim },
  { key: "propose", title: "Calliope proposes", sub: "Smallest safe rescue", color: tone.left },
  { key: "check", title: "Selene checks", sub: "Prices, policy, can veto", color: tone.right },
  { key: "approve", title: "You approve", sub: "≤ $5: 60 s timer · more: voice + tap", color: tone.warn },
  { key: "execute", title: "Guard executes", sub: "On-chain limits enforced", color: tone.ok },
  { key: "record", title: "Recorded", sub: "ENS + audit log, signed", color: tone.ok },
] as const;
type Stage = (typeof STEPS)[number]["key"];

export function stageOf(hf: number, approvals: Approval[] | null, now: number): { stage: Stage; note: string } {
  if (!now) return { stage: "watch", note: "Reading the loan" };
  const pending = approvals?.find((a) => a.status === "pending");
  if (pending) return { stage: "approve", note: `Waiting for you: ${Math.max(0, Math.round((pending.expiresAt - now) / 1000))} s left` };
  const recent = approvals?.filter((a) => a.status !== "pending" && now - (a.response?.at ?? a.expiresAt) < 3 * 60_000)
    .sort((a, b) => (b.response?.at ?? b.expiresAt) - (a.response?.at ?? a.expiresAt))[0];
  if (recent && recent.status !== "rejected") return { stage: "record", note: `Last request ${recent.status === "expired" ? "had no reply: the $5 no-human limit was used" : recent.status === "auto" ? "ran on its timer" : "was approved by you"}` };
  if (hf > 0 && hf < ACT_BELOW) return { stage: "propose", note: "Health factor is below 1.3: a rescue is being drafted" };
  return { stage: "watch", note: approvals === null ? "Agents offline: showing the loop only" : "Nothing to do: the loan is healthy" };
}

export function GuardianLoop({ stage, note }: { stage: Stage; note: string }) {
  const at = STEPS.findIndex((s) => s.key === stage);
  return (
    <div id="loop" style={{ marginBottom: 72, scrollMarginTop: 24 }}>
      <p className="t3 text-w100" style={{ fontSize: 28, marginBottom: 6 }}>Where the guardians are</p>
      <p className="t5 text-w70" style={{ marginBottom: 22 }}>Lit step = what they are doing right now. {note}.</p>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${STEPS.length}, minmax(0,1fr))`, gap: 10 }}>
        {STEPS.map((s, i) => {
          const on = i === at, done = i < at;
          return (
            <div key={s.key} style={{
              position: "relative", padding: "18px 16px", borderRadius: 16, minHeight: 112,
              border: `1px solid ${on ? s.color : tone.line}`, background: on ? `${s.color}1a` : "#ffffff05",
              boxShadow: on ? `0 0 0 4px ${s.color}14` : "none", transition: "all .3s",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <span className="font-mono" style={{ fontSize: 11, color: on ? s.color : done ? tone.dim : tone.faint }}>{String(i + 1).padStart(2, "0")}</span>
                {on && <span style={{ width: 7, height: 7, borderRadius: 999, background: s.color, marginLeft: "auto", animation: "lprPulse 1.6s ease-in-out infinite" }} />}
              </div>
              <p className="t5" style={{ color: on ? "#fff" : done ? tone.dim : tone.faint, fontWeight: 500 }}>{s.title}</p>
              <p className="text-label-3" style={{ color: on ? tone.dim : tone.faint, marginTop: 6, lineHeight: 1.4 }}>{s.sub}</p>
            </div>
          );
        })}
      </div>
      <style>{"@keyframes lprPulse{0%,100%{opacity:1}50%{opacity:.25}}"}</style>
    </div>
  );
}

// ─── 3. Health bar: zones + where the loan is ─────────────────────────────────────────────────────

export function HealthBar({ hf }: { hf: number }) {
  // Scale 0.8 → 3.0; values above clamp to the right edge.
  const MIN = 0.8, MAX = 3;
  const pos = (v: number) => `${((Math.min(MAX, Math.max(MIN, v)) - MIN) / (MAX - MIN)) * 100}%`;
  const zones = [
    { from: MIN, to: 1.0, color: tone.bad, label: "Liquidation" },
    { from: 1.0, to: 1.1, color: "#ff8a8099", label: "Danger" },
    { from: 1.1, to: ACT_BELOW, color: tone.warn, label: "Agents act" },
    { from: ACT_BELOW, to: MAX, color: tone.ok, label: "Safe" },
  ];
  return (
    <Box style={{ padding: "26px 28px 30px" }}>
      <p className="text-label-3 text-w70" style={{ marginBottom: 6 }}>How close to liquidation</p>
      <p className="t5 text-w100" style={{ marginBottom: 28 }}>
        {hf === 0 ? "No loan open." : hf < 1 ? "Below 1.0: the loan can be liquidated." : `Health factor ${hf > 99 ? "99+" : hf.toFixed(2)}: liquidation happens at 1.0, the guardians step in below ${ACT_BELOW}.`}
      </p>
      <div style={{ position: "relative", height: 14 }}>
        <div style={{ display: "flex", height: 14, borderRadius: 999, overflow: "hidden" }}>
          {zones.map((z) => <div key={z.label} style={{ width: `${((z.to - z.from) / (MAX - MIN)) * 100}%`, background: z.color, opacity: 0.55 }} />)}
        </div>
        {hf > 0 && (
          <div style={{ position: "absolute", left: pos(hf), top: -8, transform: "translateX(-50%)", transition: "left .8s ease" }}>
            <div style={{ width: 4, height: 30, borderRadius: 4, background: "#fff", boxShadow: "0 0 12px #fff8" }} />
            <span className="text-label-1 font-mono" style={{ position: "absolute", top: -24, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap", background: "#fff", color: "#000", padding: "2px 8px", borderRadius: 6 }}>
              {hf > MAX ? `${hf > 99 ? "99+" : hf.toFixed(2)} →` : hf.toFixed(2)}
            </span>
          </div>
        )}
      </div>
      <div style={{ position: "relative", height: 18, marginTop: 10 }}>
        {[1, 1.1, ACT_BELOW, 2, 3].map((v) => (
          <span key={v} className="text-label-3 font-mono" style={{ position: "absolute", left: pos(v), transform: v === 3 ? "translateX(-100%)" : "translateX(-50%)", color: tone.faint }}>{v === 3 ? "3+" : v}</span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 14 }}>
        {zones.map((z) => (
          <span key={z.label} className="text-label-3" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: tone.dim }}>
            <span style={{ width: 9, height: 9, borderRadius: 3, background: z.color }} />{z.label} <span className="font-mono" style={{ color: tone.faint }}>{z.from === MIN ? `< ${z.to}` : z.to === MAX ? `≥ ${z.from}` : `${z.from}–${z.to}`}</span>
          </span>
        ))}
      </div>
    </Box>
  );
}

// ─── 4. Where the money is: collateral, debt, borrow limit, liquidation point ─────────────────────

export function MoneyBar({ loan }: { loan: LoanView }) {
  const { collateralUSD: col, debtUSD: debt, ltv, threshold, unit } = loan;
  const pct = (v: number) => `${col > 0 ? Math.min(100, (v / col) * 100) : 0}%`;
  const debtShare = col > 0 ? (debt / col) * 100 : 0;
  return (
    <Box style={{ padding: "26px 28px 30px" }}>
      <p className="text-label-3 text-w70" style={{ marginBottom: 6 }}>Where the money is</p>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
        <span className="t5"><span style={{ color: tone.warn }}>■</span> Debt <span className="text-w100">{fmt(debt)} {unit}</span></span>
        <span className="t5"><span style={{ color: tone.left }}>■</span> Collateral <span className="text-w100">{fmt(col)}</span> <span className="text-w70">({loan.collateralLabel})</span></span>
      </div>
      <div style={{ position: "relative", height: 26, borderRadius: 999, background: `${tone.left}33`, overflow: "visible" }}>
        <div style={{ position: "absolute", inset: 0, width: pct(debt), background: tone.warn, borderRadius: 999, transition: "width .8s ease" }} />
        <div style={{ position: "absolute", left: `${ltv * 100}%`, top: -6, bottom: -6, width: 2, background: "#fff" }} />
        <div style={{ position: "absolute", left: `${threshold * 100}%`, top: -6, bottom: -6, width: 2, background: tone.bad }} />
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 16 }}>
        <span className="text-label-3" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: tone.dim }}><span style={{ width: 2, height: 12, background: "#fff" }} />Borrow limit {Math.round(ltv * 100)}%</span>
        <span className="text-label-3" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: tone.dim }}><span style={{ width: 2, height: 12, background: tone.bad }} />Liquidation {Math.round(threshold * 100)}%</span>
      </div>
      <p className="t5 text-w70" style={{ marginTop: 16 }}>
        Debt is {debtShare.toFixed(1)}% of the collateral. Past {Math.round(threshold * 100)}% the loan can be liquidated; the guardians repay before it gets there.
      </p>
    </Box>
  );
}

// ─── 5. The limits ladder: what the agents may do, and when they need you ─────────────────────────

export function LimitsLadder({ withoutHuman, perAction, dailyCap, spentToday, guardFunds, unit }: {
  withoutHuman: number; perAction: number; dailyCap: number; spentToday?: number | null; guardFunds?: number | null; unit: string;
}) {
  const rungs = [
    { range: `up to $${withoutHuman}`, title: "Agents act alone", sub: "After a 60 s window you can cancel", c: tone.ok, w: (withoutHuman / perAction) * 100 },
    { range: `$${withoutHuman} – $${perAction}`, title: "Needs you", sub: "“Approve Calliope” + tap; signed by your device", c: tone.warn, w: 100 },
    { range: `over $${perAction}`, title: "Blocked", sub: "The guard contract rejects it on-chain", c: tone.bad, w: 100 },
  ];
  return (
    <Box style={{ padding: "26px 28px 28px" }}>
      <p className="text-label-3 text-w70" style={{ marginBottom: 18 }}>What the agents may do with one action</p>
      <div style={{ display: "grid", gap: 12 }}>
        {rungs.map((r) => (
          <div key={r.title} style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 16, alignItems: "center" }}>
            <span className="font-mono t5" style={{ color: r.c }}>{r.range}</span>
            <div style={{ borderLeft: `3px solid ${r.c}`, background: `${r.c}12`, borderRadius: "0 10px 10px 0", padding: "10px 14px" }}>
              <p className="t5 text-w100">{r.title}</p>
              <p className="text-label-3 text-w70" style={{ marginTop: 3 }}>{r.sub}</p>
            </div>
          </div>
        ))}
      </div>
      {(spentToday !== undefined && spentToday !== null) && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="text-label-3 text-w70">Used today</span>
            <span className="text-label-3 font-mono text-w100">${spentToday.toFixed(2)} / ${dailyCap}</span>
          </div>
          <div style={{ height: 8, borderRadius: 999, background: tone.line, marginTop: 8, overflow: "hidden" }}>
            <div style={{ width: `${Math.min(100, (spentToday / dailyCap) * 100)}%`, height: "100%", background: tone.left }} />
          </div>
        </div>
      )}
      {(guardFunds !== undefined && guardFunds !== null) && (
        <p className="text-label-3 text-w70" style={{ marginTop: 16 }}>Rescue funds in the guard: <span className="text-w100 font-mono">${guardFunds.toFixed(2)} {unit}</span>{guardFunds < withoutHuman ? " · low: a rescue may not be possible" : ""}</p>
      )}
    </Box>
  );
}
