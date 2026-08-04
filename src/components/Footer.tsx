import React, { useState } from "react";
import { Link } from "react-router-dom";

// 💡 استيراد الشعار الخاص بك
import logoImg from "../assets/logo.png";

export const Footer: React.FC = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      className="w-full bg-[#05070B] text-slate-400 font-sans border-t border-slate-800/80 pt-20 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
      id="contact">
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[250px] bg-indigo-600/5 blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute top-1/2 right-10 w-[300px] h-[300px] bg-emerald-500/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-16">
        {/* Top Section: Newsletter / Live Drops Alert */}
        <div className="rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 p-6 sm:p-8 backdrop-blur-xl flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-1 text-center lg:text-left z-10">
            <div className="inline-flex items-center gap-2 text-indigo-400 font-mono text-xs font-semibold uppercase tracking-wider mb-1">
              <span>⚡ Never Miss A Drop</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Get notified when high-value auctions go live.
            </h3>
            <p className="text-xs text-slate-400 max-w-lg">
              Receive real-time alerts for featured listings, price drops, and
              rare asset drops directly to your inbox.
            </p>
          </div>

          {/* Form / Success State */}
          <div className="w-full lg:w-auto z-10">
            {subscribed ? (
              <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                <span>✓</span> You're subscribed to live auction alerts!
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-[420px]">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  type="submit"
                  className="shrink-0 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs tracking-wide transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Main Grid: Logo/Bio + Links */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-slate-800/60">
          {/* Brand & Logo Column (4 Cols) */}
          <div className="md:col-span-4 space-y-5">
            {/* 🟢 Logo Mark - تم استخدام نفس أسلوب وحجم شريط Header */}
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 border border-slate-700/50 shadow-inner group-hover:border-indigo-500/50 transition-all duration-300 shrink-0 overflow-hidden p-0">
                <img
                  src={logoImg}
                  alt="eZuction Logo"
                  className="w-full h-full object-contain scale-110 group-hover:scale-125 transition-transform duration-300 relative z-10"
                />
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 group-hover:ring-white/20 transition-all pointer-events-none" />
              </div>

              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-wider text-white uppercase group-hover:text-indigo-400 transition-colors">
                  eZuction
                </span>
                <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">
                  Premium Auctions
                </span>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Next-generation real-time auction marketplace. Engineered with
              sub-second WebSocket streams for transparent, secure, and
              competitive digital bidding worldwide.
            </p>

            {/* Network Telemetry Badge */}
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono text-slate-400 bg-slate-950/80 px-3.5 py-2 rounded-lg border border-slate-800/80 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>
                WebSocket Node:{" "}
                <strong className="text-slate-200 font-semibold">
                  Operational (99.99%)
                </strong>
              </span>
            </div>
          </div>

          {/* Links Column 1: Marketplace (3 Cols) */}
          <div className="md:col-span-3 lg:col-span-2 space-y-4">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-200">
              Marketplace
            </h4>
            <ul className="space-y-3 text-xs">
              <li>
                <Link
                  to="/auctions"
                  className="hover:text-indigo-400 transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    Live Auctions
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/auctions?status=UPCOMING"
                  className="hover:text-indigo-400 transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    Upcoming Drops
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/auctions?status=COMPLETED"
                  className="hover:text-indigo-400 transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    Completed Results
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/auctions/create"
                  className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    + Create Auction
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 2: Dashboard & Account (3 Cols) */}
          <div className="md:col-span-3 lg:col-span-3 space-y-4">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-200">
              Dashboard & Account
            </h4>
            <ul className="space-y-3 text-xs">
              <li>
                <Link
                  to="/dashboard/bids"
                  className="hover:text-indigo-400 transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    My Active Bids
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/my-auctions"
                  className="hover:text-indigo-400 transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    My Listings
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/won"
                  className="hover:text-indigo-400 transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    Won Auctions & Claims
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-indigo-400 transition-colors flex items-center gap-1 group">
                  <span className="group-hover:translate-x-1 transition-transform">
                    Register / Verify Account
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 3: Trust & Support (3 Cols) */}
          <div className="md:col-span-2 lg:col-span-3 space-y-4">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-200">
              Trust & Support
            </h4>
            <ul className="space-y-3 text-xs">
              <li>
                <a
                  href="#escrow"
                  className="hover:text-indigo-400 transition-colors">
                  Escrow Protection Policy
                </a>
              </li>
              <li>
                <a
                  href="#anti-sniping"
                  className="hover:text-indigo-400 transition-colors">
                  Anti-Sniping Overtime Rules
                </a>
              </li>
              <li>
                <a
                  href="#privacy"
                  className="hover:text-indigo-400 transition-colors">
                  Privacy & Terms
                </a>
              </li>
              <li>
                <a
                  href="#support"
                  className="hover:text-indigo-400 transition-colors">
                  Help Desk & Verification
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright, Social Links & Scroll to top */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-xs font-mono text-slate-500">
          <div>
            © {new Date().getFullYear()}{" "}
            <strong className="text-slate-300 font-semibold">
              eZuction Inc.
            </strong>{" "}
            All rights reserved.
          </div>

          {/* Minimalist Social / Protocol Links */}
          <div className="flex items-center gap-6">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300 transition-colors">
              GitHub
            </a>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300 transition-colors">
              Discord
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300 transition-colors">
              X (Twitter)
            </a>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-all border border-slate-800"
              title="Back to top">
              ↑ Top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
