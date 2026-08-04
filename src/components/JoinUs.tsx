import React from "react";
import { Link } from "react-router-dom";

export const JoinUsSection: React.FC = () => {
  return (
    <section className="relative w-full py-28 px-4 sm:px-6 lg:px-8 bg-[#07090E] text-slate-100 font-sans border-t border-slate-800/40 overflow-hidden">
      {/* Subtle Ambient Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-[420px] bg-indigo-600/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Main Registration Banner */}
        <div className="rounded-3xl bg-[#0B0F19]/90 border border-slate-800/80 p-8 sm:p-14 lg:p-16 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
          {/* Subtle Top Edge Highlight */}
          <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Direct Sign-Up Pitch (7 Cols) */}
            <div className="lg:col-span-7 space-y-8 text-left">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-mono text-indigo-300">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                <span>Join the eZuction Network</span>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
                  Ready to bid or sell? <br />
                  <span className="bg-gradient-to-r from-indigo-400 via-indigo-200 to-slate-400 bg-clip-text text-transparent">
                    Create your account in 60s.
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-slate-400 max-w-xl leading-relaxed font-normal">
                  Unlock full access to live auctions, real-time WebSocket
                  bidding, instant outbid alerts, and zero-fee listing
                  creation—all with one verified account.
                </p>
              </div>

              {/* Primary & Secondary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <Link
                  to="/register"
                  className="relative group px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs tracking-wide transition-all duration-200 text-center shadow-lg shadow-indigo-600/30 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2">
                  <span>Create Free Account</span>
                  <span className="group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>

                <Link
                  to="/auctions"
                  className="px-7 py-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 text-slate-300 text-xs font-medium border border-slate-800/80 transition-all duration-200 text-center hover:text-white">
                  Browse Auctions First
                </Link>
              </div>

              {/* Trust & Sign-up Perks */}
              <div className="pt-6 flex flex-wrap items-center gap-6 text-[11px] font-mono text-slate-400 border-t border-slate-800/60">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓</span> Free &
                  Instant Setup
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓</span> Escrow
                  Deposit Protection
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓</span> No
                  Credit Card Required to Browse
                </div>
              </div>
            </div>

            {/* Right Column: Benefits Unlocked Upon Registration (5 Cols) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Registration Benefit 1: Buyer Perks */}
              <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800/80 backdrop-blur-md transition-all duration-200 hover:border-indigo-500/40 group">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider font-semibold">
                    ⚡ What You Get As A Bidder
                  </span>
                  <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/50">
                    Instant Access
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-1.5 group-hover:text-indigo-200 transition-colors">
                  Real-Time Bidding Dashboard
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Participate in live auction rooms, set automated maximum proxy
                  bids, and track won items directly from your personal
                  dashboard.
                </p>
              </div>

              {/* Registration Benefit 2: Seller Perks */}
              <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800/80 backdrop-blur-md transition-all duration-200 hover:border-emerald-500/40 group">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider font-semibold">
                    🏷️ What You Get As A Seller
                  </span>
                  <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/50">
                    0% Setup Fee
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-1.5 group-hover:text-emerald-200 transition-colors">
                  Instant Seller Onboarding
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Launch your listings in under 2 minutes, set starting &
                  reserve prices, and receive secure payouts upon auction
                  completion.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
