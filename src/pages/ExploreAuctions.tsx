import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  SlidersHorizontal,
  Grid,
  List,
  RotateCcw,
  Sparkles,
  Clock,
  MapPin,
  Tag,
  DollarSign,
  Wifi,
  WifiOff,
  RefreshCw,
} from "lucide-react";
import { UpcomingAuctionCard } from "../components/auctions/UpcomingAuctionCard";
import { UpcomingAuction } from "../types/auction";
import { apiClient } from "../api/apiClient";
import { socket } from "../service/socket";

// Available categories & cities for filters
const CATEGORIES = [
  "All",
  "Vehicles",
  "Real Estate",
  "Electronics",
  "Watches & Jewelry",
  "Art & Antiques",
];
const CITIES = [
  "All",
  "Riyadh",
  "Jeddah",
  "Dubai",
  "Abu Dhabi",
  "Doha",
  "Amman",
];

export const ExploreAuctionsPage: React.FC = () => {
  const navigate = useNavigate();
  const handleCardClick = (auctionId: string) => {
    navigate(`/auctions/${auctionId}`); // أو المسار المعرف عندك في الراوتر مثل `/auctions/upcoming/${auctionId}`
  };
  // --- States ---
  const [auctions, setAuctions] = useState<UpcomingAuction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(
    socket?.connected || false,
  );
  const [error, setError] = useState<string | null>(null);

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(100000);
  const [sortBy, setSortBy] = useState<
    "startAt" | "priceAsc" | "priceDesc" | "popular"
  >("startAt");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);

  // --- 1. Fetching Logic (Supports Silent Background Refresh) ---
  const fetchAuctions = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setIsRefreshing(true);

      setError(null);
      const res = await apiClient.get<UpcomingAuction[]>("/auctions/upcoming");
      const data = res.data || res;

      setAuctions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch auctions:", err);
      if (!isSilent) {
        setError("Unable to load upcoming auctions. Please try again.");
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // --- 2. Real-Time WebSockets & Auto-Sync Handlers ---
  useEffect(() => {
    // Initial fetch on mount
    fetchAuctions();

    if (!socket) return;

    // Connection state listeners
    const onConnect = () => {
      setIsConnected(true);
      // Auto-sync data whenever socket reconnects
      fetchAuctions(true);
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    // A) New auction created & upcoming
    const handleAuctionCreated = (newAuction: UpcomingAuction) => {
      if (newAuction.status === "UPCOMING") {
        setAuctions((prev) => {
          if (prev.some((item) => item.id === newAuction.id)) return prev;
          return [newAuction, ...prev];
        });
      }
    };

    // B) Real-time updates (subscribers, prices, metadata)
    const handleAuctionUpdated = (
      updatedAuction: Partial<UpcomingAuction> & { id: string },
    ) => {
      setAuctions((prev) =>
        prev.map((item) =>
          item.id === updatedAuction.id ? { ...item, ...updatedAuction } : item,
        ),
      );
    };

    // C) Real-time Live Subscriber Count Updates 🔥
    const handleSubscriberCountChanged = (data: {
      auctionId: string;
      subscribersCount: number;
    }) => {
      setAuctions((prev) =>
        prev.map((item) =>
          item.id === data.auctionId
            ? { ...item, subscribersCount: data.subscribersCount }
            : item,
        ),
      );
    };

    // D) Status changed (e.g. went LIVE or CANCELLED) -> Remove from list
    const handleStatusChanged = ({
      id,
      status,
    }: {
      id: string;
      status: string;
    }) => {
      if (status !== "UPCOMING") {
        setAuctions((prev) => prev.filter((item) => item.id !== id));
      }
    };

    // Socket Event Attachments
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("auctionCreated", handleAuctionCreated); // 👈 تعديل: camelCase
    socket.on("auctionUpdated", handleAuctionUpdated); // 👈 تعديل: camelCase
    socket.on("subscriber_count_changed", handleSubscriberCountChanged);
    socket.on("auction_subscribed", handleSubscriberCountChanged); // Alias fallback
    socket.on("auction_status_changed", handleStatusChanged);

    // Periodic Background Polling (Fallback every 15 seconds)
    const interval = setInterval(() => {
      fetchAuctions(true);
    }, 15000);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("auctionCreated", handleAuctionCreated); // 👈 تعديل: camelCase
      socket.off("auctionUpdated", handleAuctionUpdated); // 👈 تعديل: camelCase
      socket.off("subscriber_count_changed", handleSubscriberCountChanged);
      socket.off("auction_subscribed", handleSubscriberCountChanged);
      socket.off("auction_status_changed", handleStatusChanged);
      clearInterval(interval);
    };
  }, [fetchAuctions]);

  // --- 3. Client-side Filtering & Sorting Logic ---
  const filteredAuctions = useMemo(() => {
    return auctions
      .filter((auction) => {
        // Search Filter
        const matchesSearch = auction.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

        // Category Filter
        const matchesCategory =
          selectedCategory === "All" ||
          auction.category?.toLowerCase() === selectedCategory.toLowerCase();

        // City Filter
        const matchesCity =
          selectedCity === "All" ||
          auction.city?.toLowerCase() === selectedCity.toLowerCase();

        // Price Filter (Support both currentPrice & startingPrice)
        const price = auction.startingPrice || 0;
        const matchesPrice = price <= maxPrice;

        return matchesSearch && matchesCategory && matchesCity && matchesPrice;
      })
      .sort((a, b) => {
        const priceA = a.startingPrice || 0;
        const priceB = b.startingPrice || 0;

        if (sortBy === "startAt") {
          return new Date(a.startAt).getTime() - new Date(b.startAt).getTime();
        }
        if (sortBy === "priceAsc") {
          return priceA - priceB;
        }
        if (sortBy === "priceDesc") {
          return priceB - priceA;
        }
        if (sortBy === "popular") {
          return (b.subscribersCount || 0) - (a.subscribersCount || 0);
        }
        return 0;
      });
  }, [auctions, searchQuery, selectedCategory, selectedCity, maxPrice, sortBy]);

  // Reset Filters Handler
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedCity("All");
    setMaxPrice(100000);
    setSortBy("startAt");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Background Subtle Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* --- Header & Live Connection Indicator Banner --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              {/* Live Connection Badge */}
              {isConnected ? (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  Live Sync Active
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
                  <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                  Reconnecting...
                </div>
              )}

              {/* Silent Refresh Spinner */}
              {isRefreshing && (
                <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono animate-pulse">
                  <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" />
                  Updating...
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Upcoming Auctions ⏳
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Reserve your deposit, set your reminders, and get ready to jump
              into live high-stakes bidding.
            </p>
          </div>

          {/* Quick Counter */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-900/80 border border-white/10 backdrop-blur-xl px-4 py-3 rounded-2xl flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-400" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                  Upcoming
                </p>
                <p className="text-lg font-black text-white">
                  {auctions.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* --- Search & Control Bar --- */}
        <div className="bg-slate-900/60 border border-white/10 backdrop-blur-xl p-4 rounded-3xl space-y-4 shadow-2xl">
          <div className="flex flex-col lg:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search auctions, items, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/80 border border-white/10 rounded-2xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            {/* Quick Filter Selects */}
            <div className="flex items-center gap-2 w-full lg:w-auto">
              {/* Category Dropdown */}
              <div className="relative flex-1 lg:w-44">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition appearance-none cursor-pointer">
                  {CATEGORIES.map((cat) => (
                    <option
                      key={cat}
                      value={cat}
                      className="bg-slate-900 text-white">
                      {cat === "All" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
                <Tag className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>

              {/* City Dropdown */}
              <div className="relative flex-1 lg:w-40">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition appearance-none cursor-pointer">
                  {CITIES.map((city) => (
                    <option
                      key={city}
                      value={city}
                      className="bg-slate-900 text-white">
                      {city === "All" ? "All Cities" : city}
                    </option>
                  ))}
                </select>
                <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>

              {/* Sort Dropdown */}
              <div className="relative flex-1 lg:w-48">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition appearance-none cursor-pointer">
                  <option value="startAt" className="bg-slate-900">
                    Starts Soonest
                  </option>
                  <option value="popular" className="bg-slate-900">
                    Most Popular
                  </option>
                  <option value="priceAsc" className="bg-slate-900">
                    Price: Low to High
                  </option>
                  <option value="priceDesc" className="bg-slate-900">
                    Price: High to Low
                  </option>
                </select>
                <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>

              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                className="lg:hidden bg-slate-950/80 border border-white/10 p-2.5 rounded-2xl text-slate-300 hover:text-white">
                <Filter className="w-4 h-4" />
              </button>

              {/* View Layout Toggle */}
              <div className="hidden sm:flex items-center p-1 bg-slate-950/80 border border-white/10 rounded-2xl">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-xl text-xs transition ${
                    viewMode === "grid"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}>
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-xl text-xs transition ${
                    viewMode === "list"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}>
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Secondary Filter Drawer */}
          <div
            className={`${
              showMobileFilters ? "block" : "hidden"
            } lg:flex items-center justify-between pt-3 border-t border-white/5 gap-4`}>
            <div className="flex items-center gap-4 flex-1 max-w-xs">
              <DollarSign className="w-4 h-4 text-indigo-400" />
              <div className="w-full">
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Max Price</span>
                  <span className="font-mono text-indigo-300 font-bold">
                    ${maxPrice.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="100000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
                />
              </div>
            </div>

            <button
              onClick={handleResetFilters}
              className="mt-3 lg:mt-0 flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition px-3 py-1.5 rounded-xl hover:bg-white/5">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        </div>

        {/* --- Main Content Area --- */}

        {/* 1. Loading State */}
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 text-sm animate-pulse">
              Syncing real-time upcoming auctions...
            </p>
          </div>
        )}

        {/* 2. Error State */}
        {!loading && error && (
          <div className="py-12 px-6 bg-rose-500/10 border border-rose-500/20 rounded-3xl text-center space-y-3">
            <p className="text-rose-400 text-sm">{error}</p>
            <button
              onClick={() => fetchAuctions()}
              className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs px-4 py-2 rounded-xl transition">
              Retry Loading
            </button>
          </div>
        )}

        {/* 3. Empty State */}
        {!loading && !error && filteredAuctions.length === 0 && (
          <div className="py-20 text-center bg-slate-900/40 border border-white/5 rounded-3xl space-y-3 backdrop-blur-xl">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">
              No Upcoming Auctions Found
            </h3>
            <p className="text-slate-400 text-xs max-w-sm mx-auto">
              We couldn't find any auctions matching your current filters. Try
              resetting or adjusting your search parameters.
            </p>
            <button
              onClick={handleResetFilters}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-lg shadow-indigo-600/20">
              Clear All Filters
            </button>
          </div>
        )}

        {/* 4. Auctions Grid/List */}
        {!loading && !error && filteredAuctions.length > 0 && (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "flex flex-col gap-4"
            }>
            {filteredAuctions.map((auction) => (
              <UpcomingAuctionCard key={auction.id} initialAuction={auction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExploreAuctionsPage;
