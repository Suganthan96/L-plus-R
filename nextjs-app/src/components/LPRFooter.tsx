export default function LPRFooter() {
  const links = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'API', href: '/api/guardian' },
    { label: 'ENS Data', href: '/api/ens' },
    { label: 'GitHub', href: 'https://github.com' },
    { label: 'ETHGlobal', href: 'https://ethglobal.com' },
  ];

  const tech = [
    'Hedera EVM (chain 296)',
    'ERC-8004 Agent Registry',
    'ENSIP-25/26/28/31',
    'Bonzo Finance',
    'SaucerSwap V2',
    'HCS Consensus',
    'Mastra 0.10',
    'Groq',
    'Claude Sonnet',
  ];

  return (
    <footer style={{
      borderTop: '1px solid rgba(255,255,255,.07)',
      padding: '60px 24px 40px',
      maxWidth: 900,
      margin: '0 auto',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: 32,
        marginBottom: 40,
      }}>
        {/* Brand */}
        <div>
          <div style={{
            fontSize: 32,
            fontWeight: 200,
            letterSpacing: '-.03em',
            marginBottom: 8,
          }}>
            <span style={{ color: '#a78bfa' }}>L</span>
            <span style={{ color: 'rgba(255,255,255,.15)', margin: '0 4px' }}>+</span>
            <span style={{ color: '#7dd3fc' }}>R</span>
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,.3)', maxWidth: 220, lineHeight: 1.6 }}>
            Dual-agent DeFi guardian. Built for ETHGlobal Agentic Markets 2026.
          </div>
        </div>

        {/* Nav */}
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '.1em', color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 12 }}>
            Links
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {links.map(({ label, href }) => (
              <a key={label} href={href} style={{ fontSize: 13, color: 'rgba(255,255,255,.45)' }}>
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Tech stack tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
        {tech.map(t => (
          <span key={t} style={{
            padding: '4px 10px',
            background: 'rgba(255,255,255,.04)',
            border: '1px solid rgba(255,255,255,.07)',
            borderRadius: 6,
            fontSize: 11,
            color: 'rgba(255,255,255,.35)',
          }}>
            {t}
          </span>
        ))}
      </div>

      {/* Bottom */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 8,
        fontSize: 11,
        color: 'rgba(255,255,255,.2)',
      }}>
        <span>L+R · ETHGlobal Agentic Markets 2026</span>
        <span>Hedera · Ethereum · ENS</span>
      </div>
    </footer>
  );
}
