export default function Header() {
  return (
    <header className="antialiased relative transition-[background-color] navDark bg-transparent text-g1 duration-0 [&_.back-to-top]:transition-colors [&_.back-to-top]:duration-300 max-[430px]:[html[lang=&quot;fr&quot;]_&_a[data-component-name=&quot;start-free-trial&quot;]]:w-115!">
      <nav className="max-w-1680 flex items-center mx-auto px-10 global-sm:px-20 py-10 global-lg:px-12 global-lg:py-8 h-60 global-lg:h-50">
        <a className="-translate-y-full absolute z-10 flex h-full px-20 items-center no-underline rounded-t-none top-0 transition-all focus-visible:translate-y-0 focus-ring bg-g1 text-g7" href="#agentic">
          Skip to main content
        </a>
        <h1 className="global-lg:motion-safe:-translate-y-full global-lg:motion-safe:opacity-0 global-lg:motion-safe:animate-nav-item-in ease-out-cubic">
          <a className="focus-ring py-5 flex gap-8 items-center rounded-[4px] no-underline text-label-1 back-to-top" data-scroll-to-top="true" href="#" data-discover="true">
            <svg className="size-24 global-lg:size-18" width="18" height="19" fill="none" viewBox="0 0 18 19" xmlns="http://www.w3.org/2000/svg">
              <path fill="currentColor" d="m11.975 2.421-.54.167a3.775 3.775 0 0 0-.258-.634C10.796 1.226 10.237.84 9.56.84h-.002c-.047 0-.093.004-.14.009a1.124 1.124 0 0 0-.061-.07C9.062.463 8.684.309 8.232.322 7.359.348 6.49.978 5.785 2.098c-.496.787-.873 1.778-.98 2.543l-1.719.532c-.506.16-.522.175-.588.651-.05.362-1.373 10.598-1.373 10.598l10.983 1.9V2.399a.67.67 0 0 0-.133.022Zm-2.536.785-1.852.574c.18-.686.518-1.369.935-1.815.156-.167.373-.352.63-.458.24.504.293 1.217.287 1.7ZM8.25.903a.886.886 0 0 1 .525.139 2.531 2.531 0 0 0-.678.527c-.555.595-.98 1.519-1.149 2.41l-1.521.47C5.727 3.048 6.903.943 8.25.904ZM6.551 8.891c.06.935 2.517 1.139 2.655 3.328.109 1.721-.913 2.899-2.386 2.992-1.767.111-2.74-.93-2.74-.93l.374-1.594s.98.739 1.763.69c.512-.033.695-.45.677-.743-.077-1.22-2.078-1.148-2.205-3.15-.106-1.685 1-3.393 3.442-3.547.942-.059 1.423.181 1.423.181l-.559 2.089s-.623-.283-1.36-.237c-1.083.067-1.095.75-1.084.921Zm3.468-5.864c-.006-.442-.059-1.057-.265-1.589.662.126.989.875 1.126 1.322l-.86.267ZM12.47 18.278l4.557-1.133S15.065 3.882 15.053 3.791a.174.174 0 0 0-.158-.147c-.066-.005-1.348-.025-1.348-.025s-.782-.76-1.075-1.047v15.706h-.001Z" />
            </svg>
            <span>
                L+R
              </span>
          </a>
        </h1>
        <ul className="hidden global-lg:flex grow ml-40 gap-24 items-center" data-section-name="global-nav">
          <li className="global-lg:motion-safe:-translate-y-full global-lg:motion-safe:opacity-0 global-lg:motion-safe:animate-nav-item-in ease-out-cubic">
            <div className="all-editions-dropdown-picker relative">
              <button type="button" className="navButton text-label-1 [&>.icon]:transition-colors [&>.icon]:duration-300!" aria-expanded="false" aria-controls="all-editions-dropdown-expandable-section" data-component-name="all-editions-dropdown" id="all-editions-dropdown-button">
                Editions
                <span className="icon inline-block bg-current text-g1 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-shrevon-down.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
              </button>
              <button className="fixed size-screen inset-0 bg-g7 global-lg:hidden transition-opacity duration-300 z-10 focus-ring hidden opacity-0 pointer-events-none" aria-hidden="true">
                <span className="sr-only">
                  Dismiss
                </span>
              </button>
              <ul className="mt-8 group pointer-events-none invisible opacity-0 delay-0 global-lg:-translate-y-10 translate-y-50 fixed global-lg:absolute left-0 bottom-0 global-lg:bottom-auto w-full global-lg:w-220 rounded-t-[4px] global-lg:rounded-b-[4px] shadow transition-[opacity,visibility,translate] duration-300 motion-reduce:transition-none bg-white" id="all-editions-dropdown-expandable-section" aria-labelledby="all-editions-dropdown-button" aria-hidden="true">
                <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                  <a aria-label="Fall ’26" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10" data-component-name="cta-link" href="#">
                    <div className="flex gap-10 items-center" data-nosnippet="true">
                      <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/brochure2/6d65c49783ba5b195dff711092e418c3.png" />
                      <div className="items-center gap-8">
                        <p className="text-label-2 text-g7">
                          Fall ’26
                        </p>
                        <p className="text-label-3 text-g5">
                          Smartest DeFi Agent
                        </p>
                      </div>
                    </div>
                  </a>
                </li>
                <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                  <span aria-current="page" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10">
                    <div className="flex gap-10 items-center" data-nosnippet="true">
                      <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/files/fav_180.png" />
                      <div className="items-center gap-8">
                        <p className="text-label-2 text-g7">
                          Spring ’26
                        </p>
                        <p className="text-label-3 text-g5">
                          Everywhere
                        </p>
                      </div>
                    </div>
                  </span>
                </li>
                <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                  <a aria-label="Winter ’26" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10" data-component-name="cta-link" href="#">
                    <div className="flex gap-10 items-center" data-nosnippet="true">
                      <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/files/favicon_256.png" />
                      <div className="items-center gap-8">
                        <p className="text-label-2 text-g7">
                          Winter ’26
                        </p>
                        <p className="text-label-3 text-g5">
                          Bitcoin DeFi
                        </p>
                      </div>
                    </div>
                  </a>
                </li>
                <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                  <a aria-label="Summer ’25" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10" data-component-name="cta-link" href="#">
                    <div className="flex gap-10 items-center" data-nosnippet="true">
                      <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/files/summer2025.svg" />
                      <div className="items-center gap-8">
                        <p className="text-label-2 text-g7">
                          Summer ’25
                        </p>
                        <p className="text-label-3 text-g5">
                          Agentic Markets
                        </p>
                      </div>
                    </div>
                  </a>
                </li>
                <li className="relative hover:bg-g2 hover:last-of-type:rounded-b-[4px]">
                  <a aria-label="View all sponsors" className="focus-ring flex link2 p-15 text-d1 gap-10 no-underline items-center justify-center" data-component-name="view-all-editions-link" href="#">
                    <span className="flex items-center gap-4 text-g7 text-label-1">
                      View all sponsors
                      <span className="icon inline-block bg-current text-g7 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-arrow-diagonal.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </li>
          <li className="global-lg:motion-safe:-translate-y-full global-lg:motion-safe:opacity-0 global-lg:motion-safe:animate-nav-item-in ease-out-cubic grow">
            <button className="fixed size-screen inset-0 bg-g7 global-lg:hidden transition-opacity duration-300 z-10 focus-ring hidden opacity-0 pointer-events-none" aria-hidden="true">
              <span className="sr-only">
                Dismiss
              </span>
            </button>
            <div className="is-inside-search global-lg:grow global-lg:relative global-xl:max-w-640 global-lg:mr-20 border-g6" data-section-name="search">
              <button type="button" className="navButton text-label-1 [&>.icon]:transition-colors [&>.icon]:duration-300!" data-component-name="open" tabIndex={0}>
                Search
                <span className="icon inline-block bg-current text-g1 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-search.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
              </button>
              <form method="get" className="absolute w-full left-0 z-10 bottom-0 h-[calc(100dvh-10rem)] global-lg:bottom-auto global-lg:h-auto global-lg:-top-6 global-lg:rounded-[4px] pointer-events-none overflow-clip">
                <div className="inner w-full transition-transform duration-200 ease-out rounded-t-xl bg-g1 h-full pt-16 global-lg:rounded-none global-lg:h-auto global-lg:bg-transparent global-lg:p-0 translate-y-full global-lg:translate-y-0 global-lg:-translate-x-[101%] pointer-events-none">
                  <div className="is-inside-search bg-g2 flex items-center rounded-[4px] h-52 mx-16 global-lg:h-46 global-lg:m-0">
                    <input id="search" className="size-full px-16 focus:ring-0 active:ring-f1 border-none bg-transparent text-g7 text-label-2 focus-visible:outline-none" aria-label="Search" role="combobox" aria-activedescendant="" aria-autocomplete="list" aria-haspopup="listbox" aria-controls="predictive-search-results-container" aria-owns="predictive-search-results-container" aria-expanded="false" type="search" name="q" inert />
                    <span className="pointer-events-auto inline-flex items-center pl-16">
                      <button type="reset" className="text-label-4-uc h-24 px-8 bg-g3 text-g6 transition-opacity rounded-sm opacity-0" disabled>
                        Clear
                      </button>
                      <div className="h-28 w-1 bg-g3 ml-16" />
                      <button type="submit" className="is-inside-search size-32 mx-8 inline-flex items-center justify-center rounded-lg" aria-label="Search" disabled>
                        <span className="icon inline-block bg-current text-g4 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-search.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
                        <span className="sr-only">
                          Search
                        </span>
                      </button>
                    </span>
                  </div>
                </div>
              </form>
            </div>
          </li>
        </ul>
        <ul className="flex ml-auto gap-10 global-sm:gap-20 items-center">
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
                <li className="w-full">
                  <div className="all-editions-dropdown-picker relative">
                    <button type="button" className="mobileNavItem text-label-menu border-t border-g6" aria-expanded="false" aria-controls="mobile-all-editions-dropdown-expandable-section" data-component-name="all-editions-dropdown" id="mobile-all-editions-dropdown-button">
                      Editions
                      <span className="icon inline-block bg-current text-g1 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-shrevon-down.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
                    </button>
                    <button className="fixed size-screen inset-0 bg-g7 global-lg:hidden transition-opacity duration-300 z-10 focus-ring hidden opacity-0 pointer-events-none" aria-hidden="true">
                      <span className="sr-only">
                        Dismiss
                      </span>
                    </button>
                    <ul className="mt-8 group pointer-events-none invisible opacity-0 delay-0 global-lg:-translate-y-10 translate-y-50 fixed global-lg:absolute left-0 bottom-0 global-lg:bottom-auto w-full global-lg:w-220 rounded-t-[4px] global-lg:rounded-b-[4px] shadow transition-[opacity,visibility,translate] duration-300 motion-reduce:transition-none bg-white" id="mobile-all-editions-dropdown-expandable-section" aria-labelledby="mobile-all-editions-dropdown-button" aria-hidden="true">
                      <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                        <a aria-label="Fall ’26" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10" data-component-name="cta-link" href="#">
                          <div className="flex gap-10 items-center" data-nosnippet="true">
                            <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/brochure2/6d65c49783ba5b195dff711092e418c3.png" />
                            <div className="items-center gap-8">
                              <p className="text-label-2 text-g7">
                                Fall ’26
                              </p>
                              <p className="text-label-3 text-g5">
                                Smartest DeFi Agent
                              </p>
                            </div>
                          </div>
                        </a>
                      </li>
                      <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                        <span aria-current="page" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10">
                          <div className="flex gap-10 items-center" data-nosnippet="true">
                            <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/files/fav_180.png" />
                            <div className="items-center gap-8">
                              <p className="text-label-2 text-g7">
                                Spring ’26
                              </p>
                              <p className="text-label-3 text-g5">
                                Everywhere
                              </p>
                            </div>
                          </div>
                        </span>
                      </li>
                      <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                        <a aria-label="Winter ’26" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10" data-component-name="cta-link" href="#">
                          <div className="flex gap-10 items-center" data-nosnippet="true">
                            <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/files/favicon_256.png" />
                            <div className="items-center gap-8">
                              <p className="text-label-2 text-g7">
                                Winter ’26
                              </p>
                              <p className="text-label-3 text-g5">
                                Bitcoin DeFi
                              </p>
                            </div>
                          </div>
                        </a>
                      </li>
                      <li className="relative hover:bg-g2 hover:first-of-type:rounded-t-[4px] hover:last-of-type:rounded-b-[4px] border-b border-g3 last-of-type:border-none">
                        <a aria-label="Summer ’25" className="focus-ring flex link2 px-10 text-d1 gap-10 no-underline items-center py-7 first-of-type:pt-10 last-of-type:pt-10" data-component-name="cta-link" href="#">
                          <div className="flex gap-10 items-center" data-nosnippet="true">
                            <img data-nosnippet="true" alt="" aria-hidden="true" height="24" width="24" loading="lazy" src="/assets/files/summer2025.svg" />
                            <div className="items-center gap-8">
                              <p className="text-label-2 text-g7">
                                Summer ’25
                              </p>
                              <p className="text-label-3 text-g5">
                                Agentic Markets
                              </p>
                            </div>
                          </div>
                        </a>
                      </li>
                      <li className="relative hover:bg-g2 hover:last-of-type:rounded-b-[4px]">
                        <a aria-label="View all sponsors" className="focus-ring flex link2 p-15 text-d1 gap-10 no-underline items-center justify-center" data-component-name="view-all-editions-link" href="#">
                          <span className="flex items-center gap-4 text-g7 text-label-1">
                            View all sponsors
                            <span className="icon inline-block bg-current text-g7 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-arrow-diagonal.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
                          </span>
                        </a>
                      </li>
                    </ul>
                  </div>
                </li>
                <li className="w-full">
                  <button className="fixed size-screen inset-0 bg-g7 global-lg:hidden transition-opacity duration-300 z-10 focus-ring hidden opacity-0 pointer-events-none" aria-hidden="true">
                    <span className="sr-only">
                      Dismiss
                    </span>
                  </button>
                  <div className="is-inside-search global-lg:grow global-lg:relative global-xl:max-w-640 global-lg:mr-20 border-g6" data-section-name="search">
                    <button type="button" className="navButton text-label-1 [&>.icon]:transition-colors [&>.icon]:duration-300!" data-component-name="open" tabIndex={0}>
                      Search
                      <span className="icon inline-block bg-current text-g1 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-search.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
                    </button>
                    <form method="get" className="absolute w-full left-0 z-10 bottom-0 h-[calc(100dvh-10rem)] global-lg:bottom-auto global-lg:h-auto global-lg:-top-6 global-lg:rounded-[4px] pointer-events-none overflow-clip">
                      <div className="inner w-full transition-transform duration-200 ease-out rounded-t-xl bg-g1 h-full pt-16 global-lg:rounded-none global-lg:h-auto global-lg:bg-transparent global-lg:p-0 translate-y-full global-lg:translate-y-0 global-lg:-translate-x-[101%] pointer-events-none">
                        <div className="is-inside-search bg-g2 flex items-center rounded-[4px] h-52 mx-16 global-lg:h-46 global-lg:m-0">
                          <input id="search" className="size-full px-16 focus:ring-0 active:ring-f1 border-none bg-transparent text-g7 text-label-2 focus-visible:outline-none" aria-label="Search" role="combobox" aria-activedescendant="" aria-autocomplete="list" aria-haspopup="listbox" aria-controls="predictive-search-results-container" aria-owns="predictive-search-results-container" aria-expanded="false" type="search" name="q" inert />
                          <span className="pointer-events-auto inline-flex items-center pl-16">
                            <button type="reset" className="text-label-4-uc h-24 px-8 bg-g3 text-g6 transition-opacity rounded-sm opacity-0" disabled>
                              Clear
                            </button>
                            <div className="h-28 w-1 bg-g3 ml-16" />
                            <button type="submit" className="is-inside-search size-32 mx-8 inline-flex items-center justify-center rounded-lg" aria-label="Search" disabled>
                              <span className="icon inline-block bg-current text-g4 size-16" aria-hidden="true" style={{"--mask-url": "url(https://cdn.shopify.com/s/files/1/0842/2601/5254/files/global-16-search.svg?v=1715720958)", "maskSize": "contain"} as React.CSSProperties} />
                              <span className="sr-only">
                                Search
                              </span>
                            </button>
                          </span>
                        </div>
                      </div>
                    </form>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
