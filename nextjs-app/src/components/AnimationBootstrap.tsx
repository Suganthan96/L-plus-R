'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'

export default function AnimationBootstrap() {
  const pathname = usePathname()
  useEffect(() => {
    // The landing animations expect the landing page's markup; other routes would crash them.
    if (pathname !== '/') return
    const coarse = window.matchMedia('(pointer: coarse)').matches
    let lenis: Lenis | null = null
    let rafId = 0
    if (!coarse) {
      // Same settings as the original page.
      lenis = new Lenis({
        duration: 1,
        easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
      })
      ;(window as any).__S26_LENIS__ = lenis
      const loop = (time: number) => {
        lenis!.raf(time)
        rafId = requestAnimationFrame(loop)
      }
      rafId = requestAnimationFrame(loop)
    }

    const animScript = document.createElement('script')
    animScript.type = 'module'
    animScript.src = '/js/entry-animations.mjs'
    document.head.appendChild(animScript)

    return () => {
      cancelAnimationFrame(rafId)
      lenis?.destroy()
      animScript.remove()
    }
  }, [pathname])

  return null
}
