// src/features/live-auction/components/PostAuctionCard.tsx
import React from "react";
import { Trophy, AlertCircle, RefreshCw, ArrowLeft } from "lucide-react";

interface PostAuctionCardProps {
  status: string;
  winnerId: string | null;
  currentUserId: string;
  finalPrice: number;
  onNavigateCheckout?: () => void;
  onBackToExplore?: () => void;
}

export const PostAuctionCard: React.FC<PostAuctionCardProps> = ({
  status,
  winnerId,
  currentUserId,
  finalPrice,
  onNavigateCheckout,
  onBackToExplore,
}) => {
  const isWinner = winnerId === currentUserId && status === "COMPLETED";

  // 🏆 حالة 1: أنت الفائز بالمزاد
  if (isWinner) {
    return (
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-3xl p-6 text-center shadow-2xl relative overflow-hidden dir-rtl">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-16 h-16 bg-amber-500/20 border border-amber-500/40 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-400">
          <Trophy className="w-8 h-8 animate-bounce" />
        </div>

        <h3 className="text-2xl font-black text-white mb-1">
          مبروك! فزت بالمزاد 🎉
        </h3>
        <p className="text-slate-400 text-xs mb-4">
          رسى المزاد عليك بسعر نهائي قدره{" "}
          <span className="text-amber-400 font-bold font-mono">
            ${finalPrice.toLocaleString()}
          </span>
        </p>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-right text-xs text-slate-300 space-y-1 mb-5">
          <p>• تم تحويل العربون المحجوز لتأكيد عملية الشراء.</p>
          <p>• يرجى إكمال دفع المبلغ المتبقي لترتيب الاستلام.</p>
        </div>

        <button
          onClick={onNavigateCheckout}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-black rounded-xl text-sm shadow-lg shadow-amber-500/10 transition-all active:scale-95 flex items-center justify-center gap-2">
          <span>متابعة إتمام الدفع والاستلام</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // 🛑 حالة 2: انتهى المزاد وفاز شخص آخر
  if (status === "COMPLETED") {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center dir-rtl">
        <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-3 text-slate-400">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-white mb-1">انتهى المزاد</h3>
        <p className="text-slate-400 text-xs mb-4">
          تم بيع العنصر بمبلغ{" "}
          <span className="text-white font-mono font-bold">
            ${finalPrice.toLocaleString()}
          </span>
        </p>
        <p className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 py-2 rounded-lg mb-4">
          ✓ تم فك حجز العربون وإعادة المبلغ كاملاً إلى محفظتك المتاحة.
        </p>
        <button
          onClick={onBackToExplore}
          className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-all">
          تصفح المزادات المتاحة
        </button>
      </div>
    );
  }

  // 📉 حالة 3: لم يتم الوصول للحد السري (RESERVE_NOT_MET) أو نقص عدد المشاركين
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center dir-rtl">
      <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center mx-auto mb-3 text-amber-400">
        <RefreshCw className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-bold text-white mb-1">
        أُغلق المزاد دون بيع
      </h3>
      <p className="text-slate-400 text-xs mb-4">
        {status === "RESERVE_NOT_MET"
          ? "لم يصل أعلى عرض للمبلغ السري المعتمد من البائع."
          : "تم إلغاء المزاد لعدم اكتمال النصاب المطلوب من المزايدين."}
      </p>
      <p className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 py-2 rounded-lg mb-4">
        ✓ تم فك حجز العربون فوراً وإعادته إلى محفظتك.
      </p>
      <button
        onClick={onBackToExplore}
        className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-all">
        العودة للرئيسية
      </button>
    </div>
  );
};
