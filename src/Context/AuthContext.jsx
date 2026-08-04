import React, { createContext, useState, useEffect, useCallback } from "react";
import { AuthService } from "./../service/auth.service";
import { Lock, ShieldCheck, KeyRound } from "lucide-react";

export const AuthContext = createContext(null);

/* =========================================================
   🔐 Auth Loading Component (طابع أمان وحماية احترافي)
   ========================================================= */
const AuthLoadingSpinner = () => {
  return (
    <div className="fixed inset-0 z-50 bg-[#030508]/95 backdrop-blur-xl flex items-center justify-center select-none">
      {/* خلفية تدرج خفيفة مع تأثير الشبكة */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-950/20 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

      <div className="relative flex flex-col items-center justify-center gap-5 z-10">
        {/* حاوية القفل الأمنية المضيئة */}
        <div className="relative flex items-center justify-center">
          {/* هالة النيون المضيئة */}
          <div className="absolute inset-0 bg-indigo-500/25 rounded-3xl blur-2xl animate-pulse" />

          {/* حلقة التدوير الخارجية (Spinning Ring) */}
          <div className="absolute -inset-3 rounded-3xl border-2 border-indigo-500/20 border-t-indigo-500 animate-spin [animation-duration:2.5s]" />

          {/* الصندوق الحاضن للقفل */}
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/60 border border-indigo-500/30 flex items-center justify-center shadow-[0_0_35px_rgba(99,102,241,0.2)]">
            <Lock className="w-9 h-9 text-indigo-400 animate-bounce" />
          </div>

          {/* درع الأمان المصغر بالأسفل */}
          <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-slate-900 border border-indigo-400/50 flex items-center justify-center text-emerald-400 shadow-lg">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>

        {/* نصوص حالة التحقق والأمان */}
        <div className="text-center space-y-1.5">
          <div className="flex items-center justify-center gap-2 text-xs font-mono font-bold text-indigo-300 tracking-wider uppercase animate-pulse">
            <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
            <span>Verifying Session & Credentials...</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>eZuction End-to-End Encryption</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   🔑 Auth Provider Component
   ========================================================= */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const initAuth = useCallback(async () => {
    try {
      const data = await AuthService.refreshSession();
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false); // 👈 لن يتم فتح التطبيق إلا بعد اكتمال التجديد
    }
  }, []);

  useEffect(() => {
    initAuth();

    const handleUnauthorized = () => setUser(null);
    window.addEventListener("auth:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [initAuth]);

  const loginWithGoogle = async (idToken) => {
    setIsLoading(true);
    try {
      const data = await AuthService.loginWithGoogle(idToken);
      setUser(data.user);
      return data;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await AuthService.logout();
    } finally {
      setUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        loginWithGoogle,
        logout,
      }}>
      {/* 🛑 حماية جوهرية: عدم رندر المكونات قبل التأكد من الجلسة لمنع سباق الطلبات */}
      {isLoading ? <AuthLoadingSpinner /> : children}
    </AuthContext.Provider>
  );
}
