"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Section, Grid, Cell, Box, Stat, Pill, ExtLink, Tag, tone, short } from "@/components/app/ui";
import { LoanStory, GuardianLoop, HealthBar, MoneyBar, LimitsLadder, stageOf, useApprovals, useNow, type LoanView } from "./Visuals";

type TachiState = {
  ts: string;
  explorer: string;
  contracts: Record<string, string>;
  loan: { collateralBtc: number | null; collateralUSD: number | null; debtUSD: number | null; availableUSD: number | null; healthFactor: number; status: string };
  feed: { btcUsd: number | null; ageS: number | null; source: string | null };
  guard: {
    policy: { perActionCap: number; withoutHumanLimit: number; dailyCap: number; version: number } | null;
    tusdBalance: number | null; spentTodayUSD: number | null; decisionCount: number;
    decisions: { id: number; decisionHash: string | null }[];
  };
  satsAvailable: number | null;
  errors: string[];
};

const BTC = "#f7931a";
const HF_COLOR: Record<string, string> = { danger: tone.bad, warning: tone.warn, safe: tone.ok, "no-position": tone.dim, "price-stale": tone.bad };

/** agents: the shared agents section, placed after the status card and loop (same order as the Hedera view). */
export default function TachiView({ agents }: { agents?: ReactNode }) {
  const [s, setS] = useState<TachiState | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const now = useNow();
  const approvals = useApprovals("tachi");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch("/api/tachi", { cache: "no-store" });
        const j = await r.json();
        if (alive) { setS(j); setErr(null); }
      } catch (e) { if (alive) setErr(String(e)); }
    };
    void load();
    const id = setInterval(load, 30_000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  if (!s) {
    return (
      <>{agents}<Section index={2} eyebrow="Tachi · Bitcoin signet" title="Bitcoin loan">
        <p className="t5" style={{ color: err ? tone.bad : tone.dim }}>{err ? `Tachi unavailable: ${err}` : "Reading Tachi signet…"}</p>
      </Section></>
    );
  }

  const l = s.loan, f = s.feed, g = s.guard;
  const ex = (addr: string) => `${s.explorer}/address/${addr}`;

  const loan: LoanView = {
    healthFactor: (l.debtUSD ?? 0) > 0 ? l.healthFactor : 0, collateralUSD: l.collateralUSD ?? 0, debtUSD: l.debtUSD ?? 0,
    ltv: 0.7, threshold: 0.8, unit: "tUSD", collateralLabel: `${l.collateralBtc ?? 0} tBTC`,
  };
  const { stage, note } = stageOf(loan.healthFactor, approvals, now);

  return (
    <>
      <LoanStory loan={loan} chainLabel="Bitcoin (Tachi)" pending={approvals?.find((a) => a.status === "pending")}>
        <Pill variant="outline" href={ex(s.contracts.vault)} external>BtcLoanVault {short(s.contracts.vault, 6)}</Pill>
        <Pill variant="outline" href={ex(s.contracts.guard)} external>TachiGuard {short(s.contracts.guard, 6)}</Pill>
        <Pill variant="outline" href="/approve">Approvals →</Pill>
      </LoanStory>
      <GuardianLoop stage={stage} note={note} />
      {agents}

      <Section index={2} eyebrow="Tachi · Bitcoin signet" title="Bitcoin loan"
        meta={<>A real BTC-backed loan in the L+R <ExtLink href={ex(s.contracts.vault)} mono>BtcLoanVault {short(s.contracts.vault, 6)}</ExtLink> on Tachi, enforced on Bitcoin with no bridge. Contracts can&apos;t hold native BTC yet, so collateral is the tBTC token.</>}>
        <Grid cols={4}>
          <Stat label="Health factor" value={l.healthFactor ? l.healthFactor.toFixed(3) : "—"} color={HF_COLOR[l.status]} sub={l.status.replace("-", " ")} />
          <Stat label="Collateral" value={l.collateralUSD !== null ? `$${l.collateralUSD.toFixed(2)}` : "—"} sub={l.collateralBtc !== null ? `${l.collateralBtc} tBTC` : ""} />
          <Stat label="Debt" value={l.debtUSD !== null ? `$${l.debtUSD.toFixed(2)}` : "—"} sub="tUSD" />
          <Stat label="BTC / USD" value={f.btcUsd !== null ? `$${f.btcUsd.toLocaleString()}` : "—"} color={BTC}
            sub={f.ageS !== null ? `${f.source ?? ""} · ${Math.round(f.ageS / 60)} min ago` : ""} />
        </Grid>
        {loan.debtUSD > 0 && (
          <Grid cols={2} style={{ marginTop: 20 }}>
            <HealthBar hf={l.healthFactor} />
            <MoneyBar loan={loan} />
          </Grid>
        )}
      </Section>

      {g.policy && (
        <Section index={3} eyebrow="Guardrails on Bitcoin" title={`TachiGuard v${g.policy.version}`}
          meta={<>The only path the agents have to the Bitcoin loan. Same limits as Hedera, from the same ENS policy. <ExtLink href={ex(s.contracts.guard)} mono>{short(s.contracts.guard, 6)}</ExtLink></>}>
          <Grid cols={4}>
            <Stat label="Per-action cap" value={`$${g.policy.perActionCap}`} />
            <Stat label="Without you, up to" value={`$${g.policy.withoutHumanLimit}`} sub="Above: device signature (EIP-712, chain TCHI)" />
            <Stat label="Daily cap" value={`$${g.policy.dailyCap}`} sub={g.spentTodayUSD !== null ? `$${g.spentTodayUSD.toFixed(2)} used today` : ""} />
            <Stat label="Rescue funds" value={g.tusdBalance !== null ? `$${g.tusdBalance.toFixed(2)}` : "—"} sub="tUSD held by the guard" />
          </Grid>
          <div style={{ marginTop: 20 }}>
            <LimitsLadder withoutHuman={g.policy.withoutHumanLimit} perAction={g.policy.perActionCap} dailyCap={g.policy.dailyCap}
              spentToday={g.spentTodayUSD} guardFunds={g.tusdBalance} unit="tUSD" />
          </div>
        </Section>
      )}

      <Section index={5} eyebrow="Verifiable evidence" title="Decisions on Bitcoin"
        meta="Every action TachiGuard executes stores its decision hash on-chain; the same hash is in the Tachi audit log and the ENS decision record."
        aside={<Pill variant="outline" href={ex(s.contracts.guard)} external>View on Tachi explorer</Pill>}>
        {g.decisions.length === 0 ? (
          <p className="t5 text-w70">No decisions executed on Tachi yet.</p>
        ) : (
          <Box style={{ padding: "6px 28px" }}>
            {g.decisions.map((d, i) => (
              <div key={d.id} className={i ? "border-t border-w10" : undefined} style={{ display: "grid", gridTemplateColumns: "72px 1fr", gap: 16, padding: "14px 0" }}>
                <span className="text-label-1 text-w70 font-mono">#{d.id}</span>
                <span className="t5 font-mono text-w100" style={{ wordBreak: "break-all" }}>{d.decisionHash ?? "—"}</span>
              </div>
            ))}
          </Box>
        )}
        <Grid cols={3} style={{ marginTop: 20 }}>
          <Cell label="Your Tachi account">
            <ExtLink href={ex(s.contracts.account)} mono>{short(s.contracts.account, 8)}</ExtLink>
            <p className="t5 text-w70" style={{ marginTop: 10 }}>{s.satsAvailable !== null ? `${s.satsAvailable.toLocaleString()} sats for gas` : ""}</p>
          </Cell>
          <Cell label="Price feed">
            <ExtLink href={ex(s.contracts.feed)} mono>{short(s.contracts.feed, 8)}</ExtLink>
            <p className="t5 text-w70" style={{ marginTop: 10 }}>Median of public BTC/USD sources, refused when older than an hour.</p>
          </Cell>
          <Cell label="Status">
            <Tag ok={s.errors.length === 0}>{s.errors.length === 0 ? "all reads live" : `${s.errors.length} read error(s)`}</Tag>
          </Cell>
        </Grid>
      </Section>
    </>
  );
}
