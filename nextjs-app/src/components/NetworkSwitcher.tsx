'use client'
import { setChain, useChain, type Chain } from '@/lib/chain'

const OPTIONS: { id: Chain; label: string; dot: string }[] = [
  { id: 'hedera', label: 'Hedera', dot: '#b9b4ff' },
  { id: 'tachi', label: 'Tachi', dot: '#f7931a' },
]

/** Hedera / Tachi switch for the header, styled like the landing's pill buttons. */
export default function NetworkSwitcher() {
  const chain = useChain()
  return (
    <div role="radiogroup" aria-label="Network" style={{
      display: 'inline-flex', padding: 3, borderRadius: 999, background: '#ffffff12',
      boxShadow: 'inset 0 0 0 1px #ffffff1f', gap: 2,
    }}>
      {OPTIONS.map((o) => {
        const on = chain === o.id
        return (
          <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => setChain(o.id)}
            className="text-label-1"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7, height: 28, padding: '0 12px', borderRadius: 999,
              border: 'none', cursor: 'pointer', background: on ? '#fff' : 'transparent', color: on ? '#000' : '#ffffffcc',
              transition: 'background .2s, color .2s', whiteSpace: 'nowrap',
            }}>
            <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: 999, background: o.dot }} />
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
