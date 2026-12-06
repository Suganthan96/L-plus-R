import type { CSSProperties, ReactNode } from 'react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

/* Shared building blocks for the app pages, built from the landing page's own classes
   (t1–t6 type scale, text-w*, border-w*, roundedButton, content-container). */

export const tone = {
  dim: '#ffffffb3',
  faint: '#ffffff66',
  line: '#ffffff1a',
  lineStrong: '#ffffff33',
  ok: '#7ee2a8',
  warn: '#f5c26b',
  bad: '#ff8a80',
  left: '#b9b4ff',
  right: '#ffb3d9',
} as const

const eyebrowStyle: CSSProperties = { textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: 11 }

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main style={{ minHeight: '100vh', background: '#090909', color: '#fff', position: 'relative', overflowX: 'clip' }}>
      {/* Left/right ear glow: Calliope on the left, Selene on the right. */}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: '0 0 auto 0', height: 760, pointerEvents: 'none',
        background: `radial-gradient(40% 55% at 12% 30%, ${tone.left}26, transparent 70%), radial-gradient(40% 55% at 88% 22%, ${tone.right}22, transparent 70%)`,
      }} />
      <style>{`@keyframes lpr-pulse{0%{box-shadow:0 0 0 0 ${tone.ok}88}70%{box-shadow:0 0 0 8px ${tone.ok}00}100%{box-shadow:0 0 0 0 ${tone.ok}00}}`}</style>
      <div style={{ position: 'relative' }}>
        <Header />
        <div className="content-container" style={{ paddingTop: 72, paddingBottom: 112 }}>
          {children}
        </div>
        <Footer />
      </div>
    </main>
  )
}

export function LiveDot({ on = true }: { on?: boolean }) {
  return (
    <span aria-hidden="true" style={{
      display: 'inline-block', width: 8, height: 8, borderRadius: 999, marginRight: 10, verticalAlign: 'middle',
      background: on ? tone.ok : tone.bad, animation: on ? 'lpr-pulse 2s infinite' : 'none',
    }} />
  )
}

export function PageIntro({ eyebrow, title, children, aside, live }: { eyebrow: string; title: ReactNode; children?: ReactNode; aside?: ReactNode; live?: boolean }) {
  return (
    <header style={{ marginBottom: 112 }}>
      <p className="text-label-1 text-w70" style={{ ...eyebrowStyle, marginBottom: 36 }}>
        {live !== undefined && <LiveDot on={live} />}{eyebrow}
      </p>
      <h1 className="t1 text-w100" style={{ maxWidth: 980 }}>{title}</h1>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32, flexWrap: 'wrap', marginTop: 48 }}>
        {children && <div className="t4 text-w70" style={{ maxWidth: 620, fontSize: 21, lineHeight: 1.45 }}>{children}</div>}
        {aside}
      </div>
    </header>
  )
}

