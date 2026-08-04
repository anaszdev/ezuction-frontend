import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "../api/apiClient";
import { useLiveAuction } from "../hooks/useLiveAuction";
import {
  AlertTriangle,
  Wifi,
  WifiOff,
  Trophy,
  Clock,
  TrendingUp,
  ShieldCheck,
  Loader2,
  ArrowRight,
  Users,
  Flame,
  UserCheck,
  Eye,
  Crown,
  Medal,
  XCircle,
  Calendar,
  Lock,
} from "lucide-react";

interface LiveAuctionRoomProps {
  user?: { id: string; name: string; avatarUrl?: string } | null;
  isAuthenticated: boolean;
  onOpenAuth: () => void;
}

export const LiveAuctionRoom: React.FC<LiveAuctionRoomProps> = ({
  user,
  isAuthenticated,
  onOpenAuth,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [initialAuction, setInitialAuction] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // 🔄 1. Fetch initial auction details via API
  useEffect(() => {
    if (!id) {
      console.error(
        "❌ [LiveAuctionRoom]: Auction ID not found in URL params.",
      );
      return;
    }

    const fetchAuctionDetails = async () => {
      try {
        setLoading(true);
        setFetchError(null);
        console.log(`🌐 [API Get]: Fetching auction details for ID: ${id}...`);
        const response = await apiClient.get(`/auctions/${id}`);
        setInitialAuction(response.data);
      } catch (err: any) {
        console.error(
          "❌ [API Fetch Error]: Failed to fetch auction details:",
          err,
        );
        setFetchError(
          err.response?.data?.message ||
            "Failed to load auction data from server.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAuctionDetails();
  }, [id]);

  const currentUser = user
    ? {
        id: String(
          user.id ||
            (user as any)._id ||
            (user as any).userId ||
            (user as any).sub,
        ),
        fullName: user.name || (user as any).fullName || "User",
        avatarUrl: user.avatarUrl,
      }
    : null;

  // 🔄 2. Hook connection to live auction engine
  const {
    auctionState,
    currentPrice,
    endAt,
    status,
    winner,
    bids,
    topBidders,
    isSeller,
    isConnected,
    isWinning,
    isOutbid,
    errorMessage,
    accessDeniedReason,
    isSubmitting,
    isInitializingSnapshot,
    submitBid,
    clearError,
  } = useLiveAuction({
    auctionId: id,
    currentUser,
    initialData: initialAuction,
  });

  const activeAuction = auctionState || initialAuction;

  // ⏱️ Countdown timer logic for remaining time
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    totalSec: 0,
  });

  useEffect(() => {
    if (!endAt) return;

    const calculateTime = () => {
      const diff = new Date(endAt).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, totalSec: 0 });
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      const hours = Math.floor(totalSec / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;
      setTimeLeft({ hours, minutes, seconds, totalSec });
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [endAt]);

  const startingPrice = activeAuction?.startingPrice ?? 0;
  const bidIncrement = activeAuction?.bidIncrement ?? 1000;

  const minNextBid =
    currentPrice === 0
      ? Math.max(startingPrice, bidIncrement)
      : currentPrice + bidIncrement;

  const [customBidInput, setCustomBidInput] = useState<string>("");

  useEffect(() => {
    setCustomBidInput(String(minNextBid));
  }, [minNextBid]);

  const handleBidSubmit = (amount: number) => {
    if (!isAuthenticated) {
      console.warn(
        "⚠️ [LiveAuctionRoom]: User unauthenticated. Opening authentication modal...",
      );
      onOpenAuth();
      return;
    }
    submitBid(amount);
  };

  const handleCustomBidSubmit = () => {
    const val = Number(customBidInput);
    if (!isNaN(val) && val >= minNextBid) {
      handleBidSubmit(val);
    } else {
      console.warn(
        "⚠️ [Custom Bid Error]: Placed bid amount is below minimum required increment.",
      );
    }
  };

  const formatBidTime = (dateStr?: string) => {
    if (!dateStr) return "--:--";
    try {
      const date = new Date(dateStr);
      return isNaN(date.getTime())
        ? "--:--"
        : date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
    } catch {
      return "--:--";
    }
  };

  // 🎯 Finalized auction statuses
  const LIVE_ENDED_STATUSES = [
    "COMPLETED",
    "CLOSED_SUCCESSFULLY",
    "RESERVE_NOT_MET",
  ];

  const currentStatus = status || activeAuction?.status;
  const isAuctionEnded = LIVE_ENDED_STATUSES.includes(currentStatus);

  // ⏳ Local timer expired; awaiting server confirmation via socket/polling
  const isTimeUpButWaitingServer =
    timeLeft.totalSec <= 0 && !isAuctionEnded && currentStatus === "LIVE";

  // 🔄 3. Continuous Polling after timer ends to fetch final status
  useEffect(() => {
    if (!isTimeUpButWaitingServer || !id) return;

    const checkResults = async () => {
      try {
        const response = await apiClient.get(`/auctions/${id}`);
        const updated = response.data;
        if (LIVE_ENDED_STATUSES.includes(updated.status)) {
          setInitialAuction(updated);
        }
      } catch (err) {
        console.error(
          "❌ [Polling Error]: Failed to query final auction results:",
          err,
        );
      }
    };

    checkResults();

    const interval = setInterval(checkResults, 1500);

    return () => clearInterval(interval);
  }, [isTimeUpButWaitingServer, id]);

  // 🛑 1. Initial Snapshot / Loading State
  if (loading || isInitializingSnapshot) {
    return (
      <div className="min-h-screen bg-[#080B11] flex items-center justify-center p-6 dir-ltr">
        <div className="bg-slate-900/90 rounded-3xl p-8 border border-indigo-900/40 shadow-2xl flex flex-col items-center justify-center gap-4 text-center max-w-sm">
          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <Flame className="w-7 h-7 text-amber-500 absolute animate-pulse" />
          </div>
          <div>
            <h3 className="text-white font-extrabold text-lg mb-1">
              eZuction Live Engine
            </h3>
            <p className="text-slate-400 text-xs">
              Synchronizing state and snapshot data...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 🛑 2. Error / Access Denied State
  if (fetchError || accessDeniedReason || !activeAuction) {
    return (
      <div className="min-h-screen bg-[#080B11] flex items-center justify-center p-6 dir-ltr">
        <div className="bg-slate-900/90 rounded-3xl p-8 border border-slate-800 max-w-md text-center shadow-2xl">
          <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
            <Lock className="w-8 h-8 text-rose-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-sm text-slate-400 mb-6">
            {accessDeniedReason ||
              fetchError ||
              "The requested auction is unavailable or permission was denied."}
          </p>
          <button
            onClick={() => navigate("/auctions")}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-6 py-3 rounded-xl transition inline-flex items-center gap-2 shadow-lg shadow-indigo-600/30">
            <ArrowRight className="w-4 h-4 rotate-180" /> Back to Auctions
          </button>
        </div>
      </div>
    );
  }

  // 🛑 3. Upcoming Auction State
  if (currentStatus === "UPCOMING") {
    return (
      <div className="min-h-screen bg-[#080B11] flex items-center justify-center p-6 dir-ltr text-left font-sans">
        <div className="bg-slate-900/90 rounded-3xl p-8 border border-slate-800 max-w-lg text-center shadow-2xl backdrop-blur-xl">
          <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-indigo-500/20 shadow-inner">
            <Calendar className="w-10 h-10 text-indigo-400 animate-bounce" />
          </div>
          <span className="bg-indigo-950 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full border border-indigo-800/60 inline-block mb-3">
            Upcoming Auction
          </span>
          <h2 className="text-2xl font-black text-white mb-3">
            {activeAuction.title}
          </h2>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            The live bidding room is currently closed. It will open
            automatically for registered participants once the event starts.
          </p>
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 mb-6">
            <div className="text-xs text-slate-500 mb-1">Starting Price</div>
            <div className="text-2xl font-black text-emerald-400 dir-ltr">
              {startingPrice.toLocaleString()}{" "}
              <span className="text-xs text-slate-400">SYP</span>
            </div>
          </div>
          <button
            onClick={() => navigate("/auctions")}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold py-3.5 px-6 rounded-2xl transition border border-slate-700">
            Explore Other Auctions
          </button>
        </div>
      </div>
    );
  }

  // 🛑 4. Pending Final Verification State
  if (isTimeUpButWaitingServer) {
    return (
      <div className="min-h-screen bg-[#080B11] flex items-center justify-center p-6 dir-ltr text-center">
        <div className="bg-slate-900/90 rounded-3xl p-8 border border-indigo-500/30 shadow-2xl max-w-sm flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
          <div>
            <h3 className="text-white font-bold text-lg mb-1">
              Bidding Closed!
            </h3>
            <p className="text-slate-400 text-xs">
              Calculating final results and verifying winner status with
              server...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 🛑 5. Auction Ended Screen
  if (isAuctionEnded) {
    const isReserveMet = currentStatus !== "RESERVE_NOT_MET";
    const finalWinner =
      winner ||
      (topBidders[0]
        ? { id: topBidders[0].bidderId, fullName: topBidders[0].fullName }
        : null);

    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 dir-ltr text-left font-sans text-slate-100 my-8">
        <div className="bg-[#111622] border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* 🟢 Reserve price met & Winner determined */}
          {isReserveMet && finalWinner ? (
            <div className="text-center max-w-xl mx-auto py-6">
              <div className="w-24 h-24 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-amber-500/20 animate-pulse">
                <Trophy className="w-12 h-12 text-slate-950" />
              </div>
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-extrabold px-4 py-1.5 rounded-full inline-block mb-3">
                Auction Ended 🎉
              </span>
              <h1 className="text-3xl font-black text-white mb-2">
                {activeAuction.title}
              </h1>
              <p className="text-slate-400 text-sm mb-8">
                Congratulations to the winner! Bidding has closed and the final
                amount has been approved.
              </p>

              <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 mb-8 text-left relative">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                  <span className="text-slate-400 text-xs font-semibold">
                    Winning Bidder:
                  </span>
                  <span className="text-amber-300 font-black text-lg flex items-center gap-2">
                    <Crown className="w-5 h-5 text-amber-400" />
                    {finalWinner.fullName || "Winning Bidder"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-xs font-semibold">
                    Final Winning Price:
                  </span>
                  <span className="text-2xl font-black text-emerald-400 dir-ltr">
                    {currentPrice.toLocaleString()}{" "}
                    <span className="text-xs text-slate-400">SYP</span>
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate("/auctions")}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-3.5 rounded-2xl transition shadow-lg shadow-indigo-600/30">
                Back to All Auctions
              </button>
            </div>
          ) : (
            /* 🔴 Reserve price not met (RESERVE_NOT_MET) */
            <div className="text-center max-w-xl mx-auto py-6">
              <div className="w-20 h-20 bg-rose-500/10 border border-rose-500/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                <XCircle className="w-10 h-10 text-rose-500" />
              </div>
              <h1 className="text-2xl font-black text-white mb-2">
                Auction Ended Without Sale
              </h1>
              <p className="text-slate-400 text-sm mb-6">
                The bidding session closed without reaching the required Reserve
                Price set for this item.
              </p>
              <button
                onClick={() => navigate("/auctions")}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-8 py-3.5 rounded-2xl transition border border-slate-700">
                Back to Auctions
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 🚀 6. Active Live Room UI
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 dir-ltr text-left font-sans text-slate-100">
      {/* 🟢 Live Bar Status Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-900/90 border border-slate-800/90 p-4 rounded-3xl mb-6 shadow-2xl backdrop-blur-md gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          {isConnected ? (
            <span className="flex items-center text-emerald-400 text-xs font-bold bg-emerald-950/80 px-3.5 py-1.5 rounded-full border border-emerald-800/60 shadow-inner">
              <Wifi className="w-4 h-4 mr-2 animate-pulse text-emerald-400" />{" "}
              Live Stream Connected
            </span>
          ) : (
            <span className="flex items-center text-rose-400 text-xs font-bold bg-rose-950/80 px-3.5 py-1.5 rounded-full border border-rose-800/60">
              <WifiOff className="w-4 h-4 mr-2" /> Reconnecting to server...
            </span>
          )}

          {isSeller && (
            <span className="flex items-center text-amber-300 text-xs font-extrabold bg-amber-950/80 px-3.5 py-1.5 rounded-full border border-amber-800/60">
              <Eye className="w-4 h-4 mr-1.5 text-amber-400" /> Spectator Mode
              (Seller)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          <Flame className="w-4 h-4 text-amber-500 animate-pulse" />
          <span>eZuction Engine v2.4 Live</span>
        </div>
      </div>

      {/* ⚠️ Real-time bidder notification alerts */}
      {!isSeller && isOutbid && (
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-black p-4 rounded-2xl mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl animate-pulse">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 shrink-0" />
            <span>
              Outbid alert! Another participant placed a higher bid. Bid now to
              reclaim the top spot!
            </span>
          </div>
          <button
            onClick={() => handleBidSubmit(minNextBid)}
            disabled={isSubmitting || timeLeft.totalSec <= 0}
            className="bg-slate-950 text-white px-6 py-2.5 rounded-xl text-xs hover:bg-slate-900 transition disabled:opacity-50 shrink-0 font-extrabold shadow-md border border-slate-800">
            Bid {minNextBid.toLocaleString()} SYP
          </button>
        </div>
      )}

      {!isSeller && isWinning && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold p-4 rounded-2xl mb-6 flex items-center gap-3 shadow-xl border border-emerald-500/30">
          <Trophy className="w-6 h-6 text-amber-300 shrink-0 animate-bounce" />
          <span>
            You are currently the highest bidder! Hold your lead until time
            expires.
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-950/90 border border-rose-800 text-rose-200 p-4 rounded-2xl mb-6 flex justify-between items-center text-sm shadow-lg">
          <span>{errorMessage}</span>
          <button
            onClick={clearError}
            className="font-bold underline mr-2 text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* 📦 Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Auction Panel & Action Controls */}
        <div className="lg:col-span-2 bg-[#111622] rounded-3xl p-6 sm:p-8 border border-slate-800/80 shadow-2xl flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white mb-2 leading-tight">
                  {activeAuction.title}
                </h1>
                <p className="text-xs text-indigo-400 flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified
                  Live Auction powered by Redis Instant Sync
                </p>
              </div>
            </div>

            {/* Price & Countdown Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
              <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800/90 shadow-inner">
                <span className="text-xs text-slate-400 block mb-1 font-medium">
                  Current Highest Bid
                </span>
                <div className="text-3xl sm:text-4xl font-black text-indigo-400 tracking-tight dir-ltr text-left">
                  {currentPrice.toLocaleString()}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    SYP
                  </span>
                </div>
              </div>

              <div
                className={`p-5 rounded-2xl border flex flex-col justify-center ${
                  timeLeft.totalSec < 120 && timeLeft.totalSec > 0
                    ? "bg-rose-950/40 border-rose-800/80 text-rose-400 animate-pulse"
                    : "bg-slate-900/90 border-slate-800 text-slate-300"
                }`}>
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-xs text-slate-400">
                    Time Remaining:
                  </span>
                </div>
                <div className="text-3xl font-mono font-black dir-ltr text-left">
                  {timeLeft.hours > 0 &&
                    `${String(timeLeft.hours).padStart(2, "0")}:`}
                  {String(timeLeft.minutes).padStart(2, "0")}:
                  {String(timeLeft.seconds).padStart(2, "0")}
                </div>
              </div>
            </div>
          </div>

          {/* Action Action Panel (Disabled for Sellers) */}
          {!isSeller ? (
            <div className="pt-6 border-t border-slate-800/80">
              <button
                onClick={() => handleBidSubmit(minNextBid)}
                disabled={isSubmitting || isWinning || timeLeft.totalSec <= 0}
                className="w-full mb-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black py-4 px-6 rounded-2xl transition shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-3 text-lg">
                <TrendingUp className="w-6 h-6" />
                Quick Bid ({minNextBid.toLocaleString()} SYP)
              </button>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="number"
                  value={customBidInput}
                  onChange={(e) => setCustomBidInput(e.target.value)}
                  min={minNextBid}
                  step={bidIncrement}
                  placeholder={`Enter amount > ${minNextBid.toLocaleString()}`}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-left dir-ltr font-bold text-white focus:outline-none focus:border-indigo-500 transition text-base"
                />
                <button
                  onClick={handleCustomBidSubmit}
                  disabled={
                    isSubmitting ||
                    !customBidInput ||
                    Number(customBidInput) < minNextBid ||
                    isWinning ||
                    timeLeft.totalSec <= 0
                  }
                  className="bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-slate-600 text-white font-bold px-6 py-3.5 rounded-2xl transition whitespace-nowrap border border-slate-700 text-sm">
                  Place Custom Bid
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-6 border-t border-slate-800/80 text-center">
              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl text-amber-300 text-xs font-bold">
                You are viewing this auction as the seller. Bidding actions are
                disabled for your account.
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Panel: Leaderboard & Real-Time Bid History */}
        <div className="space-y-6">
          {/* 🏆 Leaderboard Section */}
          <div className="bg-[#111622] rounded-3xl p-5 border border-slate-800/80 shadow-2xl">
            <h3 className="font-bold text-slate-200 mb-4 flex items-center justify-between text-sm border-b border-slate-800/80 pb-3">
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                Top Bidders ({topBidders.length})
              </span>
              <span className="text-[10px] text-slate-500 font-normal">
                Highest Bids
              </span>
            </h3>

            <div className="space-y-2.5 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
              {topBidders.length === 0 ? (
                <div className="text-center text-slate-500 py-6 text-xs">
                  No active bidders in room yet
                </div>
              ) : (
                topBidders.map((b, idx) => (
                  <div
                    key={b.bidderId}
                    className={`p-3 rounded-2xl border flex items-center justify-between text-xs transition ${
                      idx === 0
                        ? "bg-amber-500/10 border-amber-500/40 text-amber-200 shadow-md"
                        : idx === 1
                          ? "bg-slate-800/40 border-slate-700/60"
                          : "bg-slate-900/60 border-slate-800/80"
                    }`}>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400 text-xs shadow">
                          {b.fullName.charAt(0)}
                        </div>
                        {idx === 0 && (
                          <Crown className="w-4 h-4 text-amber-400 absolute -top-2 -left-1" />
                        )}
                        {idx === 1 && (
                          <Medal className="w-3.5 h-3.5 text-slate-300 absolute -top-1.5 -left-1" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-200 flex items-center gap-1">
                          {b.fullName}
                          {user?.id &&
                            String(b.bidderId) === String(user.id) && (
                              <span className="text-[10px] bg-indigo-900 text-indigo-300 px-1.5 rounded">
                                You
                              </span>
                            )}
                        </p>
                        <span className="text-[10px] text-slate-500 block">
                          Total Bids: {b.totalBidsCount}
                        </span>
                      </div>
                    </div>
                    <div className="text-right dir-ltr font-black text-indigo-300 text-sm">
                      {b.highestBid.toLocaleString()}{" "}
                      <span className="text-[10px] text-slate-500">SYP</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 📜 Real-Time Bid History Log */}
          <div className="bg-[#111622] rounded-3xl p-5 border border-slate-800/80 shadow-2xl">
            <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2 text-sm border-b border-slate-800/80 pb-3">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              Live Bid Feed ({bids.length})
            </h3>

            <div className="space-y-2.5 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
              {bids.length === 0 ? (
                <div className="text-center text-slate-500 py-8 text-xs">
                  No bids have been submitted yet
                </div>
              ) : (
                bids.map((bid, index) => (
                  <div
                    key={bid.id || index}
                    className={`p-3 rounded-2xl border transition-all ${
                      index === 0
                        ? "bg-indigo-950/70 border-indigo-500/50 shadow-md animate-fade-in"
                        : "bg-slate-900/50 border-slate-800/80"
                    }`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-300 flex items-center gap-1.5">
                        {bid.bidder?.fullName || "Bidder"}
                        {user?.id &&
                          String(bid.bidder?.id) === String(user.id) && (
                            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                      </span>
                      <span className="text-[10px] text-slate-500 dir-ltr font-mono">
                        {formatBidTime(bid.createdAt)}
                      </span>
                    </div>
                    <div className="text-right dir-ltr font-black text-indigo-400 text-sm">
                      {(bid.amount ?? 0).toLocaleString()}{" "}
                      <span className="text-[10px] text-slate-500">SYP</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
