import React from "react";

export const AboutSection: React.FC = () => {
  return (
    <section
      className="relative w-full py-28 px-4 sm:px-6 lg:px-8 bg-[#07090E] text-slate-100 font-sans border-y border-slate-800/40 overflow-hidden"
      id="about">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[350px] bg-gradient-to-b from-indigo-500/5 via-emerald-500/5 to-transparent pointer-events-none blur-3xl" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 pb-8 border-b border-slate-800/60">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
              <span>THE AUCTION ENGINE</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
              Engineered for absolute trust. <br />
              <span className="text-slate-400 font-normal">
                Built for seamless trading.
              </span>
            </h2>
          </div>

          <p className="text-sm text-slate-400 max-w-md leading-relaxed font-normal">
            We removed the friction from traditional auctions. Experience
            instant live bids, zero price delays, and end-to-end buyer
            protection on every deal.
          </p>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Feature 1: Real-Time Bidding Speed */}
          <div className="group rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 p-8 backdrop-blur-xl transition-all duration-300 hover:border-slate-700/90 flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit mb-6 border border-indigo-500/20">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>

              <h3 className="text-base font-bold text-white mb-2">
                Instant Bid Sync
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Bids are processed instantly as they happen. No page refreshes
                or lagging timers during the crucial final seconds of an
                auction.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>SYNC SPEED</span>
              <span className="text-indigo-400 font-semibold">INSTANT</span>
            </div>
          </div>

          {/* Feature 2: High Security & Escrow */}
          <div className="group rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 p-8 backdrop-blur-xl transition-all duration-300 hover:border-slate-700/90 flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit mb-6 border border-emerald-500/20">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>

              <h3 className="text-base font-bold text-white mb-2">
                Bank-Grade Protection
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Every transaction is backed by secure settlement protection and
                verified user identities to ensure complete peace of mind.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>PROTECTION</span>
              <span className="text-emerald-400 font-semibold">
                ESCROW SECURED
              </span>
            </div>
          </div>

          {/* Feature 3: Verified Integrity */}
          <div className="group rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 p-8 backdrop-blur-xl transition-all duration-300 hover:border-slate-700/90 flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-xl bg-slate-800/80 text-slate-300 w-fit mb-6 border border-slate-700/60">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>

              <h3 className="text-base font-bold text-white mb-2">
                Transparent History
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Full visibility into bidding history and verified item listings.
                Every bid is recorded cleanly without hidden fees or shill
                bidding.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>AUDIT TRAIL</span>
              <span className="text-slate-200 font-semibold">100% CLEAR</span>
            </div>
          </div>
        </div>

        {/* User Guarantee Banner */}
        <div className="rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Fair & Competitive Bidding Guaranteed
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Automated anti-sniping protection ensures every bidder has a
                fair chance to win.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300 bg-slate-900 px-4 py-2 rounded-full border border-slate-800 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Active Safeguards On</span>
          </div>
        </div>
      </div>
    </section>
  );
};
