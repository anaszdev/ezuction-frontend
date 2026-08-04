// src/components/HowItWorksSection.tsx
import React from "react";
import { Link } from "react-router-dom";

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16"
      id="auctions">
      {/* Section Title */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h2 className="text-xs font-mono text-indigo-400 tracking-wider uppercase">
          EASY & TRANSPARENT PROCESS
        </h2>
        <p className="text-3xl sm:text-4xl font-extrabold text-white">
          How eZuction Works
        </p>
        <p className="text-sm text-slate-400">
          Whether you are looking to acquire rare items or sell your assets at
          the highest market value, our platform is built for you.
        </p>
      </div>

      {/* Grid containing Both Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SECTION 1: FOR BIDDERS / BUYERS */}
        <div className="relative group rounded-3xl bg-[#0B0F19]/90 border border-slate-800/80 hover:border-indigo-500/40 p-8 sm:p-10 backdrop-blur-xl transition-all duration-300 flex flex-col justify-between space-y-8">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-indigo-600/10 blur-3xl rounded-full pointer-events-none group-hover:bg-indigo-600/20 transition-all" />

          <div className="space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-mono text-indigo-300">
              <span>⚡ FOR BUYERS & BIDDERS</span>
            </div>

            <h3 className="text-2xl font-bold text-white">
              Join Live Auctions & Win Premium Assets
            </h3>

            {/* Steps List */}
            <ul className="space-y-4">
              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-indigo-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">
                    Explore Listings
                  </h4>
                  <p className="text-xs text-slate-400">
                    Browse verified live auctions featuring real-time countdown
                    timers.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-indigo-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">
                    Place Real-Time Bids
                  </h4>
                  <p className="text-xs text-slate-400">
                    Bid with one click via WebSockets and get instant outbid
                    alerts.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-indigo-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">
                    Win & Claim Items
                  </h4>
                  <p className="text-xs text-slate-400">
                    Pay securely through encrypted payment gateways and track
                    shipping.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-800/60 relative z-10">
            <Link
              to="/auctions"
              className="inline-flex items-center justify-center w-full py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-mono text-xs font-bold border border-slate-800 hover:border-indigo-500 transition-all duration-200 shadow-md group-hover:shadow-indigo-600/20">
              Browse Live Auctions →
            </Link>
          </div>
        </div>

        {/* SECTION 2: FOR SELLERS / CREATORS */}
        <div className="relative group rounded-3xl bg-[#0B0F19]/90 border border-slate-800/80 hover:border-emerald-500/40 p-8 sm:p-10 backdrop-blur-xl transition-all duration-300 flex flex-col justify-between space-y-8">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-600/10 blur-3xl rounded-full pointer-events-none group-hover:bg-emerald-600/20 transition-all" />

          <div className="space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-300">
              <span>🏷️ FOR SELLERS & CREATORS</span>
            </div>

            <h3 className="text-2xl font-bold text-white">
              List Your Assets & Reach Global Bidders
            </h3>

            {/* Steps List */}
            <ul className="space-y-4">
              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">
                    Create Auction
                  </h4>
                  <p className="text-xs text-slate-400">
                    Upload high-res images, set product details, and select a
                    category.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">
                    Set Pricing & Duration
                  </h4>
                  <p className="text-xs text-slate-400">
                    Define the starting price, reserve price, bid increment, and
                    end date.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">
                    Collect Earnings
                  </h4>
                  <p className="text-xs text-slate-400">
                    Once the auction concludes, funds are transferred safely to
                    your wallet.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-800/60 relative z-10">
            <Link
              to="/create-auction"
              className="inline-flex items-center justify-center w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-all duration-200 shadow-lg shadow-emerald-600/25 hover:scale-[1.01]">
              + Create Your Auction Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
