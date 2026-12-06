"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { DecisionDetail } from "@/lib/ens";
import { AppShell, PageIntro, Section, Grid, Cell, Stat, Pill, Tag, ExtLink, tone } from "@/components/app/ui";
import { outcomeOf } from "@/lib/outcome";
import { decisionChain } from "@/lib/decisionChain";
import { useChain } from "@/lib/chain";

type Detail = DecisionDetail & {
  tachiAudit: { hash: string; found: boolean; id?: number; height?: number; ts?: string; contract?: string; link: string; text?: string; parsed?: Record<string, unknown> | null } | null;
  hcsEntry: { topic: string; seq: number; firstSeq: number; chunks: number; ts: string; text: string; parsed: Record<string, unknown> | null } | null;
  hederaTx: { hash: string; found: boolean; result?: string; status?: string; gasUsed?: number; from?: string; to?: string; timestamp?: string } | null;
};

const ENS_APP = "https://sepolia.app.ens.domains";
const HASHSCAN = "https://hashscan.io/testnet";
const TACHISCAN = "https://signet.tachibtcscan.com";
const USDC = "0x0000000000000000000000000000000000001549";
const TACHI_TUSD = "0x9fbc75061de88769a10e20e66520089c1dfe2260"; // test tUSD on Tachi signet

// Hedera consensus timestamps are "seconds.nanos"; Tachi block times arrive as ISO strings.
const tsOf = (ts?: string) => (!ts ? "—" : /^\d+(\.\d+)?$/.test(ts) ? new Date(Number(ts.split(".")[0]) * 1000).toLocaleString() : new Date(ts).toLocaleString());

