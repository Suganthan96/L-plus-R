export default function DeFiSection() {
  const actions = [
    {
      action: 'REPAY',
      color: '#a78bfa',
      desc: 'Pay down USDC debt to restore health factor above safe threshold.',
      trigger: 'HF 1.10 – 1.30',
    },
    {
      action: 'ADD_COLLATERAL',
      color: '#7dd3fc',
      desc: 'Deposit additional WHBAR to increase the collateral ratio.',
      trigger: 'HF 1.30 – 1.50',
    },
    {
      action: 'SWAP',
      color: '#4ade80',
      desc: 'Rotate collateral via SaucerSwap V2 for better risk profile.',
      trigger: 'Strategic',
    },
  ];

  return (
    <section id="defi" style={{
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
          DeFi · 03
        </div>
        <h2 style={{
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 200,
          letterSpacing: '-.02em',
          color: '#fff',
          marginBottom: 16,
        }}>
          Bonzo Finance.<br />
          <span style={{ color: '#a78bfa' }}>Protected 24/7.</span>
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,.5)', maxWidth: 540 }}>
          L+R guards Bonzo Finance lending positions on Hedera. It monitors health factor continuously
          and can execute three protective actions — always dual-approved.
        </p>
      </div>

      {/* Action cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
        {actions.map((a, i) => (
          <div key={a.action} className={`reveal reveal-${i + 1}`} style={{
            padding: '20px 20px',
            background: '#111',
            border: `1px solid ${a.color}22`,
            borderRadius: 12,
          }}>
            <div style={{
              display: 'inline-block',
              padding: '3px 10px',
              borderRadius: 6,
              background: a.color + '18',
              border: `1px solid ${a.color}33`,
              fontSize: 11,
              fontWeight: 700,
              color: a.color,
              letterSpacing: '.06em',
              marginBottom: 12,
            }}>
              {a.action}
            </div>
            <div style={{
              fontSize: 10,
              color: 'rgba(255,255,255,.3)',
              marginBottom: 8,
              fontWeight: 600,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
            }}>
              Trigger: {a.trigger}
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,.5)' }}>{a.desc}</p>
          </div>
        ))}
      </div>

      {/* Protocol row */}
      <div className="reveal reveal-4" style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {[
          { label: 'Bonzo Finance', role: 'Lending pool' },
          { label: 'SaucerSwap V2', role: 'DEX router' },
          { label: 'GuardianGuard', role: 'Executor contract' },
          { label: 'HCS', role: 'Audit trail' },
        ].map(({ label, role }) => (
          <div key={label} style={{
            padding: '8px 14px',
            background: '#111',
            border: '1px solid rgba(255,255,255,.07)',
            borderRadius: 8,
            fontSize: 12,
          }}>
            <span style={{ color: '#fff' }}>{label}</span>
            <span style={{ color: 'rgba(255,255,255,.3)', marginLeft: 6 }}>· {role}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
