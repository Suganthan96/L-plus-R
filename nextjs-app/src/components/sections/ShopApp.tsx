export default function ShopApp() {
  return (
    <section id="shop-app" data-section-key="shop-app" tabIndex={-1} className="relative outline-none">
      <span hidden />
      <div className="relative min-h-[100svh] py-100 flex items-center box-border pointer-events-none">
        <div data-section-anchor="true" className="w-full max-w-content-lg xl:max-w-content mx-auto px-16 sm:px-30 md:px-32">
          <h2 className="t2 lg:t1 text-w100 text-left">
            Always on
          </h2>
          <div className="grid grid-cols-6 md:grid-cols-12 gap-x-grid-gutter sm:gap-x-grid-gutter-sm">
            <div className="section-hero-subhead invisible min-h-[1lh] col-span-6 sm:col-span-5 md:col-span-9 mt-24 sm:mt-40 md:mt-56 lg:mt-64 xl:mt-64" />
          </div>
        </div>
      </div>
      <div className="relative isolate z-1 text-white pointer-events-auto" data-nav-trigger="true">
        <div className="relative z-1">
          <div className="pb-64 md:pb-96">
            <div data-section-handle="shop-app" className="last:pb-0">
              <section className="relative pt-24" data-component-extra-section-handle="shop-app">
                <div className="">
                  <div className="flex flex-col">
                    <div className="flex flex-col gap-40">
                      <article className="flex flex-col col-span-full" id="personalized-search-in-the-shop-app" data-component-name="product" data-component-extra-product-handle="personalized-search-in-the-shop-app" aria-labelledby="_R_batbut35_">
                        <div className="gap-y-12 content-container grid grid-cols-1 md:grid-cols-12 gap-x-grid-gutter md:gap-x-grid-gutter-sm md:py-48 pb-32 pt-52 scroll-reveal-trigger">
                          <h3 className="scroll-reveal t3 md:col-span-7 xl:col-span-5 text-w100" id="_R_batbut35_">
                            Watching 24/7 — even when the app is closed
                          </h3>
                          <div className="flex flex-col gap-16 scroll-reveal [--scroll-reveal-index:1] md:pt-12 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9 xl:col-span-3 xl:col-start-10 pt-20">
                            <div className="rich-text text-theme-body t5">
                              <p>
                                The agents live on an always-on server, not in the browser. They keep watching when the PWA is closed, when the phone is off, and when you're asleep.
                                No free-tier sleep. The server is always running.
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-16">
                              <a className="[text-box:normal] t5 text-theme-link visited:text-theme-link link-underline focus-visible:ring-1 focus-visible:ring-theme-focus-ring outline-none self-start" data-component-name="cta-title-link" data-component-extra-is-auth="false" href="#" aria-label="About the architecture, Watching 24/7 — even when the app is closed">
                                About the architecture
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    </div>
                    <div className="content-container md:pb-0 mt-40 md:mt-56 pb-32 sm:pb-64">
                      <div className="grid grid-cols-6 md:grid-cols-12 gap-x-grid-gutter sm:gap-x-grid-gutter-sm gap-y-44 md:gap-y-40 hover-grid">
                      </div>
                    </div>
                    <div className="content-container md:pt-32 md:pb-0 md:mt-56">
                      <div className="text-card-grid grid grid-cols-6 md:grid-cols-12 gap-x-grid-gutter sm:gap-x-grid-gutter-sm gap-y-48 md:gap-y-64 pt-40 md:pt-0 border-t border-w10 md:border-t-0">
                        <article className="grid grid-cols-subgrid content-start gap-y-16 col-span-6 sm:col-span-3 md:col-span-4 scroll-reveal-trigger [--scroll-reveal-index:0] md:[--scroll-reveal-index:0]" id="demand-and-inventory-alerts-on-shop-product-pages" data-component-name="product" data-component-extra-product-handle="demand-and-inventory-alerts-on-shop-product-pages" aria-labelledby="_R_fatbut35_">
                          <div className="gap-y-12 col-span-full flex flex-col scroll-reveal">
                            <h3 className="text-theme-heading t5" id="_R_fatbut35_">
                              Best on Mac and Android
                            </h3>
                            <div className="flex flex-col gap-12">
                              <div className="rich-text text-theme-body t5">
                                <p>
                                  iOS limits background audio and push, so earbud taps and voice approvals are most reliable on Mac or Android. The on-screen buttons work on any device.
                                  
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="content-container pointer-events-none absolute inset-x-0 bottom-0 z-20 translate-y-[calc(100%+16px)]">
                  <button type="button" className="relative z-20 block w-fit rounded-full bg-w100 px-16 py-8 t5 text-b100 opacity-0 pointer-events-none transition-opacity duration-150 outline-none focus:pointer-events-auto focus:opacity-100 focus-visible:ring-1 focus-visible:ring-theme-focus-ring focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2">
                    Back to navigation
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
