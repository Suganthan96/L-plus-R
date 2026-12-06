"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import EnsPanel from "./EnsPanel";
import TachiView from "./TachiView";
import { LoanStory, GuardianLoop, HealthBar, MoneyBar, LimitsLadder, stageOf, useApprovals, useNow, type LoanView } from "./Visuals";
import { useChain } from "@/lib/chain";
import { AppShell, PageIntro, Section, Grid, Cell, Box, Stat, Pill, Tag, ExtLink, CardTitle, tone, short } from "@/components/app/ui";

type HcsMessage = {
  seq: number;
  ts: string;
  text: string;
  parsed: Record<string, unknown> | null;
};

type AgentMeta = {
  name?: string;
  type?: string;
  description?: string;
  version?: string;
  services?: Array<{ name: string; endpoint: string }>;
  trust?: Record<string, string>;
};

type AgentIdentity = {
  agentId: number;
  uri: string;
  meta: AgentMeta | null;
  registration?: { txHash: string; timestamp: string; owner: string } | null;
};

type GuardianState = {
  ts: string;
  position: {
    healthFactor: number;
    collateralUSD: number;
    debtUSD: number;
    availableBorrows: number;
    hfSource: string;
    hfStatus: "no-position" | "safe" | "warning" | "danger";
    collateralHbar?: number;
    vault?: string;
  };
  guardian: {
    address: string;
    proposalCount: number;
    policy: {
      perActionCap: number;
      withoutHumanLimit: number;
      largeLimit: number;
      dailyCap: number;
      policyVersion: number;
    } | null;
  };
  hcs: { topicId: string; messages: HcsMessage[] };
  agents?: { registry: string; hederaId: string; standard: string; agents: AgentIdentity[]; error?: string };
  hedera: { rpc: string; chain: number; owner: string };
  errors: string[];
};

const AGENTS = [
  { name: "Calliope", ear: "Left ear", role: "Strategist: proposes the smallest safe rescue", color: tone.left, model: "groq/gpt-oss-120b", agentId: 1, ens: "calliope.lpr.eth" },
  { name: "Selene", ear: "Right ear", role: "Guardian: verifies prices and can veto anything", color: tone.right, model: "groq/gpt-oss-120b", agentId: 2, ens: "selene.lpr.eth" },
];

const HF_COLOR = { danger: tone.bad, warning: tone.warn, safe: tone.ok, "no-position": tone.dim } as const;

function HcsLog({ messages }: { messages: HcsMessage[] }) {
  if (messages.length === 0) return <p className="t5 text-w70">No messages yet.</p>;
  return (
    <Box style={{ padding: "6px 28px" }}>
      {messages.map((m, i) => {
        const secs = Number(m.ts.split(".")[0]);
        const ts = Number.isFinite(secs) && secs > 1e9 ? new Date(secs * 1000).toLocaleString() : m.ts.split(".")[0].replace("T", " ");
        const event = (m.parsed?.event as string | undefined) ?? null;
        const level = m.parsed?.level as string | undefined;
        const action = m.parsed?.action as string | undefined;
        const color = level === "ACTION" ? tone.ok : level === "VETO" || level === "ERROR" ? tone.bad : level === "WARN" ? tone.warn : tone.dim;
        return (
          <div key={m.seq} className={i ? "border-t border-w10" : undefined} style={{ display: "grid", gridTemplateColumns: "72px 1fr auto", gap: 16, padding: "14px 0", alignItems: "baseline" }}>
            <span className="text-label-1 text-w70 font-mono">#{m.seq}</span>
            {event ? (
              <span className="t5" style={{ minWidth: 0 }}>
                <span style={{ color }}>{event}</span>
                {action && <span className="text-w70"> · {action}</span>}
              </span>
            ) : (
              <span className="t5 text-w70 font-mono" style={{ wordBreak: "break-all", minWidth: 0 }}>
                {m.text.slice(0, 110)}{m.text.length > 110 ? "…" : ""}
              </span>
            )}
            <span className="text-label-3 text-w70" style={{ whiteSpace: "nowrap" }}>{ts}</span>
          </div>
        );
      })}
    </Box>
  );
}

