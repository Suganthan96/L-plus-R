'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

/** Minimal SVG earbud shape */
function EarbudSVG({ flip = false, color = '#a78bfa' }: { flip?: boolean; color?: string }) {
  return (
    <svg
      viewBox="0 0 80 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        width: '100%',
        height: '100%',
        transform: flip ? 'scaleX(-1)' : undefined,
        animation: flip ? 'float-offset 4s ease-in-out infinite' : 'float 4s ease-in-out infinite',
      }}
    >
      {/* Shell */}
      <ellipse cx="40" cy="52" rx="30" ry="38" fill={color + '18'} stroke={color} strokeWidth="1.5" />
      {/* Stem */}
      <rect x="34" y="82" width="12" height="32" rx="6" fill={color + '28'} stroke={color} strokeWidth="1.2" />
      {/* Inner circle — speaker */}
      <circle cx="40" cy="46" r="12" fill={color + '30'} stroke={color} strokeWidth="1" />
      <circle cx="40" cy="46" r="5" fill={color + '60'} />
      {/* Touch dot */}
      <circle cx="52" cy="34" r="3" fill={color + '80'} style={{ animation: `dot-pulse 2.5s ease-in-out infinite ${flip ? '.8s' : '0s'}` }} />
    </svg>
  );
}

const NAV_LINKS = ['Agents', 'Earbuds', 'DeFi', 'Hedera', 'Bitcoin', 'ENS', 'Guardrails'];

export default function LPRHero() {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add('visible'); } });
    }, { threshold: 0.1 });
    els.forEach(el => io.observe(el));
    // Hero items visible immediately
    document.querySelectorAll('.hero-reveal').forEach(el => el.classList.add('visible'));
    return () => io.disconnect();
  }, []);

  return (
    <section id="hero" style={{
      minHeight: '100svh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 24px 60px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Glow blobs */}
      <div aria-hidden="true" style={{
        position: 'absolute',
        top: '20%',
        left: '15%',
        width: 400,
        height: 400,
        background: 'radial-gradient(circle, rgba(167,139,250,.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div aria-hidden="true" style={{
        position: 'absolute',
        top: '25%',
        right: '12%',
        width: 350,
        height: 350,
        background: 'radial-gradient(circle, rgba(125,211,252,.10) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Earbuds */}
      <div className="hero-reveal reveal" style={{
        display: 'flex',
        gap: 'clamp(16px, 6vw, 80px)',
        alignItems: 'flex-end',
        height: 'clamp(120px, 20vw, 200px)',
        marginBottom: 48,
      }}>
        <div style={{ width: 'clamp(60px, 10vw, 100px)', height: '100%' }}>
          <EarbudSVG color="#a78bfa" />
        </div>
        <div style={{ width: 'clamp(60px, 10vw, 100px)', height: '100%' }}>
          <EarbudSVG color="#7dd3fc" flip />
        </div>
      </div>

      {/* Wordmark */}
      <div className="hero-reveal reveal reveal-1" style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{
          fontSize: 'clamp(48px, 10vw, 96px)',
          fontWeight: 200,
          letterSpacing: '-.04em',
          lineHeight: 1,
          color: '#fff',
        }}>
          <span style={{ color: '#a78bfa' }}>L</span>
          <span style={{ color: 'rgba(255,255,255,.2)', margin: '0 .08em' }}>+</span>
          <span style={{ color: '#7dd3fc' }}>R</span>
        </h1>
        <div style={{
          fontSize: 'clamp(13px, 1.6vw, 16px)',
          color: 'rgba(255,255,255,.4)',
          letterSpacing: '.25em',
          textTransform: 'uppercase',
          marginTop: 10,
          fontWeight: 400,
        }}>
          DeFi Guardian
        </div>
      </div>

      {/* Subtitle */}
      <p className="hero-reveal reveal reveal-2" style={{
        fontSize: 'clamp(14px, 1.8vw, 17px)',
        color: 'rgba(255,255,255,.45)',
        textAlign: 'center',
        maxWidth: 480,
        lineHeight: 1.7,
        marginBottom: 40,
      }}>
        Two AI agents in your earbuds. One proposes, one vetoes.
        <br />Your on-chain positions stay safe — 24 / 7.
      </p>

      {/* CTA */}
      <div className="hero-reveal reveal reveal-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 60 }}>
        <Link href="/dashboard" style={{
          padding: '12px 28px',
          background: 'rgba(167,139,250,.15)',
          border: '1px solid rgba(167,139,250,.4)',
          borderRadius: 10,
          color: '#a78bfa',
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: '.03em',
          transition: 'background .15s',
        }}>
          Open Dashboard →
        </Link>
        <a href="https://github.com/yourusername/L-plus-R" style={{
          padding: '12px 28px',
          background: 'transparent',
          border: '1px solid rgba(255,255,255,.12)',
          borderRadius: 10,
          color: 'rgba(255,255,255,.5)',
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: '.03em',
        }}>
          GitHub
        </a>
      </div>

      {/* Bottom nav */}
      <nav className="hero-reveal reveal reveal-4" style={{
        display: 'flex',
        gap: 'clamp(10px, 2vw, 24px)',
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}>
        {NAV_LINKS.map(label => (
          <a
            key={label}
            href={`#${label.toLowerCase()}`}
            style={{
              fontSize: 11,
              color: 'rgba(255,255,255,.3)',
              letterSpacing: '.1em',
              textTransform: 'uppercase',
              fontWeight: 500,
              transition: 'color .15s',
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </section>
  );
}
