export default function HederaSection() {
  const contracts = [
    { name: 'GuardianGuard', address: '0xf2900aE20E931C68d17841860d80FCA249b86a88', hederaId: '0.0.11741380', desc: 'On-chain executor — Selene EIP-712 veto enforced' },
    { name: 'AgentRegistry', address: '0xc98c0DEd35a8606d0536282643238Fd3a6871B48', hederaId: '0.0.11742822', desc: 'ERC-8004 Identity Registry for Calliope + Selene' },
    { name: 'HCS Topic', address: '0.0.11741379', hederaId: '0.0.11741379', desc: 'Immutable audit log — every decision recorded on-chain' },
  ];

  return (
    <section id="hedera" style={{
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
          Hedera · 04
        </div>
        <h2 style={{
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 200,
          letterSpacing: '-.02em',
          color: '#fff',
          marginBottom: 16,
        }}>
          Built on Hedera.<br />
          <span style={{ color: '#4ade80' }}>Audited forever.</span>
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,.5)', maxWidth: 540 }}>
          Every guardian decision is logged to Hedera Consensus Service — immutable, ordered, and verifiable.
          Smart contracts on Hedera EVM protect against unauthorized execution.
        </p>
      </div>

      {/* Contracts */}
      <div className="reveal reveal-1" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {contracts.map((c, i) => (
          <div key={c.name} className={`reveal reveal-${i + 1}`} style={{
            display: 'flex',
            gap: 16,
            padding: '16px 20px',
            background: '#111',
            border: '1px solid rgba(74,222,128,.12)',
            borderRadius: 12,
            alignItems: 'flex-start',
          }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: 'rgba(74,222,128,.1)',
              border: '1px solid rgba(74,222,128,.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 700,
              color: '#4ade80',
              flexShrink: 0,
            }}>
              {c.name[0]}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 3 }}>{c.name}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', marginBottom: 6 }}>{c.desc}</div>
              <div style={{ fontSize: 10, fontFamily: 'monospace', color: 'rgba(74,222,128,.6)', wordBreak: 'break-all' }}>
                {c.address}
                {c.hederaId !== c.address && (
                  <span style={{ color: 'rgba(255,255,255,.25)', marginLeft: 8 }}>· {c.hederaId}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* HCS stats */}
      <div className="reveal reveal-4" style={{
        marginTop: 24,
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
      }}>
        {[
          { label: 'Consensus messages', value: '34+' },
          { label: 'Chain', value: 'Hedera testnet (296)' },
          { label: 'Finality', value: '< 3 seconds' },
        ].map(({ label, value }) => (
          <div key={label} style={{
            padding: '14px 16px',
            background: '#111',
            border: '1px solid rgba(255,255,255,.07)',
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#4ade80', marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)' }}>{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
