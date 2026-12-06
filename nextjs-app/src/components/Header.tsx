import Link from 'next/link';
import { NavRoutes, NavRoutesCompact } from './NavRoutes';
import { ROUTES } from './routes';
import NetworkSwitcher from './NetworkSwitcher';

export default function Header() {
  return (
    <header className="antialiased relative transition-[background-color] navDark bg-transparent text-g1 duration-0 [&_.back-to-top]:transition-colors [&_.back-to-top]:duration-300 max-[430px]:[html[lang=&quot;fr&quot;]_&_a[data-component-name=&quot;start-free-trial&quot;]]:w-115!">
      <nav className="max-w-1680 flex items-center mx-auto px-10 global-sm:px-20 py-10 global-lg:px-12 global-lg:py-8 h-60 global-lg:h-50">
        <a className="-translate-y-full absolute z-10 flex h-full px-20 items-center no-underline rounded-t-none top-0 transition-all focus-visible:translate-y-0 focus-ring bg-g1 text-g7" href="#agentic">
          Skip to main content
        </a>
        <h1 className="global-lg:motion-safe:-translate-y-full global-lg:motion-safe:opacity-0 global-lg:motion-safe:animate-nav-item-in ease-out-cubic">
          <a className="focus-ring py-5 flex gap-8 items-center rounded-[4px] no-underline text-label-1 back-to-top" data-scroll-to-top="true" href="/" data-discover="true">
            {/* L+R mark: two earbuds (Calliope left, Selene right) around one loan (the coin) */}
            <svg className="size-24 global-lg:size-22" width="22" height="22" fill="none" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <g fill="#b9b4ff"><circle cx="8" cy="11" r="4.6" /><path d="M5.2 13.6 3.9 25a1.6 1.6 0 0 0 3.15.45L8.9 14.6Z" /></g>
              <circle cx="10.4" cy="11" r="1.3" fill="#0a0a0a" />
              <g fill="#ffb3d9"><circle cx="24" cy="11" r="4.6" /><path d="M26.8 13.6 28.1 25a1.6 1.6 0 0 1-3.15.45L23.1 14.6Z" /></g>
              <circle cx="21.6" cy="11" r="1.3" fill="#0a0a0a" />
              <circle cx="16" cy="21" r="5" fill="#ffffff" />
              <circle cx="16" cy="21" r="3.1" stroke="#0a0a0a" strokeWidth="1.1" />
            </svg>
            <span>
                L+R
              </span>
          </a>
        </h1>
        <ul className="hidden global-lg:flex grow ml-40 gap-24 items-center" data-section-name="global-nav">
          <NavRoutes />
        </ul>
        <ul className="flex ml-auto gap-10 global-sm:gap-20 items-center">
          <li className="flex items-center">
            <NetworkSwitcher />
          </li>
          <NavRoutesCompact />
          <li data-section-name="global-nav" className="global-lg:motion-safe:-translate-y-full global-lg:motion-safe:opacity-0 global-lg:motion-safe:animate-nav-item-in ease-out-cubic">
            <a className="roundedButton text-label-1" href="#" data-component-name="start-free-trial">
              GitHub
            </a>
          </li>
          <li className="block global-lg:hidden" data-section-name="nav">
            <button type="button" className="inline-flex items-center" data-component-name="open" aria-expanded="false" aria-controls="mobile-menu" aria-label="Menu">
              <span className="icon inline-block bg-current text-g1 size-24" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-24-menu.svg?v=1715781039)", "maskSize": "contain"} as React.CSSProperties} />
            </button>
          </li>
        </ul>
        <div className="global-lg:hidden absolute top-60 left-0 w-full grid transition-[grid-template-rows] overflow-clip duration-300 ease-out items-start bg-transparent text-g1 grid-rows-[0fr]" id="mobile-menu">
          <div className="overflow-hidden transition-opacity duration-300">
            <div className="overflow-y-auto h-[calc(100dvh-60px)] no-scrollbar flex justify-between flex-col" data-lenis-prevent="true">
              <nav aria-label="Sections" className="py-40 px-16 sm:py-64 sm:px-32 t4">
                <div className="flex flex-col gap-24 sm:grid sm:grid-cols-2 sm:gap-x-32">
                  <ul className="flex flex-col gap-24">
                    <li className="border-b border-w10 pb-24 sm:last:border-b-0 sm:last:pb-0">
                      <a href="#agentic" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="agentic">
                        Agentic
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 sm:last:border-b-0 sm:last:pb-0">
                      <a href="#sidekick" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="sidekick">
                        Sidekick
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 sm:last:border-b-0 sm:last:pb-0">
                      <a href="#online" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="online">
                        Online
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 sm:last:border-b-0 sm:last:pb-0">
                      <a href="#retail" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="retail">
                        Retail
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 sm:last:border-b-0 sm:last:pb-0">
                      <a href="#marketing" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="marketing">
                        Marketing
                      </a>
                    </li>
                  </ul>
                  <ul className="flex flex-col gap-24">
                    <li className="border-b border-w10 pb-24 last:border-b-0 last:pb-0">
                      <a href="#operations" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="operations">
                        Operations
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 last:border-b-0 last:pb-0">
                      <a href="#shop-app" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="shop-app">
                        Shop app
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 last:border-b-0 last:pb-0">
                      <a href="#payments" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="payments">
                        Payments
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 last:border-b-0 last:pb-0">
                      <a href="#finance" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="finance">
                        Finance
                      </a>
                    </li>
                    <li className="border-b border-w10 pb-24 last:border-b-0 last:pb-0">
                      <a href="#developer" className="block no-underline hover:no-underline text-w90 hover:text-w90" data-component-name="menu-item-link" data-component-extra-section-handle="developer">
                        Developer
                      </a>
                    </li>
                  </ul>
                </div>
              </nav>
              <ul className="text-base flex flex-col items-start py-20" data-section-name="global-nav">
                {ROUTES.map((r) => (
                  <li key={r.href} className="w-full">
                    <Link href={r.href} className="mobileNavItem text-label-menu border-t border-g6 no-underline">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
