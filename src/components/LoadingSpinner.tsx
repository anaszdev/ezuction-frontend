import React from "react";
import { Banknote, ShieldCheck } from "lucide-react";

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Loading Secure Assets...",
  fullScreen = true,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 select-none">
      {/* حاوية اللوجو مع تأثير النيون الأخضر الكاش */}
      <div className="relative flex items-center justify-center">
        {/* هالة مضيئة خلف الأيقونة */}
        <div className="absolute inset-0 bg-emerald-500/20 rounded-3xl blur-xl animate-pulse" />

        {/* الصندوق الحاضن */}
        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.15)]">
          <Banknote className="w-10 h-10 text-emerald-400 animate-bounce" />
        </div>

        {/* شارة حماية صغيرة */}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-900 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-lg">
          <ShieldCheck className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* النصوص بستايل المال والأعمال */}
      <div className="text-center space-y-1">
        {message && (
          <span className="text-xs font-mono font-bold text-emerald-400 tracking-widest uppercase animate-pulse">
            {message}
          </span>
        )}
        <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>eZuction Financial Gateway</span>
        </div>
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#030508]/95 backdrop-blur-xl flex items-center justify-center">
        {/* خلفية جمالية خفيفة */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-950/10 via-transparent to-transparent pointer-events-none" />
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
