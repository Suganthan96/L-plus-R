'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ROUTES } from './routes'


const NAV_ITEM = 'global-lg:motion-safe:-translate-y-full global-lg:motion-safe:opacity-0 global-lg:motion-safe:animate-nav-item-in ease-out-cubic'

/** Desktop: sits in the landing header's global nav, styled like its other nav buttons. */
export function NavRoutes() {
  const path = usePathname()
  return (
    <>
      {ROUTES.map((r) => {
        const active = path === r.href
        return (
          <li key={r.href} className={NAV_ITEM}>
            <Link
              href={r.href}
              aria-current={active ? 'page' : undefined}
              className="navButton text-label-1 no-underline"
              style={{ opacity: active ? 1 : 0.7, textDecoration: active ? 'underline' : 'none', textUnderlineOffset: 6 }}
            >
              {r.label}
            </Link>
          </li>
        )
      })}
    </>
  )
}

/** Below the desktop breakpoint the burger menu only works on the landing page, so keep the routes visible. */
export function NavRoutesCompact() {
  const path = usePathname()
  return (
    <>
      {ROUTES.filter((r) => r.href !== path).map((r) => (
        <li key={r.href} className="block global-lg:hidden">
          <Link href={r.href} className="text-label-1 no-underline" style={{ color: 'inherit', opacity: 0.8 }}>
            {r.label}
          </Link>
        </li>
      ))}
    </>
  )
}
