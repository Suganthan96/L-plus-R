export default function AgentsSection() {
  return (
    <section id="agents" style={{
      padding: '100px 24px',
      maxWidth: 900,
      margin: '0 auto',
    }}>
      {/* Label */}
      <div className="reveal" style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 48,
        color: 'rgba(255,255,255,.35)',
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '.12em',
        textTransform: 'uppercase',
      }}>
        <span style={{ width: 24, height: 1, background: 'rgba(255,255,255,.2)', display: 'inline-block' }} />
        Agents · 01
      </div>

      {/* Two-column agents */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {/* Calliope */}
        <div className="reveal reveal-1" style={{
          background: '#111',
          border: '1px solid rgba(167,139,250,.2)',
          borderRadius: 16,
          padding: 28,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(167,139,250,.15)',
              border: '1px solid rgba(167,139,250,.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              fontWeight: 300,
              color: '#a78bfa',
            }}>
              L
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16, color: '#fff' }}>Calliope</div>
              <div style={{ fontSize: 12, color: 'rgba(167,139,250,.6)' }}>Left ear · Strategist</div>
            </div>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'rgba(255,255,255,.5)', marginBottom: 20 }}>
            Monitors your Bonzo Finance health factor on Hedera every 60 seconds.
            When risk rises, Calliope proposes one protective action — REPAY, ADD_COLLATERAL, or SWAP.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Model', value: 'Groq · fast inference' },
              { label: 'Standard', value: 'ERC-8004 Agent #1' },
              { label: 'ENS', value: 'calliope.lpr.eth' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: 'rgba(255,255,255,.3)' }}>{label}</span>
                <span style={{ color: 'rgba(255,255,255,.65)', fontFamily: 'monospace' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selene */}
        <div className="reveal reveal-2" style={{
          background: '#111',
          border: '1px solid rgba(125,211,252,.2)',
          borderRadius: 16,
          padding: 28,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(125,211,252,.12)',
              border: '1px solid rgba(125,211,252,.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              fontWeight: 300,
              color: '#7dd3fc',
            }}>
              R
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16, color: '#fff' }}>Selene</div>
              <div style={{ fontSize: 12, color: 'rgba(125,211,252,.6)' }}>Right ear · Guardian</div>
            </div>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'rgba(255,255,255,.5)', marginBottom: 20 }}>
            Reviews every proposal from Calliope. Applies a veto via EIP-712 signature if the action
            is disproportionate, risky, or violates safety parameters. Nothing executes without Selene.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Model', value: 'Claude Sonnet (OpenRouter)' },
              { label: 'Standard', value: 'ERC-8004 Agent #2' },
              { label: 'ENS', value: 'selene.lpr.eth' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: 'rgba(255,255,255,.3)' }}>{label}</span>
                <span style={{ color: 'rgba(255,255,255,.65)', fontFamily: 'monospace' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
