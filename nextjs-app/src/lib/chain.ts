'use client'
import { useEffect, useState } from 'react'

export type Chain = 'hedera' | 'tachi'
const KEY = 'lpr.chain'
const EVENT = 'lpr-chain'

export function getChain(): Chain {
  if (typeof window === 'undefined') return 'hedera'
  const q = new URLSearchParams(window.location.search).get('chain')
  if (q === 'hedera' || q === 'tachi') return q
  return (localStorage.getItem(KEY) as Chain) === 'tachi' ? 'tachi' : 'hedera'
}

export function setChain(c: Chain) {
  localStorage.setItem(KEY, c)
  const url = new URL(window.location.href)
  url.searchParams.set('chain', c)
  window.history.replaceState(null, '', url)
  window.dispatchEvent(new CustomEvent(EVENT, { detail: c }))
}

/** Selected network, shared by the header switcher and every page. */
export function useChain(): Chain {
  const [c, setC] = useState<Chain>('hedera')
  useEffect(() => {
    setC(getChain())
    const on = (e: Event) => setC((e as CustomEvent<Chain>).detail)
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return c
}
