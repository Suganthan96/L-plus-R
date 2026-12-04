'use client'
import { useEffect, useId, useState, type CSSProperties } from 'react'

const SECTIONS = [
  { handle: 'agentic', label: 'Agents' },
  { handle: 'sidekick', label: 'Earbuds' },
  { handle: 'online', label: 'Hedera' },
  { handle: 'retail', label: 'Bitcoin' },
  { handle: 'marketing', label: 'ENS v2' },
  { handle: 'operations', label: 'Guardrails' },
  { handle: 'shop-app', label: 'Always on' },
  { handle: 'payments', label: 'How it works' },
  { handle: 'finance', label: 'Open source' },
  { handle: 'developer', label: 'Build' },
]

const ITEM_CLASS =
  'pill-item flex h-full w-full items-center px-12 t5 text-left no-underline text-b100 group outline-none focus-visible:ring-1 focus-visible:ring-theme-focus-ring focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2'

function SplitLabel({ text }: { text: string }) {
  const words = text.split(' ')
  let i = 0
  return (
    <span aria-hidden="true" className="split-text inline-flex flex-wrap whitespace-nowrap">
      {words.map((word, w) => {
        const chars = w < words.length - 1 ? `${word} ` : word
        return (
          <span key={w} className="inline-flex flex-nowrap">
            {[...chars].map((ch, c) => {
              const style = {
                '--show-char-delay': `${i * 24}ms`,
                '--hide-char-delay': `${i * 12}ms`,
              } as CSSProperties
              i++
              return (
                <span key={c} className="split-char inline-block whitespace-pre" style={style}>
                  {ch}
                </span>
              )
            })}
          </span>
        )
      })}
    </span>
  )
}

export default function PillNav() {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.handle))
    let raf = 0
    const update = () => {
      raf = 0
      const mid = window.innerHeight * 0.5
      let idx = 0
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= mid) idx = i
      })
      setActive(idx)
    }
    const onScroll = () => {
      raf ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const last = SECTIONS.length - 1

  return (
    <div
      data-merch-open="false"
      data-pill-open={open}
      className="pill-shell fixed bottom-0 left-1/2 z-50 px-8 pt-8 pb-10 hidden global-lg:block print:hidden"
      onMouseLeave={() => setOpen(false)}
    >
      <nav aria-label="Floating section navigation" className="pill relative grid w-190 content-end overflow-hidden text-b100">
        <button
          type="button"
          aria-controls={listId}
          aria-expanded={open}
          aria-label={`Open floating section navigation, current section ${SECTIONS[active].label}`}
          className="pill-summary relative flex h-35 w-full min-w-0 self-end appearance-none items-center justify-between gap-16 border-0 bg-transparent px-12 t5 text-b100 outline-none focus-visible:ring-1 focus-visible:ring-theme-focus-ring focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2"
          onClick={() => setOpen(true)}
          onMouseEnter={() => setOpen(true)}
        >
          <span aria-hidden="true" className="pill-summary-labels relative flex h-full min-w-0 flex-1 items-center overflow-hidden">
            {SECTIONS.map((s, i) => (
              <span key={s.handle} className="pill-summary-label absolute inset-0 flex h-full items-center" data-active={i === active}>
                <SplitLabel text={s.label} />
              </span>
            ))}
          </span>
          <span aria-hidden="true" className="flex flex-col gap-2 w-15 shrink-0">
            <span className="block w-full h-px bg-b100" />
            <span className="block w-full h-px bg-b100" />
            <span className="block w-full h-px bg-b100" />
          </span>
        </button>
        <div inert={!open} aria-hidden={!open} className="pill-list-row relative self-end min-h-0 overflow-hidden pointer-events-none">
          <ul id={listId} className="pill-list flex min-h-0 flex-col py-6">
            {SECTIONS.map((s, i) => (
              <li key={s.handle} className="h-24">
                <a
                  href={`#${s.handle}`}
                  data-component-name="menu-item-link"
                  data-component-extra-section-handle={s.handle}
                  style={{ '--idx': i, '--last': last } as CSSProperties}
                  className={ITEM_CLASS}
                  aria-current={i === active ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span
                    className={`pill-item-label relative inline-flex items-center text-trim-both motion-safe:transition-opacity motion-safe:duration-220 motion-safe:ease-snappy ${i === active ? 'opacity-100' : 'opacity-70'}`}
                  >
                    {s.label}
                    <span className="pill-item-underline pointer-events-none absolute inset-x-0 origin-left rounded-full bg-current" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  )
}
