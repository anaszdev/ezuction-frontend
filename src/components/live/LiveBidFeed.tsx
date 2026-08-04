// src/features/live-auction/components/LiveBidFeed.tsx
import React from "react";
import { History, User } from "lucide-react";
import { BidItem } from "./useAuctionSocket";

interface LiveBidFeedProps {
  bidsHistory: BidItem[];
  currentUserId: string;
}

export const LiveBidFeed: React.FC<LiveBidFeedProps> = ({
  bidsHistory,
  currentUserId,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3 dir-rtl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="text-xs text-slate-300 font-bold flex items-center gap-1.5">
          <History className="w-4 h-4 text-indigo-400" />
          <span>سجل المزايدات الحية</span>
        </span>
        <span className="text-[10px] text-slate-500 font-mono">
          {bidsHistory.length} مزايدة
        </span>
      </div>

      <div className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
        {bidsHistory.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">
            لا توجد مزايدات حتى الآن. كن أول من يضع مزايدته!
          </p>
        ) : (
          bidsHistory.map((bid, index) => {
            const isMe = bid.lastBidderId === currentUserId;
            const isTop = index === 0;

            return (
              <div
                key={bid.createdAt + index}
                className={`flex items-center justify-between text-xs p-3 rounded-2xl transition-all border ${
                  isTop
                    ? "bg-indigo-950/40 border-indigo-500/40 text-indigo-100 shadow-md"
                    : "bg-slate-950/50 border-slate-800/80 text-slate-300"
                }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                    {bid.bidder?.picture ? (
                      <img
                        src={bid.bidder.picture}
                        alt={bid.bidder.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-4 h-4 text-slate-400" />
                    )}
                  </div>

                  <div className="flex flex-col">
                    <span className="font-bold flex items-center gap-1">
                      {bid.bidder?.fullName || "مزايد"}
                      {isMe && (
                        <span className="text-[9px] bg-indigo-500/30 text-indigo-300 px-1.5 py-0.2 rounded">
                          أنت
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(bid.createdAt).toLocaleTimeString("ar-EG", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                <div className="text-left font-mono font-black text-sm text-white">
                  ${bid.amount.toLocaleString()}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
