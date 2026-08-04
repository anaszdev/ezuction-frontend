// src/features/live-auction/components/LivePriceHeader.tsx
import React from "react";
import { Flame, Users, Clock, Zap, CheckCircle2 } from "lucide-react";
import { Bidder } from "./useAuctionSocket";

interface LivePriceHeaderProps {
  currentPrice: number;
  lastBidder?: Bidder | null;
  isWinning: boolean;
  participantsCount: number;
  minutes: string;
  seconds: string;
  milliseconds: number;
  isCritical: boolean;
  isExtended: boolean;
}

export const LivePriceHeader: React.FC<LivePriceHeaderProps> = ({
  currentPrice,
  lastBidder,
  isWinning,
  participantsCount,
  minutes,
  seconds,
  milliseconds,
  isCritical,
  isExtended,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl dir-rtl">
      {/* الشريط العلوي: شارة البث + عدد الحاضرين */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <Flame className="w-4 h-4" />
          <span>بث مباشر حي</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/80 px-3 py-1 rounded-full">
          <Users className="w-3.5 h-3.5 text-indigo-400" />
          <span>{participantsCount} متواجدون الآن</span>
        </div>
      </div>

      {/* شريط تنبيه تمديد الوقت (Soft Close Effect) */}
      {isExtended && (
        <div className="bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 animate-bounce font-bold">
          <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>
            تم تمديد وقت المزاد نظراً لوجود مزايدة في الثواني الأخيرة!
          </span>
        </div>
      )}

      {/* كارت السعر والعداد */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center bg-slate-950/90 border border-slate-800/80 rounded-2xl p-4">
        {/* السعر الحالي */}
        <div className="text-right">
          <span className="text-xs text-slate-400 font-semibold block mb-0.5">
            السعر الأعلى الحالي
          </span>
          <div className="text-3xl md:text-4xl font-black text-white font-mono tracking-tight transition-all">
            ${currentPrice.toLocaleString()}
          </div>

          {lastBidder && (
            <div className="flex items-center gap-2 text-xs mt-2">
              <span className="text-slate-400">المتصدر:</span>
              <span className="text-indigo-400 font-bold">
                {lastBidder.fullName}
              </span>
              {isWinning && (
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> أنت المتصدر
                </span>
              )}
            </div>
          )}
        </div>

        {/* مؤقت العد التنازلي الحرج */}
        <div className="flex flex-col items-end justify-center pt-2 md:pt-0 border-t md:border-t-0 md:border-r border-slate-800 md:pr-4">
          <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>الوقت المتبقي:</span>
          </div>

          <div
            className={`font-mono font-black text-2xl tracking-wider transition-colors dir-ltr ${
              isCritical ? "text-red-500 animate-pulse" : "text-amber-400"
            }`}>
            {minutes}:{seconds}.<span className="text-sm">{milliseconds}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