export function Section({ title, meta, aside, children, id, index, eyebrow }: {
  title: ReactNode; meta?: ReactNode; aside?: ReactNode; children: ReactNode; id?: string; index?: number; eyebrow?: string
}) {
  return (
    <section id={id} className="border-t border-w20" style={{ paddingTop: 36, marginBottom: 120 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap', marginBottom: 56 }}>
        <div style={{ maxWidth: 820 }}>
          {(index !== undefined || eyebrow) && (
            <p className="text-label-1 text-w70" style={{ ...eyebrowStyle, marginBottom: 28 }}>
              {index !== undefined && <span className="font-mono" style={{ color: '#fff', marginRight: 12 }}>{String(index).padStart(2, '0')}</span>}
              {eyebrow}
            </p>
          )}
          <h2 className="t2 text-w100" style={{ fontSize: 'clamp(44px, 5vw, 72px)' }}>{title}</h2>
          {meta && <p className="t4 text-w70" style={{ marginTop: 28, lineHeight: 1.45 }}>{meta}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** Card heading: one step below a section title. */
export function CardTitle({ children, color }: { children: ReactNode; color?: string }) {
  return <p className="t3" style={{ fontSize: 'clamp(30px, 3vw, 40px)', color: color ?? '#fff' }}>{children}</p>
}

export function Grid({ cols = 3, children, style }: { cols?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(${cols >= 4 ? 200 : cols === 3 ? 280 : 420}px, 100%), 1fr))`, gap: 20, ...style }}>
      {children}
    </div>
  )
}

export const boxStyle = (accent?: string): CSSProperties => ({
  position: 'relative',
  background: accent
    ? `linear-gradient(180deg, ${accent}14 0%, #ffffff06 46%, #ffffff04 100%)`
    : 'linear-gradient(180deg, #ffffff0a 0%, #ffffff04 100%)',
  border: `1px solid ${accent ? accent + '40' : '#ffffff17'}`,
  borderRadius: 20,
  padding: '26px 28px 28px',
  minWidth: 0,
  overflow: 'hidden',
  boxShadow: '0 1px 0 #ffffff0d inset, 0 24px 48px -32px #000',
})

/** Boxed panel; with an accent it gets a coloured top bar and a faint tint. */
export function Box({ children, accent, style }: { children: ReactNode; accent?: string; style?: CSSProperties }) {
  return (
    <div style={{ ...boxStyle(accent), ...style }}>
      {accent && <span aria-hidden="true" style={{ position: 'absolute', top: 0, left: 28, right: 28, height: 2, borderRadius: 2, background: accent }} />}
      {children}
    </div>
  )
}

/** A card: label on top, then content, in a box. */
export function Cell({ label, children, accent, style }: { label?: ReactNode; children: ReactNode; accent?: string; style?: CSSProperties }) {
  const a = accent && accent !== tone.line ? accent : undefined
  return (
    <Box accent={a} style={style}>
      {label && <p className="text-label-1 text-w70" style={{ ...eyebrowStyle, marginBottom: 22, color: a }}>{label}</p>}
      {children}
    </Box>
  )
}

export function Stat({ label, value, sub, color }: { label: string; value: ReactNode; sub?: ReactNode; color?: string }) {
  return (
    <Cell label={label}>
      <p className="t3" style={{ color: color ?? '#fff', fontSize: 'clamp(36px, 3.4vw, 52px)' }}>{value}</p>
      {sub && <p className="t5 text-w70" style={{ marginTop: 18 }}>{sub}</p>}
    </Cell>
  )
}

export function Pill({ children, onClick, href, variant = 'solid', disabled, external }: {
  children: ReactNode; onClick?: () => void; href?: string; variant?: 'solid' | 'outline' | 'ok' | 'bad'; disabled?: boolean; external?: boolean
}) {
  const style: CSSProperties = {
    solid: { background: '#fff', color: '#000' },
    outline: { background: 'transparent', color: '#fff', boxShadow: `inset 0 0 0 1px ${tone.lineStrong}` },
    ok: { background: tone.ok, color: '#000' },
    bad: { background: 'transparent', color: tone.bad, boxShadow: `inset 0 0 0 1px ${tone.bad}66` },
  }[variant]
  const s = { ...style, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, border: 'none', whiteSpace: 'nowrap' as const, flexShrink: 0 }
  if (href) {
    return <a href={href} className="roundedButton text-label-1" style={s} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>{children}</a>
  }
  return <button type="button" className="roundedButton text-label-1" style={s} onClick={onClick} disabled={disabled}>{children}</button>
}

export function Tag({ ok, children }: { ok?: boolean | null; children: ReactNode }) {
  const c = ok == null ? tone.dim : ok ? tone.ok : tone.bad
  return (
    <span className="text-label-3" style={{ color: c, boxShadow: `inset 0 0 0 1px ${c}55`, borderRadius: 999, padding: '3px 10px', whiteSpace: 'nowrap', display: 'inline-block' }}>
      {ok == null ? '○' : ok ? '✓' : '✗'} {children}
    </span>
  )
}

export function ExtLink({ href, children, mono }: { href: string; children: ReactNode; mono?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={`link-underline text-w100 ${mono ? 'font-mono' : ''}`} style={{ textUnderlineOffset: 4 }}>
      {children}
    </a>
  )
}

export const short = (s?: string | null, n = 8) => (s ? (s.length > n * 2 + 2 ? `${s.slice(0, n)}…${s.slice(-6)}` : s) : '—')
