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
            <svg className="size-24 global-lg:size-18" width="18" height="19" fill="none" viewBox="0 0 18 19" xmlns="http://www.w3.org/2000/svg">
              <path fill="currentColor" d="m11.975 2.421-.54.167a3.775 3.775 0 0 0-.258-.634C10.796 1.226 10.237.84 9.56.84h-.002c-.047 0-.093.004-.14.009a1.124 1.124 0 0 0-.061-.07C9.062.463 8.684.309 8.232.322 7.359.348 6.49.978 5.785 2.098c-.496.787-.873 1.778-.98 2.543l-1.719.532c-.506.16-.522.175-.588.651-.05.362-1.373 10.598-1.373 10.598l10.983 1.9V2.399a.67.67 0 0 0-.133.022Zm-2.536.785-1.852.574c.18-.686.518-1.369.935-1.815.156-.167.373-.352.63-.458.24.504.293 1.217.287 1.7ZM8.25.903a.886.886 0 0 1 .525.139 2.531 2.531 0 0 0-.678.527c-.555.595-.98 1.519-1.149 2.41l-1.521.47C5.727 3.048 6.903.943 8.25.904ZM6.551 8.891c.06.935 2.517 1.139 2.655 3.328.109 1.721-.913 2.899-2.386 2.992-1.767.111-2.74-.93-2.74-.93l.374-1.594s.98.739 1.763.69c.512-.033.695-.45.677-.743-.077-1.22-2.078-1.148-2.205-3.15-.106-1.685 1-3.393 3.442-3.547.942-.059 1.423.181 1.423.181l-.559 2.089s-.623-.283-1.36-.237c-1.083.067-1.095.75-1.084.921Zm3.468-5.864c-.006-.442-.059-1.057-.265-1.589.662.126.989.875 1.126 1.322l-.86.267ZM12.47 18.278l4.557-1.133S15.065 3.882 15.053 3.791a.174.174 0 0 0-.158-.147c-.066-.005-1.348-.025-1.348-.025s-.782-.76-1.075-1.047v15.706h-.001Z" />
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
