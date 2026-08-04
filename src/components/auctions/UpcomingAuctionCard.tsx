import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  ShieldCheck,
  Calendar,
  MapPin,
  Tag,
  Gavel,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  Radio,
  Trash2,
  Store,
  PlayCircle,
} from "lucide-react";
import { StartCountdown } from "./StartCountdown";
import { UpcomingAuction } from "../../types/auction";
import { socket } from "../../service/socket";

interface CardProps {
  initialAuction: UpcomingAuction;
  isSubscribed?: boolean;
  isSeller?: boolean; // 👈 Identifies if current user is the seller/owner
  onRegisterClick?: (auctionId: string) => void;
  onUnsubscribeClick?: (auctionId: string) => void; // 👈 Unsubscribe for participant
  onCancelAuctionClick?: (auctionId: string) => void; // 👈 Cancel entire auction for seller
  onGoLiveClick?: (auctionId: string) => void; // 👈 Redirect to live room
  onCardClick?: (auctionId: string) => void;
}

export const UpcomingAuctionCard: React.FC<CardProps> = ({
  initialAuction,
  isSubscribed = false,
  isSeller = false,
  onRegisterClick,
  onUnsubscribeClick,
  onCancelAuctionClick,
  onGoLiveClick,
  onCardClick,
}) => {
  const navigate = useNavigate();

  const [auction, setAuction] = useState<UpcomingAuction>(initialAuction);
  const [subscribersCount, setSubscribersCount] = useState<number>(
    initialAuction.subscribersCount || 0,
  );
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [hasNewSubscriber, setHasNewSubscriber] = useState(false);

  // 🔴 Live auction state (LIVE)
  const [isLive, setIsLive] = useState<boolean>(false);

  // ⏱️ Check cancellation lock (if 15 minutes or less remain or already LIVE)
  const [isCancelLocked, setIsCancelLocked] = useState<boolean>(false);

  useEffect(() => {
    const checkStatus = () => {
      if (!auction.startAt) return;
      const startTime = new Date(auction.startAt).getTime();
      const endTime = auction.endAt
        ? new Date(auction.endAt).getTime()
        : Infinity;
      const now = Date.now();

      // Check if live by time or status from backend
      const liveByTime = now >= startTime && now < endTime;
      const liveByStatus = auction.status === "LIVE";

      const currentlyLive = liveByTime || liveByStatus;
      setIsLive(currentlyLive);

      // Lock cancellation (seller or subscriber) if <= 15 minutes or already live
      const diffInMinutes = (startTime - now) / (1000 * 60);
      setIsCancelLocked(diffInMinutes <= 15 || currentlyLive);
    };

    checkStatus();
    const interval = setInterval(checkStatus, 10000); // Check status every 10 sec
    return () => clearInterval(interval);
  }, [auction.startAt, auction.endAt, auction.status]);

  useEffect(() => {
    setAuction(initialAuction);
    if (
      initialAuction.subscribersCount !== undefined &&
      initialAuction.subscribersCount !== subscribersCount
    ) {
      setSubscribersCount(initialAuction.subscribersCount);
      setHasNewSubscriber(true);
      const timer = setTimeout(() => setHasNewSubscriber(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [initialAuction]);

  console.log("Props initialAuction:", initialAuction);

  useEffect(() => {
    if (!socket || !auction.id) return;

    socket.emit("joinAuctionRoom", { auctionId: auction.id });

    const handleSubscriptionUpdate = (data: {
      auctionId: string;
      subscribersCount: number;
    }) => {
      if (data.auctionId === auction.id) {
        setSubscribersCount(data.subscribersCount);
        setHasNewSubscriber(true);
        setTimeout(() => setHasNewSubscriber(false), 2000);
      }
    };

    socket.on("auctionSubscriptionUpdated", handleSubscriptionUpdate);

    return () => {
      socket.emit("leaveAuctionRoom", { auctionId: auction.id });
      socket.off("auctionSubscriptionUpdated", handleSubscriptionUpdate);
    };
  }, [auction.id]);

  const handleCardNavigate = () => {
    if (isLive) {
      handleGoToLive();
      return;
    }

    if (onCardClick) {
      onCardClick(auction.id);
    } else {
      navigate(`/auctions/${auction.id}`);
    }
  };

  const handleGoToLive = () => {
    if (onGoLiveClick) {
      onGoLiveClick(auction.id);
    } else {
      navigate(`/auctions/live/${auction.id}`);
    }
  };

  const formatEndDate = (dateStr: string) => {
    if (!dateStr) return "N/A";
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(dateStr));
  };

  return (
    <div
      onClick={handleCardNavigate}
      className={`group relative flex flex-col justify-between rounded-3xl bg-slate-900/90 border transition-all duration-300 overflow-hidden shadow-2xl dir-ltr cursor-pointer ${
        isLive
          ? "border-rose-500/60 shadow-rose-500/10 hover:border-rose-400"
          : isSeller
            ? "border-indigo-500/40 hover:border-indigo-400"
            : isSubscribed
              ? "border-emerald-500/30 hover:border-emerald-500/60"
              : "border-white/10 hover:border-indigo-500/50"
      }`}>
      <div>
        {/* 🖼️ Image Cover & Badges */}
        <div className="relative h-56 w-full bg-slate-950 overflow-hidden">
          <img
            src={auction.images[0]}
            alt={auction.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/40" />

          {/* Top Badges */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-xs font-medium text-slate-200">
                <Tag className="w-3.5 h-3.5 text-indigo-400" />
                {auction.category}
              </span>

              {/* Live Auction Badge */}
              {isLive && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-600 text-white text-xs font-black animate-pulse shadow-lg shadow-rose-600/30">
                  <Radio className="w-3.5 h-3.5 text-white animate-spin" />
                  Live Now
                </span>
              )}

              {/* Seller Badge */}
              {isSeller && !isLive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-600/90 backdrop-blur-md border border-indigo-400/30 text-[11px] font-bold text-white">
                  <Store className="w-3.5 h-3.5" />
                  Your Auction
                </span>
              )}
            </div>

            {/* Subscriber Count */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl backdrop-blur-md border text-xs font-bold transition-all duration-300 ${
                hasNewSubscriber
                  ? "bg-emerald-500/30 border-emerald-400 text-emerald-300 scale-110 shadow-lg shadow-emerald-500/20"
                  : "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
              }`}>
              <Users
                className={`w-3.5 h-3.5 ${
                  hasNewSubscriber
                    ? "animate-bounce text-emerald-400"
                    : "text-indigo-400"
                }`}
              />
              <span>
                {subscribersCount} Subscriber{subscribersCount !== 1 ? "s" : ""}
              </span>
              {hasNewSubscriber && (
                <Sparkles className="w-3 h-3 text-emerald-300 animate-spin" />
              )}
            </span>
          </div>

          {/* Location */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1 px-3 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
            <span>{auction.city}</span>
          </div>
        </div>

        {/* 📝 Content & Description */}
        <div className="p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
              {auction.title}
            </h3>

            <div className="mt-1">
              <p
                className={`text-xs text-slate-400 leading-relaxed ${
                  !showFullDescription ? "line-clamp-2" : ""
                }`}>
                {auction.description}
              </p>
              {auction.description && auction.description.length > 80 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFullDescription(!showFullDescription);
                  }}
                  className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
                  {showFullDescription ? (
                    <>
                      <span>Show Less</span>
                      <ChevronUp className="w-3 h-3" />
                    </>
                  ) : (
                    <>
                      <span>Read Full Description</span>
                      <ChevronDown className="w-3 h-3" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Countdown Timer or Live Indicator */}
          {isLive ? (
            <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-center justify-between text-rose-300 text-xs font-bold">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                Live Bidding in Progress!
              </span>
              <PlayCircle className="w-5 h-5 text-rose-400" />
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/25">
              <StartCountdown startAt={auction.startAt} />
            </div>
          )}

          {/* Deposit & End Date Details */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />{" "}
                Required Deposit
              </span>
              <span className="mt-1 font-bold font-mono text-emerald-400 text-sm">
                {auction.depositRequired
                  ? `${auction.depositRequired.toLocaleString()} SYP`
                  : "No Deposit"}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" /> Ends On
              </span>
              <span className="mt-1 font-bold text-slate-200 text-[11px] truncate">
                {formatEndDate(auction.endAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 💰 Price & Action Button Based on Role and Status */}
      <div className="p-5 pt-0 space-y-3">
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/80 border border-white/5">
          <span className="text-xs font-medium text-slate-400">
            Starting Price
          </span>
          <span className="text-base font-black text-white font-mono dir-ltr">
            {auction.startingPrice?.toLocaleString()} SYP
          </span>
        </div>

        {/* 🔴 Case 1: Live Now */}
        {isLive ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleGoToLive();
            }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-xs bg-gradient-to-r from-rose-600 via-rose-500 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white active:scale-[0.98] transition-all shadow-xl shadow-rose-600/30 animate-pulse">
            <Radio className="w-4 h-4 animate-spin" />
            <span>Join Live Room Now 🔴</span>
          </button>
        ) : isSeller ? (
          /* 🏪 Case 2: Current User is the Seller */
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
              <Store className="w-4 h-4 text-indigo-400" />
              <span>You own this auction</span>
            </div>

            {isCancelLocked ? (
              <div className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800/80 border border-rose-500/20 text-rose-400 text-[11px] font-medium text-center cursor-not-allowed">
                <Clock className="w-4 h-4 shrink-0 text-rose-400" />
                <span>Cannot cancel (Less than 15 mins remaining)</span>
              </div>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onCancelAuctionClick) {
                    onCancelAuctionClick(auction.id);
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 active:scale-[0.98] transition-all">
                <Trash2 className="w-4 h-4" />
                <span>Cancel Auction Entirely</span>
              </button>
            )}
          </div>
        ) : isSubscribed ? (
          /* ✅ Case 3: User is Subscribed */
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>You are registered for this auction</span>
            </div>

            {isCancelLocked ? (
              <div className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800/80 border border-rose-500/20 text-rose-400 text-[11px] font-medium text-center cursor-not-allowed">
                <Clock className="w-4 h-4 shrink-0 text-rose-400" />
                <span>Cannot unsubscribe (Less than 15 mins remaining)</span>
              </div>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onUnsubscribeClick) {
                    onUnsubscribeClick(auction.id);
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 active:scale-[0.98] transition-all">
                <XCircle className="w-4 h-4" />
                <span>Unsubscribe & Refund Deposit</span>
              </button>
            )}
          </div>
        ) : (
          /* 🔍 Case 4: General Unregistered State */
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onRegisterClick) {
                onRegisterClick(auction.id);
              }
            }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white transition-all shadow-lg shadow-indigo-600/25">
            <Gavel className="w-4 h-4" />
            <span>
              Reserve Deposit & Register (
              {auction.depositRequired?.toLocaleString()} SYP)
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