export default function Dashboard() {
  const [state, setState] = useState<GuardianState | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState(30);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/guardian", { cache: "no-store" });
      const j = await r.json() as GuardianState;
      setState(j);
      setLastFetch(new Date());
      setCountdown(30);
    } catch {
      /* keep stale data */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    intervalRef.current = setInterval(() => { void refresh(); }, 30_000);
    countRef.current = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (countRef.current) clearInterval(countRef.current);
    };
  }, [refresh]);

  const chain = useChain();
  const now = useNow();
  const hederaApprovals = useApprovals("hedera");
  const p = state?.position;
  const g = state?.guardian;
  const hf = p?.healthFactor ?? 0;
  const hfText = !p || hf === 0 ? "—" : hf > 900 ? "∞" : hf.toFixed(3);
  const hfColor = HF_COLOR[p?.hfStatus ?? "no-position"];

  const agentsSection = (
    <Section id="agents" index={1} eyebrow="Agents" title="The agents" meta={state?.agents ? `ERC-8004 registry ${short(state.agents.registry, 6)} · Hedera ${state.agents.hederaId} · ${state.agents.agents.length} registered` : "ERC-8004 identity registry on Hedera"}>
        <Grid cols={2}>
          {AGENTS.map((a) => {
            const identity = state?.agents?.agents?.find((x) => x.agentId === a.agentId);
            const registered = !!identity;
            const reg = identity?.registration;
            return (
              <Cell key={a.name} accent={a.color}>
                <p className="text-label-1" style={{ color: a.color, marginBottom: 22, textTransform: "uppercase", letterSpacing: "0.12em", fontSize: 11 }}>{a.ear}</p>
                <CardTitle>{a.name}</CardTitle>
                <p className="t4 text-w70" style={{ marginTop: 22, lineHeight: 1.4 }}>{a.role}</p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 26, alignItems: "center" }}>
                  <Tag ok={registered}>ERC-8004 #{a.agentId}</Tag>
                  <ExtLink href={`https://sepolia.app.ens.domains/${a.ens}`} mono>{a.ens}</ExtLink>
                  <span className="text-label-3 text-w70">{a.model}</span>
                </div>
                {reg && (
                  <div className="border-t border-w10" style={{ marginTop: 22, paddingTop: 18 }}>
                    <p className="text-label-3 text-w70" style={{ marginBottom: 6 }}>ERC-8004 registration on Hedera</p>
                    <ExtLink href={`https://hashscan.io/testnet/transaction/${reg.txHash}`} mono>{short(reg.txHash, 10)}</ExtLink>
                    <p className="t5 text-w70" style={{ marginTop: 6 }}>
                      {new Date(Number(reg.timestamp.split(".")[0]) * 1000).toLocaleString()} · owner {short(reg.owner, 6)}
                    </p>
                  </div>
                )}
              </Cell>
            );
          })}
        </Grid>
      </Section>
  );

  return (
    <AppShell>
      <PageIntro
        eyebrow={chain === "tachi" ? "Guardian live · Tachi · Bitcoin signet" : "Guardian live · Hedera testnet · chain 296"}
        live={!!state}
        title={<>Two guardians,<br />one loan.</>}
        aside={
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span className="text-label-1 text-w70">
              {lastFetch ? `Updated ${lastFetch.toLocaleTimeString()}` : "Loading…"}{!loading && ` · ${countdown}s`}
            </span>
            <Pill variant="outline" onClick={() => { void refresh(); }} disabled={loading}>{loading ? "Refreshing…" : "Refresh"}</Pill>
            <Pill href="/approve">Open approvals</Pill>
          </div>
        }
      >
        Calliope proposes, Selene checks, you approve.{" "}
        {chain === "tachi"
          ? <>TachiGuard <ExtLink href="https://signet.tachibtcscan.com/address/0x3257f6a5f67788abf689902c764893ad3222325b" mono>0x3257…2325b</ExtLink> enforces the limits on Bitcoin.</>
          : <>GuardianGuard {g?.address && <ExtLink href={`https://hashscan.io/testnet/address/${g.address}`} mono>{short(g.address, 6)}</ExtLink>} enforces the limits on Hedera.</>}
      </PageIntro>

      {chain === "hedera" && (() => {
        const loan: LoanView | null = p ? {
          healthFactor: p.debtUSD > 0 ? p.healthFactor : 0, collateralUSD: p.collateralUSD, debtUSD: p.debtUSD,
          ltv: 0.75, threshold: 0.8, unit: "USDC", collateralLabel: `${(p.collateralHbar ?? 0).toFixed(2)} HBAR`,
        } : null;
        const { stage, note } = stageOf(loan?.healthFactor ?? 0, hederaApprovals, now);
        return (<>
          <LoanStory loan={loan} chainLabel="Hedera" pending={hederaApprovals?.find((a) => a.status === "pending")}>
            {p?.vault && <Pill variant="outline" href={`https://hashscan.io/testnet/contract/${p.vault}`} external>Vault {short(p.vault, 6)}</Pill>}
            {g?.address && <Pill variant="outline" href={`https://hashscan.io/testnet/contract/${g.address}`} external>GuardianGuard {short(g.address, 6)}</Pill>}
            <Pill variant="outline" href="/approve">Approvals →</Pill>
          </LoanStory>
          <GuardianLoop stage={stage} note={note} />
        </>);
      })()}


      {chain === "tachi" ? <TachiView agents={agentsSection} /> : (<>
      {agentsSection}
      <Section id="position" index={2} eyebrow="Lending vault · Hedera" title="Position" meta={<>Your real loan, read live from the L+R lending vault{p?.vault && <> <ExtLink href={`https://hashscan.io/testnet/contract/${p.vault}`} mono>{short(p.vault, 6)}</ExtLink></>}. HBAR is priced by Hedera&apos;s network exchange rate (0x168). Bonzo Lend testnet can&apos;t price assets right now, so no loan can be opened there.</>}>
        <Grid cols={4}>
          <Stat label="Health factor" value={hfText} color={hfColor} sub={p?.hfStatus === "no-position" ? "No position" : p?.hfStatus} />
          <Stat label="Collateral" value={p ? `$${p.collateralUSD.toFixed(2)}` : "—"} sub={p?.collateralHbar !== undefined ? `${(p.collateralHbar ?? 0).toFixed(2)} HBAR` : "HBAR"} />
          <Stat label="Debt" value={p ? `$${p.debtUSD.toFixed(2)}` : "—"} sub="USDC" />
          <Stat label="Available to borrow" value={p ? `$${p.availableBorrows.toFixed(2)}` : "—"} />
        </Grid>
        {p && p.debtUSD > 0 && (
          <Grid cols={2} style={{ marginTop: 20 }}>
            <HealthBar hf={p.healthFactor} />
            <MoneyBar loan={{ healthFactor: p.healthFactor, collateralUSD: p.collateralUSD, debtUSD: p.debtUSD, ltv: 0.75, threshold: 0.8, unit: "USDC", collateralLabel: `${(p.collateralHbar ?? 0).toFixed(2)} HBAR` }} />
          </Grid>
        )}
      </Section>

      {g?.policy && (
        <Section id="policy" index={3} eyebrow="Guardrails" title={`Policy v${g.policy.policyVersion}`} meta="Enforced by GuardianGuard on Hedera; mirrored in ENS as guardian.policy.">
          <Grid cols={4}>
            <Stat label="Per-action cap" value={`$${g.policy.perActionCap}`} />
            <Stat label="Without you, up to" value={`$${g.policy.withoutHumanLimit}`} sub="Runs after a 60 s window" />
            <Stat label="Daily cap" value={`$${g.policy.dailyCap}`} />
            <Stat label="Proposals" value={String(g.proposalCount ?? 0)} />
          </Grid>
          <div style={{ marginTop: 20 }}>
            <LimitsLadder withoutHuman={g.policy.withoutHumanLimit} perAction={g.policy.perActionCap} dailyCap={g.policy.dailyCap} unit="USDC" />
          </div>
        </Section>
      )}

      </>)}

      <EnsPanel />

      {chain === "hedera" && (
      <Section id="audit"
        index={5}
        eyebrow="Hedera Consensus Service"
        title="Audit log"
        meta={<>Hedera Consensus Service · topic <span className="font-mono">{state?.hcs.topicId ?? "…"}</span></>}
        aside={state?.hcs.topicId && <Pill variant="outline" href={`https://hashscan.io/testnet/topic/${state.hcs.topicId}`} external>View on HashScan</Pill>}
      >
        {state ? <HcsLog messages={state.hcs.messages} /> : <p className="t5 text-w70">Loading…</p>}
        {state?.errors && state.errors.length > 0 && (
          <p className="text-label-3" style={{ color: tone.bad, marginTop: 16 }}>{state.errors.length} data source error(s)</p>
        )}
      </Section>
      )}
    </AppShell>
  );
}
