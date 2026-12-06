"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { outcomeOf } from "@/lib/outcome";
import { decisionChain } from "@/lib/decisionChain";
import { useChain } from "@/lib/chain";
import type { EnsState } from "@/lib/ens";
import { Section, Grid, Cell, Box, Tag, ExtLink, tone, short } from "@/components/app/ui";

const APP = "https://sepolia.app.ens.domains";

const ensLink = (name: string) => <ExtLink href={`${APP}/${name}`} mono>{name}</ExtLink>;

function hcsLink(ref?: string | null) {
  if (!ref) return null;
  const [topic, seq] = ref.split("#");
  return <ExtLink href={`https://hashscan.io/testnet/topic/${topic}/message/${seq}`}>HCS #{seq}</ExtLink>;
}

export default function EnsPanel() {
  const [s, setS] = useState<EnsState | null>(null);
  const chain = useChain();
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch("/api/ens", { cache: "no-store" });
        const j = await r.json();
        if (!alive) return;
        if (j.error) setErr(j.error); else { setS(j); setErr(null); }
      } catch (e) { if (alive) setErr(String(e)); }
    };
    void load();
    const id = setInterval(load, 60_000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  if (!s) {
    return (
      <Section index={4} eyebrow="ENSv2 · Sepolia" title="Identity & decisions" meta="ENSv2 on Sepolia">
        <p className="t5" style={{ color: err ? tone.bad : tone.dim }}>{err ? `ENS unavailable: ${err}` : "Resolving lpr.eth on Sepolia…"}</p>
      </Section>
    );
  }
  // Follow the header's Hedera / Tachi switch.
  const shown = s.decisions.filter((d) => decisionChain(d.calliope) === chain);

  const policy = s.root.policy as Record<string, number | string> | null;

  return (
    <Section id="ens"
      index={4}
      eyebrow="ENSv2 · Sepolia"
      title="Identity & decisions"
      meta={<>Resolved live from Sepolia · resolver <span className="font-mono">{short(s.resolver, 6)}</span> · {new Date(s.ts).toLocaleTimeString()}</>}
      aside={ensLink(s.root.name)}
    >
      <Grid cols={3} style={{ marginBottom: 20 }}>
        <Cell label={<>guardian.policy on {s.root.name}</>}>
          <p className="t4 text-w100">
            {policy ? `$${policy.perActionCap} per action · $${policy.withoutHumanLimit} without you · $${policy.dailyCap} a day` : "No policy record found."}
          </p>
          <div style={{ marginTop: 14 }}>
            <Tag ok={s.root.policyInSync}>ENS v{s.root.policyVersion ?? "?"} = guard v{s.root.guardPolicyVersion ?? "?"}</Tag>
          </div>
        </Cell>
        {s.agents.map((a) => (
          <Cell key={a.name} label={ensLink(a.name)} accent={a.name.startsWith("calliope") ? tone.left : tone.right}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Tag ok={a.ensip25.verified}>ENSIP-25 #{a.ensip25.agentId}</Tag>
              <Tag ok={a.ensip28.accounts.some((x) => x.verified)}>ENSIP-28 proof</Tag>
              <Tag ok={a.records.class === "Agent"}>class {a.records.class ?? "—"}</Tag>
            </div>
            {a.ensip28.accounts.map((x) => (
              <p key={x.account} className="text-label-3 text-w70 font-mono" style={{ marginTop: 12 }}>
                accounts[{a.ensip28.chainId}] {short(x.account, 6)} {x.verified ? "· signed consent" : `· ${x.reason}`}
              </p>
            ))}
          </Cell>
        ))}
      </Grid>

      <Cell label={ensLink(s.status.name)} style={{ marginBottom: 40 }}>
        <p className="t5 text-w70">
          Heartbeat {s.status.heartbeat ? new Date(s.status.heartbeat).toLocaleString() : "—"} · health factor {s.status["health-factor"] ?? "—"} · {s.status["decision-counter"] ?? 0} decisions recorded
        </p>
      </Cell>

      <p id="decisions" className="t3 text-w100" style={{ fontSize: 28, margin: "8px 0 24px", scrollMarginTop: 24 }}>Decision records · {chain === "tachi" ? "Bitcoin (Tachi)" : "Hedera"}</p>
      {shown.length === 0 && <p className="t5 text-w70" style={{ marginTop: 12 }}>No {chain === "tachi" ? "Tachi" : "Hedera"} decisions among the latest records.</p>}
      <Box style={{ padding: "8px 28px" }}>
        {shown.map((d, i) => {
          const c = d.calliope, se = d.selene;
          const o = outcomeOf(c.result, c.approval);
          return (
            <div key={d.n} className={i ? "border-t border-w10" : undefined} style={{ padding: "20px 0", display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <p className="t4">
                  <Link href={`/dashboard/decision/${d.n}`} className="hover:underline"><span style={{ color: o.color }}>#{d.n} {o.label}</span></Link>
                  <span className="text-w100"> · {c["decision.action"] ?? "—"} {c["decision.amount"] ? `${Number(c["decision.amount"]) / 1e6} ${decisionChain(c) === "tachi" ? "tUSD" : "USDC"}` : ""}</span>
                  <span className="text-w70"> · Selene {se["decision.verdict"] ?? "—"}</span>
                </p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
                  {ensLink(c.name)}
                  <Tag ok={c.signatureCheck.valid}>Calliope sig</Tag>
                  {ensLink(se.name)}
                  <Tag ok={se.signatureCheck.valid}>Selene sig</Tag>
                  {hcsLink(c.hcs)}
                  {c["hedera-tx"] && <ExtLink href={`https://hashscan.io/testnet/transaction/${c["hedera-tx"]}`}>Hedera tx</ExtLink>}
                  {c["tachi-audit"] && <ExtLink href={`https://signet.tachibtcscan.com/tx/${c["tachi-audit"].replace(/^0x/, "")}`}>Tachi audit</ExtLink>}
                  {c["tachi-tx"] && <ExtLink href={c["tachi-tx"]}>Tachi tx</ExtLink>}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <p className="text-label-3 text-w70">{c["decision.ts"] ? new Date(c["decision.ts"]).toLocaleString() : ""}</p>
                <p className="text-label-3 text-w70" style={{ marginTop: 6 }}>policy v{c["policy-version"] ?? "?"} · {c.approval ?? ""}</p>
                <Link href={`/dashboard/decision/${d.n}`} className="text-label-3 underline" style={{ display: "inline-block", marginTop: 10 }}>Details →</Link>
              </div>
            </div>
          );
        })}
      </Box>
    </Section>
  );
}
