export default function Developer() {
  return (
    <section id="developer" data-section-key="developer" tabIndex={-1} className="relative outline-none">
      <span hidden />
      <div className="relative min-h-[100svh] py-100 flex items-center box-border pointer-events-none">
        <div data-section-anchor="true" className="w-full max-w-content-lg xl:max-w-content mx-auto px-16 sm:px-30 md:px-32">
          <h2 className="t2 lg:t1 text-w100 text-left">
            Build
          </h2>
          <div className="grid grid-cols-6 md:grid-cols-12 gap-x-grid-gutter sm:gap-x-grid-gutter-sm">
            <div className="section-hero-subhead invisible min-h-[1lh] col-span-6 sm:col-span-5 md:col-span-9 mt-24 sm:mt-40 md:mt-56 lg:mt-64 xl:mt-64" />
          </div>
        </div>
      </div>
      <div className="relative isolate z-1 text-white pointer-events-auto" data-nav-trigger="true">
        <div className="relative z-1">
          <div className="pb-64 md:pb-96">
            <div data-section-handle="developer" className="last:pb-0">
              <section className="relative pt-24" data-component-extra-section-handle="developer">
                <div className="pb-32 md:pb-56 mb-64 sm:mb-56">
                  <div className="scroll-reveal-trigger content-container pt-32 md:pt-0">
                    <h3 className="scroll-reveal t5 text-w60 mt-0 md:mt-48 pb-24 md:pb-32 mb-24 border-b border-w10">
                      Stack
                    </h3>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex flex-col gap-40">
                      <article className="flex flex-col col-span-full" id="shopify-ai-toolkit-for-developers" data-component-name="product" data-component-extra-product-handle="shopify-ai-toolkit-for-developers" aria-labelledby="_R_matdet35_">
                        <div className="gap-y-12 content-container grid grid-cols-1 md:grid-cols-12 gap-x-grid-gutter md:gap-x-grid-gutter-sm md:py-48 pb-32 pt-32 scroll-reveal-trigger">
                          <h4 className="scroll-reveal t3 md:col-span-7 xl:col-span-5 text-w100" id="_R_matdet35_">
                            Run it yourself — testnet only, no real funds
                          </h4>
                          <div className="flex flex-col gap-16 scroll-reveal [--scroll-reveal-index:1] md:pt-12 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9 xl:col-span-3 xl:col-start-10 pt-16">
                            <div className="rich-text text-theme-body t5">
                              <p>
                                Clone the repo, fill in .env (Hedera ECDSA key, Groq key, Sepolia key, Tachi sats), run pnpm install, then pnpm dev. See README for step-by-step.
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-16">
                              <a className="[text-box:normal] t5 text-theme-link visited:text-theme-link link-underline focus-visible:ring-1 focus-visible:ring-theme-focus-ring outline-none self-start" data-component-name="cta-title-link" data-component-extra-is-auth="false" href="#" aria-label="Clone the repo, Run it yourself — testnet only, no real funds">
                                Clone the repo
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    </div>
                    <div className="content-container md:pb-0 mt-40 md:mt-56 pb-64">
                      <div className="grid grid-cols-6 md:grid-cols-12 gap-x-grid-gutter sm:gap-x-grid-gutter-sm gap-y-44 md:gap-y-40 hover-grid">
                        <article className="grid grid-cols-subgrid content-start gap-y-16 col-span-6 sm:col-span-3 md:col-span-6 scroll-reveal-trigger [--scroll-reveal-index:0] md:[--scroll-reveal-index:0]" id="redesigned-webhook-architecture" data-component-name="product" data-component-extra-product-handle="redesigned-webhook-architecture" aria-labelledby="_R_qatdet35_">
                          <div className="col-span-full">
                            <div className="media-wrapper relative overflow-hidden aspect-4/3">
                              <div className="video-content w-full size-full">
                                <div className="relative w-full max-w-full animate-show-media h-full">
                                  <img alt="Structured HCS audit entry: FALLBACK_EXECUTED with proposal, verdict and on-chain references" decoding="async" height="75.02027575020276" loading="lazy" sizes="(min-width: 1920px) 840px, (min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw" src="/shots/d32-audit.jpg" width="100" className="absolute left-0 top-0 size-full block object-cover object-left-top" draggable="false" style={{"width": "100%", "aspectRatio": "1233/925"} as React.CSSProperties} />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="gap-y-12 col-span-full flex flex-col scroll-reveal xl:col-span-4">
                            <h4 className="text-theme-heading t5" id="_R_qatdet35_">
                              <a className="relative link-underline text-theme-link visited:text-theme-link outline-none ring-offset-1 focus-visible:ring-1 focus-visible:ring-theme-focus-ring [text-box:normal] t5 text-left" data-component-name="cta-title-link" data-tooltip="Read dev docs" aria-describedby="_R_1kqatdet35_" data-component-extra-is-auth="false" href="#">
                                Hedera testnet setup
                              </a>
                              <span id="_R_1kqatdet35_" hidden>
                                Read dev docs
                              </span>
                            </h4>
                            <div className="flex flex-col gap-12">
                              <div className="rich-text text-theme-body t5">
                                <p>
                                  Create an ECDSA testnet account (ED25519 accounts don't work over JSON-RPC). Get HBAR from the faucet. Associate USDC and WHBAR. Open a Bonzo loan near its limit.
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                        <article className="grid grid-cols-subgrid content-start gap-y-16 col-span-6 sm:col-span-3 md:col-span-6 scroll-reveal-trigger [--scroll-reveal-index:0] sm:[--scroll-reveal-index:1] md:[--scroll-reveal-index:1]" id="graphql-and-bulk-operations-from-the-cli" data-component-name="product" data-component-extra-product-handle="graphql-and-bulk-operations-from-the-cli" aria-labelledby="_R_1aatdet35_">
                          <div className="col-span-full">
                            <div className="media-wrapper relative overflow-hidden aspect-4/3">
                              <div className="video-content w-full size-full">
                                <div className="relative w-full max-w-full animate-show-media h-full">
                                  <img alt="Hedera Consensus Service audit log of every agent decision" decoding="async" height="75.02027575020276" loading="lazy" sizes="(min-width: 1920px) 840px, (min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw" src="/shots/dash-audit.jpg" width="100" className="absolute left-0 top-0 size-full block object-cover object-left-top" draggable="false" style={{"width": "100%", "aspectRatio": "1233/925"} as React.CSSProperties} />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="gap-y-12 col-span-full flex flex-col scroll-reveal xl:col-span-4">
                            <h4 className="text-theme-heading t5" id="_R_1aatdet35_">
                              <a className="relative link-underline text-theme-link visited:text-theme-link outline-none ring-offset-1 focus-visible:ring-1 focus-visible:ring-theme-focus-ring [text-box:normal] t5 text-left" data-component-name="cta-title-link" data-tooltip="Learn more" aria-describedby="_R_1laatdet35_" data-component-extra-is-auth="false" href="#">
                                Tachi signet setup
                              </a>
                              <span id="_R_1laatdet35_" hidden>
                                Learn more
                              </span>
                            </h4>
                            <div className="flex flex-col gap-12">
                              <div className="rich-text text-theme-body t5">
                                <p>
                                  Get sats from the Tachi faucet. Deploy GuardianGuard + BtcLoanVault with the Tachi SDK (max 1M gas per tx). Run evmCall simulation before every send.
                                  <a className="relative link-underline visited:text-theme-link outline-none ring-offset-1 focus-visible:ring-1 focus-visible:ring-theme-focus-ring text-w70 hover:text-w100 transition-colors [--color-link-underline-hover:var(--color-link-underline)]" data-component-name="cta-inline-link" data-component-extra-handle="graphql-and-bulk-operations-from-the-cli" data-tooltip="Learn more" aria-describedby="_R_2mlaatdet35_" href="#">
                                    
                                  </a>
                                  <span id="_R_2mlaatdet35_" hidden>
                                    Learn more
                                  </span>
                                  , with automatic auth and built-in status tracking.
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                        <article className="grid grid-cols-subgrid content-start gap-y-16 col-span-6 sm:col-span-3 md:col-span-4 scroll-reveal-trigger [--scroll-reveal-index:0] md:[--scroll-reveal-index:0]" id="all-partner-stores-in-dev-dashboard" data-component-name="product" data-component-extra-product-handle="all-partner-stores-in-dev-dashboard" aria-labelledby="_R_1qatdet35_">
                          <div className="col-span-full">
                            <div className="media-wrapper relative overflow-hidden aspect-4/3">
                              <div className="video-content w-full size-full">
                                <div className="relative w-full max-w-full animate-show-media h-full">
                                  <img alt="ENSv2 identity on Sepolia: guardian.policy, agent records and signed consent" decoding="async" height="75" loading="lazy" sizes="(min-width: 1920px) 560px, (min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" src="/shots/dash-ens.jpg" width="100" className="absolute left-0 top-0 size-full block object-cover object-left-top" draggable="false" style={{"width": "100%", "aspectRatio": "800/600"} as React.CSSProperties} />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="gap-y-12 col-span-full flex flex-col scroll-reveal">
                            <h4 className="text-theme-heading t5" id="_R_1qatdet35_">
                              <a className="relative link-underline text-theme-link visited:text-theme-link outline-none ring-offset-1 focus-visible:ring-1 focus-visible:ring-theme-focus-ring [text-box:normal] t5 text-left" data-component-name="cta-title-link" data-tooltip="Read article" aria-describedby="_R_1lqatdet35_" data-component-extra-is-auth="false" href="#">
                                ENS v2 setup
                              </a>
                              <span id="_R_1lqatdet35_" hidden>
                                Read article
                              </span>
                            </h4>
                            <div className="flex flex-col gap-12">
                              <div className="rich-text text-theme-body t5">
                                <p>
                                  Register &lt;root&gt;.eth on Sepolia. Create UserRegistry via setSubregistry. Register calliope and selene subnames. Set ENSIP-25 to 28 records with viem.
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                        <article className="grid grid-cols-subgrid content-start gap-y-16 col-span-6 sm:col-span-3 md:col-span-4 scroll-reveal-trigger [--scroll-reveal-index:0] sm:[--scroll-reveal-index:1] md:[--scroll-reveal-index:1]" id="app-events-api" data-component-name="product" data-component-extra-product-handle="app-events-api" aria-labelledby="_R_2aatdet35_">
                          <div className="col-span-full">
                            <div className="media-wrapper relative overflow-hidden aspect-4/3">
                              <div className="video-content w-full size-full">
                                <div className="relative w-full max-w-full animate-show-media h-full">
                                  <img alt="Signed ENS records for decision 32 with verified agent signatures" decoding="async" height="75" loading="lazy" sizes="(min-width: 1920px) 560px, (min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" src="/shots/d32-evidence.jpg" width="100" className="absolute left-0 top-0 size-full block object-cover object-left-top" draggable="false" style={{"width": "100%", "aspectRatio": "800/600"} as React.CSSProperties} />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="gap-y-12 col-span-full flex flex-col scroll-reveal">
                            <h4 className="text-theme-heading t5" id="_R_2aatdet35_">
                              <a className="relative link-underline text-theme-link visited:text-theme-link outline-none ring-offset-1 focus-visible:ring-1 focus-visible:ring-theme-focus-ring [text-box:normal] t5 text-left" data-component-name="cta-title-link" data-tooltip="Read article" aria-describedby="_R_1maatdet35_" data-component-extra-is-auth="false" href="#">
                                Agent server
                              </a>
                              <span id="_R_1maatdet35_" hidden>
                                Read article
                              </span>
                            </h4>
                            <div className="flex flex-col gap-12">
                              <div className="rich-text text-theme-body t5">
                                <p>
                                  Send events happening in your app to L+R, then monitor and manage your app’s performance in the Dev Dashboard.
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    </div>
                    <div className="content-container md:pt-32 md:pb-0 md:mt-56">
                      <div className="text-card-grid grid grid-cols-6 md:grid-cols-12 gap-x-grid-gutter sm:gap-x-grid-gutter-sm gap-y-48 md:gap-y-64 pt-40 md:pt-0 border-t border-w10 md:border-t-0">
                        <article className="grid grid-cols-subgrid content-start gap-y-16 col-span-6 sm:col-span-3 md:col-span-4 scroll-reveal-trigger [--scroll-reveal-index:0] md:[--scroll-reveal-index:0]" id="revamped-polaris-docs" data-component-name="product" data-component-extra-product-handle="revamped-polaris-docs" aria-labelledby="_R_uatdet35_">
                          <div className="gap-y-12 col-span-full flex flex-col scroll-reveal">
                            <h4 className="text-theme-heading t5" id="_R_uatdet35_">
                              <a className="relative link-underline text-theme-link visited:text-theme-link outline-none ring-offset-1 focus-visible:ring-1 focus-visible:ring-theme-focus-ring [text-box:normal] t5 text-left" data-component-name="cta-title-link" data-tooltip="Read dev docs" aria-describedby="_R_6guatdet35_" data-component-extra-is-auth="false" href="#">
                                Demo video
                              </a>
                              <span id="_R_6guatdet35_" hidden>
                                Read dev docs
                              </span>
                            </h4>
                            <div className="flex flex-col gap-12">
                              <div className="rich-text text-theme-body t5">
                                <p>
                                  One video under 5 minutes: rescue with user present, price manipulation caught, user asleep (timer fires), Bitcoin loan rescue on Tachi, wrong-voice rejection, proof tour.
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