export default function DecisionPage() {
  const { n } = useParams<{ n: string }>();
  const [d, setD] = useState<Detail | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const chain = useChain();
  const router = useRouter();
  const [chains, setChains] = useState<{ n: number; chain: "hedera" | "tachi" }[] | null>(null);
  useEffect(() => {
    fetch("/api/ens/chains", { cache: "no-store" }).then((r) => r.json()).then((j) => Array.isArray(j) && setChains(j)).catch(() => {});
  }, []);
  // Neighbours on the selected network, so ← / → never cross to the other chain.
  const same = (chains ?? []).filter((x) => x.chain === chain).map((x) => x.n);
  const prevN = [...same].reverse().find((x) => x < Number(n));
  const nextN = same.find((x) => x > Number(n));

  useEffect(() => {
    fetch(`/api/ens/decision/${n}`, { cache: "no-store" })
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); setD(j); })
      .catch((e) => setErr(e instanceof Error ? e.message : String(e)));
  }, [n]);

  const c = d?.calliope, s = d?.selene;
  const o = outcomeOf(c?.result, c?.approval);
  const asset = (c?.["decision.asset"] ?? "").toLowerCase();
  const onTachi = asset === TACHI_TUSD || !!c?.["tachi-tx"];
  const stable = asset === USDC || asset === TACHI_TUSD;
  const amount = c?.["decision.amount"] ? Number(c["decision.amount"]) / (stable ? 1e6 : 1e8) : null;
  const unit = asset === TACHI_TUSD ? "tUSD" : asset === USDC ? "USDC" : "WHBAR";
  const tx = d?.hederaTx;
  const thisChain = c ? decisionChain(c) : null;
  // Viewing a decision from the other network (e.g. Tachi while Hedera is selected): go to the nearest one on the selected network.
  useEffect(() => {
    if (!thisChain || !chains || thisChain === chain) return;
    const target = prevN ?? nextN;
    router.replace(target ? `/dashboard/decision/${target}?chain=${chain}` : `/dashboard?chain=${chain}#decisions`);
  }, [thisChain, chain, chains, prevN, nextN, router]);
  const tachiTx = c?.["tachi-tx"] ?? null;

  return (
    <AppShell>
      <PageIntro eyebrow={`Decision #${n} · ENS + ${onTachi ? "Bitcoin (Tachi)" : "Hedera"}`} title={d ? <>{c?.["decision.action"] ?? "—"} {amount ?? ""} {amount !== null ? unit : ""}</> : err ? "Not found" : "Loading…"}
        aside={<Pill variant="outline" href="/dashboard">← Dashboard</Pill>}>
        {err ? <span style={{ color: tone.bad }}>{err}</span> : d ? (
          <>
            <span style={{ color: o.color }}>{o.label}</span>
            {c?.["decision.ts"] ? ` · ${new Date(c["decision.ts"]).toLocaleString()}` : ""} · policy v{c?.["policy-version"] ?? "?"}
          </>
        ) : "Reading the records from ENS on Sepolia and Hedera's mirror node…"}
      </PageIntro>

      {d && c && s && (
        <>
          <Section id="outcome" index={1} eyebrow="Outcome" title="What happened">
            <Grid cols={4}>
              <Stat label="Result" value={o.label} color={o.color} />
              <Stat label="Amount" value={amount !== null ? `${amount} ${unit}` : "—"} sub={c["decision.action"] ?? ""} />
              <Stat label="Selene" value={s["decision.verdict"] ?? "—"} color={s["decision.verdict"] === "VETO" ? tone.right : tone.ok} />
              <Stat label="Approval" value={<span style={{ fontSize: 20 }}>{c.approval ?? "—"}</span>} />
            </Grid>
          </Section>

          <Section id="reasoning" index={2} eyebrow="Reasoning" title="The two agents">
            <Grid cols={2}>
              <Cell label="◀ Calliope · proposed" accent={tone.left}>
                <p className="t5 text-w100" style={{ lineHeight: 1.6 }}>{c["decision.reasoning"] ?? "—"}</p>
              </Cell>
              <Cell label="Selene · reviewed ▶" accent={tone.right}>
                <p className="t5 text-w100" style={{ lineHeight: 1.6 }}>{s["decision.reasoning"] ?? "—"}</p>
              </Cell>
            </Grid>
          </Section>

          <Section id="transaction" index={3} eyebrow={onTachi ? "Bitcoin · Tachi signet" : "Hedera"} title="Transaction"
            meta={tx ? "Read from Hedera's mirror node." : tachiTx ? "Executed through TachiGuard on Tachi signet. Its tBTC and tUSD are test tokens." : "No transaction: nothing moved on-chain for this decision."}>
            {!tx && tachiTx ? (
              <Grid cols={2}>
                <Cell label="Transaction on Tachi">
                  <ExtLink href={tachiTx} mono>{tachiTx.split("/tx/")[1] ?? tachiTx}</ExtLink>
                </Cell>
                <Cell label="Guard">
                  <p className="t5 text-w70">TachiGuard checked the policy{c?.approval?.startsWith("phrase+tap") ? " and your device signature" : ""} on-chain and recorded the decision hash.</p>
                </Cell>
              </Grid>
            ) : tx ? (
              <Grid cols={2}>
                <Cell label="Transaction hash">
                  <ExtLink href={`${HASHSCAN}/transaction/${tx.hash}`} mono>{tx.hash}</ExtLink>
                </Cell>
                <Cell label="Status on Hedera">
                  {tx.found ? (
                    <>
                      <Tag ok={tx.result === "SUCCESS"}>{tx.result ?? "?"}</Tag>
                      <p className="t5 text-w70" style={{ marginTop: 10 }}>{tsOf(tx.timestamp)} · gas {tx.gasUsed?.toLocaleString() ?? "?"}</p>
                      <p className="t5 text-w70 font-mono" style={{ marginTop: 6, wordBreak: "break-all" }}>{tx.from} → {tx.to}</p>
                    </>
                  ) : <p className="t5 text-w70">Not indexed by the mirror node yet.</p>}
                </Cell>
              </Grid>
            ) : <p className="t5 text-w70">{o.label === "expired · no reply" ? "The request expired before anyone approved it, so the guard was never called." : "—"}</p>}
          </Section>

          <Section id="evidence" index={4} eyebrow="Evidence" title="Signed records">
            <Grid cols={2}>
              {[c, s].map((r, i) => (
                <Cell key={r.name} label={i === 0 ? "Calliope's ENS record" : "Selene's ENS record"} accent={i === 0 ? tone.left : tone.right}>
                  <ExtLink href={`${ENS_APP}/${r.name}`} mono>{r.name}</ExtLink>
                  <div style={{ marginTop: 14 }}><Tag ok={r.signatureCheck.valid}>{r.signatureCheck.valid ? "signature valid" : "signature not verified"}</Tag></div>
                  <p className="text-label-3 text-w70" style={{ marginTop: 14 }}>Signer</p>
                  <p className="t5 font-mono text-w100" style={{ wordBreak: "break-all" }}>{r.signatureCheck.signer ?? "—"}</p>
                  <p className="text-label-3 text-w70" style={{ marginTop: 12 }}>Reasoning hash</p>
                  <p className="t5 font-mono text-w100" style={{ wordBreak: "break-all" }}>{r["reasoning-hash"] ?? "—"}</p>
                </Cell>
              ))}
            </Grid>
          </Section>

          {d.tachiAudit ? (
          <Section id="audit" index={5} eyebrow="Tachi audit log" title="Audit entry"
            meta={d.tachiAudit.found ? `TachiAuditLog ${d.tachiAudit.contract?.slice(0, 10)}… · entry #${d.tachiAudit.id} · block ${d.tachiAudit.height} · ${tsOf(d.tachiAudit.ts)}` : "Not readable from Tachi yet."}
            aside={<Pill variant="outline" href={d.tachiAudit.link} external>View on Tachi</Pill>}>
            {d.tachiAudit.parsed ? <AuditEntry e={d.tachiAudit.parsed} tachi /> : d.tachiAudit.text ? (
              <Cell label="Raw entry"><pre className="font-mono text-w100" style={{ fontSize: 13, whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0 }}>{d.tachiAudit.text}</pre></Cell>
            ) : <p className="t5 text-w70">—</p>}
          </Section>
          ) : (
          <Section id="audit" index={5} eyebrow="Hedera Consensus Service" title="Audit entry"
            meta={d.hcsEntry ? `Topic ${d.hcsEntry.topic} · message #${d.hcsEntry.seq}${d.hcsEntry.chunks > 1 ? ` (${d.hcsEntry.chunks} chunks from #${d.hcsEntry.firstSeq})` : ""} · ${tsOf(d.hcsEntry.ts)}` : undefined}
            aside={d.hcsEntry && <Pill variant="outline" href={`${HASHSCAN}/topic/${d.hcsEntry.topic}/message/${d.hcsEntry.seq}`} external>View on HashScan</Pill>}>
            {d.hcsEntry?.parsed ? <AuditEntry e={d.hcsEntry.parsed} /> : d.hcsEntry ? (
              <Cell label="Raw message"><pre className="font-mono text-w100" style={{ fontSize: 13, whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0 }}>{d.hcsEntry.text}</pre></Cell>
            ) : <p className="t5 text-w70">No HCS entry linked.</p>}
          </Section>
          )}

          <p className="t5 text-w70" style={{ marginTop: 24 }}>
            {prevN && <Link href={`/dashboard/decision/${prevN}?chain=${chain}`} className="underline">← Decision #{prevN}</Link>}
            {prevN && nextN && "   ·   "}
            {nextN && <Link href={`/dashboard/decision/${nextN}?chain=${chain}`} className="underline">Decision #{nextN} →</Link>}
          </p>
        </>
      )}
    </AppShell>
  );
}

// ── Structured audit entry ──────────────────────────────────────────────────

type Obj = Record<string, unknown>;
const str = (v: unknown) => (v === undefined || v === null || v === "" ? null : String(v));
const LEVEL_COLOR: Record<string, string> = { ACTION: tone.ok, WARN: tone.warn, VETO: tone.right, ERROR: tone.bad, INFO: tone.dim };

function Field({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "180px minmax(0,1fr)", gap: 16, padding: "12px 0", borderTop: "1px solid #ffffff12" }}>
      <span className="text-label-3 text-w70">{label}</span>
      <span className={`t5 text-w100${mono ? " font-mono" : ""}`} style={{ wordBreak: "break-all", lineHeight: 1.5 }}>{children}</span>
    </div>
  );
}

function usdcOf(amount: unknown, asset: unknown) {
  const a = Number(amount ?? 0), id = String(asset ?? "").toLowerCase();
  const unit = id === TACHI_TUSD ? "tUSD" : id === USDC ? "USDC" : "WHBAR";
  return `${a / (unit === "WHBAR" ? 1e8 : 1e6)} ${unit}`;
}

function AuditEntry({ e, tachi = false }: { e: Obj; tachi?: boolean }) {
  const p = (e.proposal ?? {}) as Obj, v = (e.verdict ?? {}) as Obj;
  const level = str(e.level) ?? "INFO";
  const known = new Set(["ts", "level", "event", "reason", "requestedUsd", "proposal", "verdict", "approvalId", "txHash", "decisionHash", "x402Tx", "x402Payer", "schedule", "scheduleTx", "proposalId", "cancelTx", "error", "blockedBy", "chain", "tachiTx", "approval"]);
  const extra = Object.entries(e).filter(([k, val]) => !known.has(k) && val !== undefined && val !== null && val !== "");
  const tx = str(e.txHash) ?? str(e.scheduleTx);
  const x402 = str(e.x402Tx);
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <Cell label="Event">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
          <span className="t3" style={{ fontSize: 24, color: LEVEL_COLOR[level] ?? tone.dim }}>{str(e.event) ?? "—"}</span>
          <Tag ok={level === "ACTION" ? true : level === "ERROR" || level === "VETO" ? false : null}>{level}</Tag>
        </div>
        {str(e.reason) && <Field label="Reason">{str(e.reason)}</Field>}
        {str(e.error) && <Field label="Error">{str(e.error)}</Field>}
        {str(e.blockedBy) && <Field label="Blocked by">{str(e.blockedBy)}</Field>}
        <Field label="Logged at">{str(e.ts) ? new Date(String(e.ts)).toLocaleString() : "—"}</Field>
      </Cell>

      <Grid cols={2}>
        <Cell label="◀ Calliope's proposal" accent={tone.left}>
          <Field label="Action">{str(p.action) ?? "—"} on {str(p.chain) ?? "hedera"}</Field>
          <Field label="Amount executed">{p.amount ? usdcOf(p.amount, p.asset) : "—"}</Field>
          {e.requestedUsd !== undefined && <Field label="Amount requested">${String(e.requestedUsd)}</Field>}
          <Field label="Urgency">{str(p.urgency) ?? "—"}{p.confidence !== undefined ? ` · confidence ${Math.round(Number(p.confidence) * 100)}%` : ""}</Field>
          <Field label="Target" mono>{str(p.target) ? <ExtLink href={tachi ? `${TACHISCAN}/address/${p.target}` : `${HASHSCAN}/contract/${p.target}`} mono>{String(p.target)}</ExtLink> : "—"}</Field>
          <Field label="Asset" mono>{str(p.asset) ?? "—"}</Field>
          <Field label="Reasoning">{str(p.reasoning) ?? "—"}</Field>
        </Cell>
        <Cell label="Selene's verdict ▶" accent={tone.right}>
          <Field label="Verdict"><span style={{ color: v.verdict === "VETO" ? tone.right : tone.ok }}>{str(v.verdict) ?? "—"}</span></Field>
          <Field label="Reasoning">{str(v.reasoning) ?? "—"}</Field>
          {str(v.conditions) && <Field label="Conditions">{str(v.conditions)}</Field>}
        </Cell>
      </Grid>

      <Cell label="On-chain references">
        {str(e.tachiTx) && <Field label="Tachi transaction" mono><ExtLink href={String(e.tachiTx)} mono>{String(e.tachiTx).split("/tx/")[1] ?? String(e.tachiTx)}</ExtLink></Field>}
        {str(e.approval) && <Field label="Approval">{String(e.approval)}</Field>}
        {tx && <Field label="Hedera transaction" mono><ExtLink href={`${HASHSCAN}/transaction/${tx}`} mono>{tx}</ExtLink></Field>}
        {str(e.schedule) && <Field label="Hedera schedule" mono><ExtLink href={`${HASHSCAN}/schedule/${e.schedule}`} mono>{String(e.schedule)}</ExtLink></Field>}
        {str(e.proposalId) && <Field label="Guard proposal">#{String(e.proposalId)}</Field>}
        {str(e.cancelTx) && <Field label="Cancel transaction" mono><ExtLink href={`${HASHSCAN}/transaction/${e.cancelTx}`} mono>{String(e.cancelTx)}</ExtLink></Field>}
        {x402 && <Field label="x402 payment (Selene)" mono><ExtLink href={`${HASHSCAN}/transaction/${x402.replace("@", "-").replace(/\.(\d+)$/, "-$1")}`} mono>{x402}</ExtLink>{str(e.x402Payer) ? ` · paid by ${e.x402Payer}` : ""}</Field>}
        {str(e.decisionHash) && <Field label="Decision hash" mono>{String(e.decisionHash)}</Field>}
        {str(e.approvalId) && <Field label="Approval request" mono>{String(e.approvalId)}</Field>}
        {extra.map(([k, val]) => <Field key={k} label={k}>{typeof val === "object" ? JSON.stringify(val) : String(val)}</Field>)}
      </Cell>

      <details>
        <summary className="text-label-3 text-w70" style={{ cursor: "pointer" }}>Raw JSON (exactly as stored on {tachi ? "Tachi" : "HCS"})</summary>
        <pre className="font-mono text-w70" style={{ fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap", wordBreak: "break-all", marginTop: 12 }}>{JSON.stringify(e, null, 2)}</pre>
      </details>
    </div>
  );
}
