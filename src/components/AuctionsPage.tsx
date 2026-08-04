// src/components/AuctionsPage.jsx
import React, { useState } from "react";

export function AuctionsPage() {
  const [activeTab, setActiveTab] = useState("explore");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Form State for Auction Creation
  const [formData, setFormData] = useState({
    title: "",
    category: "Horology",
    startingBid: "",
    reservePrice: "",
    duration: "24h",
    description: "",
  });

  const categories = [
    "All",
    "Horology",
    "Fine Art",
    "Automotive",
    "Collectibles",
    "Electronics",
  ];

  return (
    <main className="min-h-screen w-full bg-[#05070C] text-slate-100 font-sans border-t border-slate-800/40 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Subtle Ambient Light */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-indigo-600/5 blur-[160px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-800/60">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>LIVE AUCTION HUB</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              Auctions Marketplace
            </h1>
            <p className="text-sm text-slate-400 max-w-xl">
              Browse live verified auctions or deploy your lot directly to
              global buyers.
            </p>
          </div>

          {/* Top Switcher Tabs */}
          <div className="flex items-center p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md self-start md:self-auto">
            <button
              onClick={() => setActiveTab("explore")}
              className={`px-6 py-2.5 rounded-xl font-mono text-xs font-bold transition-all duration-200 ${
                activeTab === "explore"
                  ? "bg-white text-slate-950 shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}>
              Explore Auctions
            </button>
            <button
              onClick={() => setActiveTab("create")}
              className={`px-6 py-2.5 rounded-xl font-mono text-xs font-bold transition-all duration-200 ${
                activeTab === "create"
                  ? "bg-white text-slate-950 shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}>
              + Create Auction
            </button>
          </div>
        </div>

        {/* TAB 1: EXPLORE AUCTIONS */}
        {activeTab === "explore" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Search and Category Filters Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 backdrop-blur-xl">
              {/* Search Bar */}
              <div className="relative flex-1">
                <svg
                  className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search by title, keyword, or asset ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
                />
              </div>

              {/* Categories Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-mono transition-all duration-150 shrink-0 border ${
                      selectedCategory === cat
                        ? "bg-indigo-600/10 border-indigo-500/50 text-indigo-300 font-semibold"
                        : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid Catalog */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Auction Item Card Sample 1 */}
              <div className="group rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 hover:border-slate-700/80 p-6 backdrop-blur-xl transition-all duration-200 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                      Horology
                    </span>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                      LIVE • 12 BIDS
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                    Rolex Daytona Steel Ref. 116520
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    Complete set with original box and papers. Fully serviced
                    with mint condition bezel and case.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-mono text-slate-500 uppercase">
                      Current Bid
                    </span>
                    <span className="text-base font-mono font-bold text-white">
                      $24,800
                    </span>
                  </div>
                  <a
                    href="/auctions/1"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-mono font-semibold text-slate-200 border border-slate-800 transition-all">
                    Place Bid →
                  </a>
                </div>
              </div>

              {/* Auction Item Card Sample 2 */}
              <div className="group rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 hover:border-slate-700/80 p-6 backdrop-blur-xl transition-all duration-200 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                      Fine Art
                    </span>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded border bg-amber-500/10 text-amber-400 border-amber-500/20">
                      ENDING SOON • 45M
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                    Abstract Expressionism Canvas No. 4
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    Original acrylic on canvas with artist signature and
                    physical provenance certificate included.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-mono text-slate-500 uppercase">
                      Current Bid
                    </span>
                    <span className="text-base font-mono font-bold text-white">
                      $9,150
                    </span>
                  </div>
                  <a
                    href="/auctions/2"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-mono font-semibold text-slate-200 border border-slate-800 transition-all">
                    Place Bid →
                  </a>
                </div>
              </div>

              {/* Auction Item Card Sample 3 */}
              <div className="group rounded-2xl bg-[#0B0F19]/90 border border-slate-800/80 hover:border-slate-700/80 p-6 backdrop-blur-xl transition-all duration-200 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                      Automotive
                    </span>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                      LIVE • 34 BIDS
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                    1989 Porsche 911 Carrera Speedster
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    Low-mileage classic in Guards Red with matching numbers
                    engine and full service documentation.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-mono text-slate-500 uppercase">
                      Current Bid
                    </span>
                    <span className="text-base font-mono font-bold text-white">
                      $142,000
                    </span>
                  </div>
                  <a
                    href="/auctions/3"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-mono font-semibold text-slate-200 border border-slate-800 transition-all">
                    Place Bid →
                  </a>
                </div>
              </div>
            </div>

            {/* Pagination / Footer Counter */}
            <div className="pt-8 flex items-center justify-between text-xs font-mono text-slate-500 border-t border-slate-800/60">
              <div>
                SHOWING <span className="text-slate-300">3 OF 18</span> ACTIVE
                LOTS
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                  Prev
                </button>
                <button className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CREATE AUCTION FORM */}
        {activeTab === "create" && (
          <div className="max-w-3xl mx-auto rounded-3xl bg-[#0B0F19]/90 border border-slate-800/80 p-8 sm:p-12 backdrop-blur-2xl shadow-2xl space-y-8 animate-fadeIn">
            <div className="space-y-2 border-b border-slate-800/60 pb-6">
              <h2 className="text-2xl font-bold text-white">
                Deploy a New Auction Lot
              </h2>
              <p className="text-xs text-slate-400">
                Fill in the verified details below to initialize your live
                auction stream.
              </p>
            </div>

            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              {/* Title */}
              <div className="space-y-2">
                <label className="block text-xs font-mono text-slate-300">
                  Auction Title / Item Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Rolex Daytona 116520 Steel"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              {/* Category & Duration Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-mono text-slate-300">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors">
                    <option value="Horology">Horology</option>
                    <option value="Fine Art">Fine Art</option>
                    <option value="Automotive">Automotive</option>
                    <option value="Collectibles">Collectibles</option>
                    <option value="Electronics">Electronics</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-mono text-slate-300">
                    Auction Duration
                  </label>
                  <select
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({ ...formData, duration: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors">
                    <option value="12h">12 Hours</option>
                    <option value="24h">24 Hours</option>
                    <option value="3d">3 Days</option>
                    <option value="7d">7 Days</option>
                  </select>
                </div>
              </div>

              {/* Pricing Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-mono text-slate-300">
                    Starting Price ($)
                  </label>
                  <input
                    type="number"
                    placeholder="1000"
                    value={formData.startingBid}
                    onChange={(e) =>
                      setFormData({ ...formData, startingBid: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-mono text-slate-300">
                    Reserve Price ($) (Optional)
                  </label>
                  <input
                    type="number"
                    placeholder="5000"
                    value={formData.reservePrice}
                    onChange={(e) =>
                      setFormData({ ...formData, reservePrice: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="block text-xs font-mono text-slate-300">
                  Item Description & Provenance
                </label>
                <textarea
                  rows={4}
                  placeholder="Provide complete specs, physical condition, and included documentation..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-4 flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("explore")}
                  className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 border border-slate-800 transition-all">
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 rounded-xl bg-white hover:bg-slate-200 text-slate-950 text-xs font-mono font-bold transition-all shadow-md hover:scale-[1.01]">
                  Publish Auction Listing →
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
