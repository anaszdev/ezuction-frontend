import React, { useState, useEffect } from "react";
import { Clock, Zap } from "lucide-react";

interface StartCountdownProps {
  startAt: string;
  onLiveStart?: () => void;
}

export const StartCountdown: React.FC<StartCountdownProps> = ({
  startAt,
  onLiveStart,
}) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isLive: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      const diff = new Date(startAt).getTime() - new Date().getTime();

      if (diff <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isLive: true,
        });
        if (onLiveStart) onLiveStart();
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isLive: false,
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [startAt, onLiveStart]);

  if (timeLeft.isLive) {
    return (
      <div className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-xs animate-pulse">
        <Zap className="w-4 h-4 text-emerald-400 fill-emerald-400" />
        <span>Auction Has Started</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-[11px] font-mono text-indigo-300">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          Auction Starts In{" "}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 font-mono text-center dir-ltr">
        <div className="flex flex-col items-center justify-center bg-slate-950/90 border border-indigo-500/20 rounded-xl p-1.5">
          <span className="text-base font-black text-white">
            {String(timeLeft.days).padStart(2, "0")}
          </span>
          <span className="text-[9px] text-slate-400 font-sans">Day</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-slate-950/90 border border-indigo-500/20 rounded-xl p-1.5">
          <span className="text-base font-black text-white">
            {String(timeLeft.hours).padStart(2, "0")}
          </span>
          <span className="text-[9px] text-slate-400 font-sans">Hrs</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-slate-950/90 border border-indigo-500/20 rounded-xl p-1.5">
          <span className="text-base font-black text-white">
            {String(timeLeft.minutes).padStart(2, "0")}
          </span>
          <span className="text-[9px] text-slate-400 font-sans">Min</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-indigo-600/20 border border-indigo-500/40 rounded-xl p-1.5">
          <span className="text-base font-black text-indigo-400">
            {String(timeLeft.seconds).padStart(2, "0")}
          </span>
          <span className="text-[9px] text-indigo-300/80 font-sans">Sec</span>
        </div>
      </div>
    </div>
  );
};

// 👈 أضف هذا السطر في النهاية
export default StartCountdown;
