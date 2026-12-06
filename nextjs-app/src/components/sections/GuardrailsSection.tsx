export default function GuardrailsSection() {
  const rules = [
    {
      icon: '🔐',
      title: 'Dual approval',
      desc: 'Every on-chain action requires both Calliope\'s proposal AND Selene\'s EIP-712 signature. Single-agent execution is impossible.',
    },
    {
      icon: '💰',
      title: '$50 per-action cap',
      desc: 'GuardianGuard enforces a hard on-chain cap. Any transaction over $50 reverts — Calliope cannot exceed it even if it tries.',
    },
    {
      icon: '⛓️',
      title: 'Immutable audit log',
      desc: 'Every proposal, veto, and execution is logged to Hedera Consensus Service with its full reasoning — permanently, before execution.',
    },
    {
      icon: '🕵️',
      title: 'No dry runs',
      desc: 'The system is built all-real, no mocks. HF data from Bonzo Finance on-chain, prices from CoinGecko, execution on Hedera EVM.',
    },
  ];

  return (
    <section id="guardrails" style={{
      padding: '100px 24px',
      maxWidth: 900,
      margin: '0 auto',
    }}>
      <div className="reveal" style={{ marginBottom: 48 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16,
          color: 'rgba(255,255,255,.35)', fontSize: 11, fontWeight: 600,
          letterSpacing: '.12em', textTransform: 'uppercase',
        }}>
          <span style={{ width: 24, height: 1, background: 'rgba(255,255,255,.2)', display: 'inline-block' }} />
          Guardrails · 07
        </div>
        <h2 style={{
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 200,
          letterSpacing: '-.02em',
          color: '#fff',
          marginBottom: 16,
        }}>
          Two agents check each other.<br />
          <span style={{ color: '#f87171' }}>Nothing slips through.</span>
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,.5)', maxWidth: 540 }}>
          L+R is built around the assumption that any single AI agent can be wrong.
          Every layer — model, contract, consensus — acts as an independent check.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {rules.map((r, i) => (
          <div key={r.title} className={`reveal reveal-${i + 1}`} style={{
            padding: '20px 22px',
            background: '#111',
            border: '1px solid rgba(248,113,113,.12)',
            borderRadius: 12,
          }}>
            <div style={{ fontSize: 24, marginBottom: 12 }}>{r.icon}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 8 }}>{r.title}</div>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,.45)' }}>{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Flow diagram */}
      <div className="reveal reveal-5" style={{
        marginTop: 40,
        padding: '20px 24px',
        background: '#111',
        border: '1px solid rgba(255,255,255,.07)',
        borderRadius: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}>
        {[
          { label: 'Bonzo HF', color: '#4ade80' },
          { label: '→', color: 'rgba(255,255,255,.2)' },
          { label: 'Calliope proposes', color: '#a78bfa' },
          { label: '→', color: 'rgba(255,255,255,.2)' },
          { label: 'Selene reviews', color: '#7dd3fc' },
          { label: '→', color: 'rgba(255,255,255,.2)' },
          { label: 'GuardianGuard', color: '#f87171' },
          { label: '→', color: 'rgba(255,255,255,.2)' },
          { label: 'HCS log', color: '#4ade80' },
        ].map((item, idx) => (
          <span key={idx} style={{ fontSize: 13, fontWeight: item.label !== '→' ? 600 : 400, color: item.color }}>
            {item.label}
          </span>
        ))}
      </div>
    </section>
  );
}
