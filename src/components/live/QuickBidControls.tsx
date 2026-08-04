// src/features/live-auction/components/QuickBidControls.tsx
import React, { useState } from "react";
import { ArrowUpRight, AlertCircle } from "lucide-react";

interface QuickBidControlsProps {
  currentPrice: number;
  minIncrement: number;
  onBid: (amount: number) => void;
  isDisabled: boolean;
  errorMessage?: string | null;
}

export const QuickBidControls: React.FC<QuickBidControlsProps> = ({
  currentPrice,
  minIncrement,
  onBid,
  isDisabled,
  errorMessage,
}) => {
  const [customAmount, setCustomAmount] = useState<string>("");

  const increments = [
    { label: `+${minIncrement}`, value: minIncrement },
    { label: `+${minIncrement * 2}`, value: minIncrement * 2 },
    { label: `+${minIncrement * 5}`, value: minIncrement * 5 },
  ];

  const handleCustomBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customAmount);
    if (parsed > currentPrice) {
      onBid(parsed);
      setCustomAmount("");
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3 dir-rtl">
      <span className="text-xs text-slate-400 font-bold block">
        تقديم مزايدة فورية:
      </span>

      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* أزرار المزايدة السريعة */}
      <div className="grid grid-cols-3 gap-2">
        {increments.map((step) => {
          const targetPrice = currentPrice + step.value;
          return (
            <button
              key={step.value}
              disabled={isDisabled}
              onClick={() => onBid(targetPrice)}
              className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-2 rounded-2xl transition-all shadow-lg shadow-indigo-600/10 flex flex-col items-center justify-center gap-0.5">
              <span className="text-sm font-black">{step.label}</span>
              <span className="text-[10px] text-indigo-200 font-mono font-normal">
                (${targetPrice.toLocaleString()})
              </span>
            </button>
          );
        })}
      </div>

      {/* ادخال مبلغ مخصص */}
      <form onSubmit={handleCustomBidSubmit} className="flex gap-2 pt-1">
        <input
          type="number"
          placeholder={`أدخل مبلغاً أكبر من ${currentPrice}`}
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
          min={currentPrice + minIncrement}
          disabled={isDisabled}
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 font-mono dir-rtl"
        />
        <button
          type="submit"
          disabled={
            isDisabled || !customAmount || Number(customAmount) <= currentPrice
          }
          className="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1">
          <span>مزايدة</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
