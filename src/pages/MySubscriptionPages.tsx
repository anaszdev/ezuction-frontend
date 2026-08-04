import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Gavel,
  Loader2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Search,
  Store,
  Plus,
  UserCheck,
} from "lucide-react";
import { UpcomingAuctionCard } from "../components/auctions/UpcomingAuctionCard";
import { UpcomingAuction } from "../types/auction";
import { apiClient as api } from "../api/apiClient";

type TabType = "subscribed" | "created";

export const MySubscriptionsPage: React.FC = () => {
  const navigate = useNavigate();

  // Active tab state ("subscribed" | "created")
  const [activeTab, setActiveTab] = useState<TabType>("subscribed");

  // Auction data states
  const [subscribedAuctions, setSubscribedAuctions] = useState<
    UpcomingAuction[]
  >([]);
  const [createdAuctions, setCreatedAuctions] = useState<UpcomingAuction[]>([]);

  // UI & Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data based on active tab with AbortController for clean teardown
  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        if (activeTab === "subscribed") {
          const response = await api.get<UpcomingAuction[]>(
            "/auctions/subscribed",
            { signal },
          );
          setSubscribedAuctions(response.data || []);
        } else {
          const response = await api.get<UpcomingAuction[]>(
            "/auctions/my-created",
            { signal },
          );
          setCreatedAuctions(response.data || []);
        }
      } catch (err: any) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;

        console.error(`Failed to fetch ${activeTab} auctions:`, err);
        setError(
          err.response?.data?.message ||
            "An error occurred while loading auctions. Please try again later.",
        );
      } finally {
        setLoading(false);
      }
    },
    [activeTab],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchData]);

  // Derived filtered arrays using useMemo
  const filteredSubscribed = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return subscribedAuctions;
    return subscribedAuctions.filter(
      (auc) =>
        auc.title?.toLowerCase().includes(query) ||
        auc.category?.toLowerCase().includes(query) ||
        auc.city?.toLowerCase().includes(query),
    );
  }, [searchQuery, subscribedAuctions]);

  const filteredCreated = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return createdAuctions;
    return createdAuctions.filter(
      (auc) =>
        auc.title?.toLowerCase().includes(query) ||
        auc.category?.toLowerCase().includes(query) ||
        auc.city?.toLowerCase().includes(query),
    );
  }, [searchQuery, createdAuctions]);

  // Unsubscribe handler
  const handleUnsubscribe = async (auctionId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to unsubscribe and retrieve your deposit?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/auctions/${auctionId}/subscribe`);
      setSubscribedAuctions((prev) =>
        prev.filter((item) => item.id !== auctionId),
      );
    } catch (err: any) {
      console.error("Failed to unsubscribe:", err);
      alert(
        err.response?.data?.message ||
          "Unable to unsubscribe at this time. Please try again later.",
      );
    }
  };

  // Cancel auction handler (Seller)
  const handleCancelAuction = async (auctionId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this auction and retrieve your deposit?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/auctions/${auctionId}`);
      setCreatedAuctions((prev) =>
        prev.filter((item) => item.id !== auctionId),
      );
    } catch (err: any) {
      console.error("Failed to cancel auction:", err);
      alert(
        err.response?.data?.message ||
          "Unable to cancel the auction at this time. Please try again later.",
      );
    }
  };

  const handleGoToLive = (auctionId: string) => {
    navigate(`/live/${auctionId}`);
  };

  const currentListLength =
    activeTab === "subscribed"
      ? subscribedAuctions.length
      : createdAuctions.length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8 dir-ltr">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* 🏔️ Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-slate-800/80 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wide mb-3">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Personal Dashboard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight flex items-center gap-3">
              <Gavel className="w-9 h-9 text-indigo-500" />
              My Auctions
            </h1>
            <p className="mt-2 text-sm text-slate-400 max-w-xl">
              Manage your active subscriptions or monitor auctions you are
              selling.
            </p>
          </div>

          {/* 🔘 Header Action Buttons */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={() => navigate("/create-auction")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all shadow-lg shadow-indigo-600/25 active:scale-95">
              <Plus className="w-4 h-4" />
              <span>Create New Auction</span>
            </button>

            <button
              onClick={() => navigate("/upcoming-auctions")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 transition-all hover:border-indigo-500/40 active:scale-95">
              <span>Explore Auctions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 🔀 Tabs Bar & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-xl p-2 rounded-2xl border border-slate-800/80 shadow-xl">
          <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                setActiveTab("subscribed");
                setSearchQuery("");
              }}
              className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === "subscribed"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}>
              <UserCheck className="w-4 h-4" />
              <span>Subscribed</span>
              <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-950/60 text-indigo-200">
                {subscribedAuctions.length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveTab("created");
                setSearchQuery("");
              }}
              className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === "created"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}>
              <Store className="w-4 h-4" />
              <span>My Listings</span>
              <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-950/60 text-indigo-200">
                {createdAuctions.length}
              </span>
            </button>
          </div>

          {/* 🔍 Search Input */}
          {!loading && !error && currentListLength > 0 && (
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  activeTab === "subscribed"
                    ? "Search subscriptions..."
                    : "Search your listings..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          )}
        </div>

        {/* ⏳ Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-sm font-medium text-slate-400">
              Fetching auctions data...
            </p>
          </div>
        )}

        {/* ⚠️ Error State */}
        {error && !loading && (
          <div className="p-8 rounded-3xl bg-rose-500/10 border border-rose-500/20 text-center space-y-4 max-w-md mx-auto">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
            <p className="text-sm font-medium text-rose-300 leading-relaxed">
              {error}
            </p>
            <button
              onClick={() => fetchData()}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition-colors shadow-lg shadow-rose-600/20">
              Try Again
            </button>
          </div>
        )}

        {/* 📭 Empty States */}
        {!loading && !error && currentListLength === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-900/30 rounded-3xl border border-slate-800/80 p-8 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-2">
              {activeTab === "subscribed" ? (
                <Gavel className="w-8 h-8" />
              ) : (
                <Store className="w-8 h-8" />
              )}
            </div>

            <h3 className="text-lg font-bold text-white">
              {activeTab === "subscribed"
                ? "No Current Subscriptions"
                : "No Auctions Created Yet"}
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {activeTab === "subscribed"
                ? "You haven't subscribed to any upcoming auctions yet. Browse active auctions and secure your spot."
                : "Start selling your products through live bidding and reach thousands of interested buyers in simple steps."}
            </p>

            <button
              onClick={() =>
                navigate(
                  activeTab === "subscribed"
                    ? "/upcoming-auctions"
                    : "/create-auction",
                )
              }
              className="mt-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all shadow-lg shadow-indigo-600/20">
              {activeTab === "subscribed"
                ? "Explore Upcoming Auctions"
                : "Create Your First Auction"}
            </button>
          </div>
        )}

        {/* 🎴 Subscribed Auctions Grid */}
        {!loading &&
          !error &&
          activeTab === "subscribed" &&
          filteredSubscribed.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSubscribed.map((auction) => (
                <UpcomingAuctionCard
                  key={auction.id}
                  initialAuction={auction}
                  isSubscribed={true}
                  onUnsubscribeClick={handleUnsubscribe}
                  onGoLiveClick={handleGoToLive}
                  onCardClick={(auctionId) =>
                    navigate(`/auctions/${auctionId}`)
                  }
                />
              ))}
            </div>
          )}

        {/* 🎴 Seller Created Auctions Grid */}
        {!loading &&
          !error &&
          activeTab === "created" &&
          filteredCreated.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCreated.map((auction) => (
                <UpcomingAuctionCard
                  key={auction.id}
                  initialAuction={auction}
                  isSeller={true}
                  onCancelAuctionClick={handleCancelAuction}
                  onGoLiveClick={handleGoToLive}
                  onCardClick={(auctionId) =>
                    navigate(`/auctions/${auctionId}`)
                  }
                />
              ))}
            </div>
          )}
      </div>
    </div>
  );
};

export default MySubscriptionsPage;
