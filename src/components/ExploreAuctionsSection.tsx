import React from "react";

export const ExploreAuctionsSection: React.FC = () => {
  return (
    <section className="relative w-full py-28 px-4 sm:px-6 lg:px-8 bg-[#07090E] text-slate-100 font-sans border-t border-slate-800/40 overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-[300px] bg-indigo-500/5 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Main Gateway Card */}
        <div className="rounded-3xl bg-[#0B0F19]/90 border border-slate-800/80 p-8 sm:p-14 lg:p-16 backdrop-blur-2xl shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
          {/* Subtle Accent Line */}
          <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-slate-700/50 to-transparent" />

          {/* Left Side: Direct Gateway Pitch */}
          <div className="max-w-2xl space-y-5 text-left">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>MARKETPLACE DISCOVERY</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Explore Live Auctions. <br />
              <span className="text-slate-400 font-normal">
                Discover Verified Lots.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-normal">
              Filter through actively running auctions, track real-time price
              updates, and participate in competitive bidding across all open
              categories.
            </p>

            {/* Platform Metrics / Quick Indicators */}
            <div className="flex items-center gap-6 pt-3 text-[11px] font-mono text-slate-500 border-t border-slate-800/60">
              <div>
                STATUS:{" "}
                <span className="text-emerald-400 font-medium">
                  LIVE CATALOG
                </span>
              </div>
              <div>
                FILTERING:{" "}
                <span className="text-slate-300 font-medium">REAL-TIME</span>
              </div>
              <div>
                ACCESS:{" "}
                <span className="text-slate-300 font-medium">PUBLIC</span>
              </div>
            </div>
          </div>

          {/* Right Side: High-Impact Direct CTA */}
          <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-4">
            <a
              href="/auctions"
              className="px-8 py-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-mono text-xs font-bold tracking-wide transition-all duration-200 text-center shadow-lg hover:scale-[1.01] active:scale-[0.99]">
              Browse All Auctions →
            </a>

            <span className="text-[11px] font-mono text-slate-500 text-center lg:text-right">
              Instant access to live order books
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
