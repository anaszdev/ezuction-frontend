import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { apiClient } from "../api/apiClient";
import LoadingSpinner from "../components/LoadingSpinner"; // تأكد من صحة المسار للملف
export interface User {
  id: string;
  email: string;
  fullName: string;
  username: string | null;
  isProfileCompleted: boolean;
  picture: string | null;
  phone: string | null;
  googleId: string;
  role: "USER" | "ADMIN" | "AGENT";
  balance: number;
  frozenBalance: number;
  createdAt: string;
  updatedAt: string;
  lastSeenAt: string | null;
  deviceId: string | null;
  ipAddress: string | null;
  isActive: boolean;
}

export const MyProfile: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"details" | "wallet">("details");

  const [formData, setFormData] = useState({
    username: "",
    phone: "",
  });

  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [updateSuccess, setUpdateSuccess] = useState<boolean>(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [imgError, setImgError] = useState<boolean>(false);

  const successTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchUserProfile();

    return () => {
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, []);

  const populateFormData = (userData: User) => {
    setFormData({
      username: userData.username ?? "",
      phone: userData.phone ?? "",
    });
  };

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get<User>("/users/me");

      setUser(response.data);
      populateFormData(response.data);
      setImgError(false);
    } catch (err: unknown) {
      console.error("Error fetching user profile:", err);
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "فشل في جلب بيانات المستخدم");
      } else {
        setError("حدث خطأ غير متوقع");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateError(null);
    setUpdateSuccess(false);

    const updatedUsername = formData.username.trim() || null;
    const updatedPhone = formData.phone.trim() || null;

    try {
      setIsUpdating(true);

      const response = await apiClient.patch<User>("/users/me", {
        username: updatedUsername,
        phone: updatedPhone,
      });

      setUser((prevUser) => {
        if (!prevUser) return response.data;

        const updatedUser: User = {
          ...prevUser,
          ...response.data,
          fullName: response.data?.fullName || prevUser.fullName,
          picture: response.data?.picture || prevUser.picture,
          username: updatedUsername,
          phone: updatedPhone,
        };

        populateFormData(updatedUser);
        return updatedUser;
      });

      setUpdateSuccess(true);

      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      successTimerRef.current = setTimeout(() => {
        setUpdateSuccess(false);
      }, 4000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setUpdateError(err.response?.data?.message || "حدث خطأ أثناء التحديث");
      } else {
        setUpdateError("حدث خطأ غير متوقع أثناء الحفظ");
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResetForm = () => {
    if (user) {
      populateFormData(user);
      setUpdateError(null);
    }
  };

  if (loading) {
    return <LoadingSpinner message="profile loading.." />;
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-[#05070D] flex flex-col items-center justify-center text-red-400 font-mono text-sm p-4 text-center">
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-red-500/20 backdrop-blur-xl max-w-md w-full shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-4 text-xl">
            ⚠️
          </div>
          <p className="mb-6 text-slate-300 font-sans text-sm">
            {error || "لم يتم العثور على بيانات الحساب"}
          </p>
          <button
            onClick={fetchUserProfile}
            className="w-full py-3 bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700 hover:border-slate-600 rounded-xl text-white text-xs font-semibold hover:shadow-lg transition-all cursor-pointer">
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  const safeBalance = Number(user?.balance ?? 0);
  const safeFrozenBalance = Number(user?.frozenBalance ?? 0);
  const totalAccountValue = safeBalance + safeFrozenBalance;

  return (
    <div
      className="min-h-screen bg-[#05070D] text-slate-100 font-sans py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-indigo-500 selection:text-white"
      dir="rtl">
      {/* BACKGROUND DECORATIVE ELEMENTS */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-gradient-to-b from-indigo-600/15 via-purple-600/5 to-transparent blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute top-1/3 -right-20 w-80 h-80 bg-emerald-500/10 blur-[130px] pointer-events-none rounded-full" />
      <div className="absolute top-2/3 -left-20 w-80 h-80 bg-indigo-500/10 blur-[130px] pointer-events-none rounded-full" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-5xl mx-auto space-y-8 relative z-10">
        {/* HEADER CARD */}
        <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-80" />
          <div className="absolute -right-20 -bottom-20 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-700 pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-right">
              {/* Profile Avatar */}
              <div className="relative group/avatar">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur opacity-30 group-hover/avatar:opacity-75 transition duration-500" />
                {user.picture && !imgError ? (
                  <img
                    src={user.picture}
                    alt={user.fullName}
                    onError={() => setImgError(true)}
                    className="relative w-24 h-24 rounded-2xl object-cover border border-slate-700/80 shadow-2xl"
                  />
                ) : (
                  <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-900 to-slate-900 border border-indigo-400/30 flex items-center justify-center text-3xl font-extrabold font-mono text-white shadow-2xl">
                    {user.fullName
                      ? user.fullName.substring(0, 2).toUpperCase()
                      : "US"}
                  </div>
                )}
                {user.isActive && (
                  <span
                    className="absolute -bottom-1 -left-1 w-4 h-4 bg-emerald-500 border-2 border-[#090D16] rounded-full shadow-lg shadow-emerald-500/50"
                    title="حساب نشط"
                  />
                )}
              </div>

              {/* User Identity Details */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    {user.fullName}
                  </h1>

                  <span
                    className={`px-3 py-1 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider border backdrop-blur-md ${
                      user.role === "ADMIN"
                        ? "bg-purple-500/10 border-purple-500/30 text-purple-300 shadow-lg shadow-purple-500/10"
                        : user.role === "AGENT"
                          ? "bg-blue-500/10 border-blue-500/30 text-blue-300 shadow-lg shadow-blue-500/10"
                          : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300 shadow-lg shadow-indigo-500/10"
                    }`}>
                    {user.role}
                  </span>

                  {user.isProfileCompleted ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Completed
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[10px] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      Incompleted{" "}
                    </span>
                  )}
                </div>

                <p className="text-xs font-mono text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                  <span className="text-slate-500">✉️</span> {user.email}
                </p>

                {/* Username & Phone Highlights */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  <div className="px-3 py-1 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs font-mono flex items-center gap-2 shadow-inner">
                    <span className="text-slate-500 text-[11px]">
                      Username:
                    </span>
                    <span className="font-bold text-indigo-300">
                      {user.username ? `@${user.username}` : "Not Provided"}
                    </span>
                  </div>

                  <div className="px-3 py-1 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs font-mono flex items-center gap-2 shadow-inner">
                    <span className="text-slate-500 text-[11px]">Phone:</span>
                    <span className="font-bold text-emerald-400">
                      {user.phone ? user.phone : "Not Provided"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Wallet Summary */}
            <div className="w-full md:w-auto bg-slate-950/90 p-4 rounded-2xl border border-slate-800/80 backdrop-blur-xl flex flex-col sm:flex-row items-center gap-6 shadow-xl">
              <div className="text-center sm:text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider mb-0.5">
                  Available Balance{" "}
                </span>
                <span className="text-2xl font-black font-mono text-emerald-400 tracking-tight">
                  $
                  {safeBalance.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="h-8 w-[1px] bg-slate-800/80 hidden sm:block" />
              <div className="text-center sm:text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider mb-0.5">
                  Froozen Balance{" "}
                </span>
                <span className="text-2xl font-black font-mono text-amber-400 tracking-tight">
                  $
                  {safeFrozenBalance.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TABS NAVIGATION */}
        <div className="flex items-center gap-3 border-b border-slate-800/80 pb-3">
          <button
            onClick={() => setActiveTab("details")}
            className={`px-6 py-3 rounded-2xl text-xs font-bold font-mono transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
              activeTab === "details"
                ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/25 border border-indigo-500/30 scale-[1.02]"
                : "text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/50"
            }`}>
            <span>👤</span>Personal Information
          </button>

          <button
            onClick={() => setActiveTab("wallet")}
            className={`px-6 py-3 rounded-2xl text-xs font-bold font-mono transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
              activeTab === "wallet"
                ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/25 border border-indigo-500/30 scale-[1.02]"
                : "text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/50"
            }`}>
            <span>💳</span> Wallet And Balance
          </button>
        </div>

        {/* ALERTS */}
        {updateSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center justify-between backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2">
              <span className="text-base">✓</span>
              <span>Information Has Been Updated Successfully</span>
            </div>
            <button
              onClick={() => setUpdateSuccess(false)}
              className="text-emerald-400 hover:text-emerald-200 text-lg font-bold px-2">
              ×
            </button>
          </div>
        )}

        {updateError && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center justify-between backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>{updateError}</span>
            </div>
            <button
              onClick={() => setUpdateError(null)}
              className="text-red-400 hover:text-red-200 text-lg font-bold px-2">
              ×
            </button>
          </div>
        )}

        {/* TAB 1: PERSONAL DETAILS */}
        {activeTab === "details" && (
          <form
            onSubmit={handleProfileUpdate}
            className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 space-y-6 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Update Basic Information{" "}
              </h2>
              <span className="text-[11px] font-mono text-slate-500">
                الحقول المقفلة مزامنة مع المزادات
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Full Name (Disabled) */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-400 block">
                  Fullname{" "}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={user.fullName}
                    disabled
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-400 text-xs cursor-not-allowed font-medium pr-10"
                  />
                  <span className="absolute right-3.5 top-3.5 text-slate-600 text-xs">
                    🔒
                  </span>
                </div>
              </div>

              {/* Email (Disabled) */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-400 block">
                  Email (Gmail)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-400 text-xs cursor-not-allowed font-medium pr-10"
                  />
                  <span className="absolute right-3.5 top-3.5 text-slate-600 text-xs">
                    🔒
                  </span>
                </div>
              </div>

              {/* Username (Editable) */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-indigo-300 block font-semibold">
                  Username{" "}
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  placeholder="Choose Unique Username"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200 font-mono placeholder:text-slate-600"
                />
              </div>

              {/* Phone (Editable) */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-indigo-300 block font-semibold">
                  Phone Number{" "}
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="+963..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200 font-mono placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800/80 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleResetForm}
                disabled={isUpdating}
                className="px-5 py-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 font-semibold text-xs tracking-wide transition-all border border-slate-800 cursor-pointer disabled:opacity-50">
                Undo{" "}
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold text-xs tracking-wide transition-all shadow-lg shadow-indigo-600/25 active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-2">
                {isUpdating && (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                {isUpdating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: WALLET DETAILS */}
        {activeTab === "wallet" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Available Balance */}
              <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden group hover:border-emerald-500/30 transition-all">
                <div className="absolute top-0 inset-x-0 h-[1px] bg-emerald-500/40" />
                <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block font-semibold">
                  Available Balance{" "}
                </span>
                <div className="text-3xl font-black font-mono text-emerald-400 my-2 tracking-tight">
                  ${safeBalance.toFixed(2)}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed"></p>
              </div>

              {/* Card 2: Frozen Balance */}
              <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden group hover:border-amber-500/30 transition-all">
                <div className="absolute top-0 inset-x-0 h-[1px] bg-amber-500/40" />
                <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block font-semibold">
                  Frozen Balance{" "}
                </span>
                <div className="text-3xl font-black font-mono text-amber-400 my-2 tracking-tight">
                  ${safeFrozenBalance.toFixed(2)}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed"></p>
              </div>

              {/* Card 3: Total Portfolio */}
              <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden group hover:border-indigo-500/30 transition-all">
                <div className="absolute top-0 inset-x-0 h-[1px] bg-indigo-500/40" />
                <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block font-semibold"></span>
                <div className="text-3xl font-black font-mono text-indigo-400 my-2 tracking-tight">
                  ${totalAccountValue.toFixed(2)}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed"></p>
              </div>
            </div>

            {/* Deposit CTA Action Box */}
            <div className="rounded-3xl bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-slate-900/80 border border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 backdrop-blur-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="space-y-1 text-center sm:text-right relative z-10">
                <h3 className="text-base font-bold text-white font-mono flex items-center justify-center sm:justify-start gap-2">
                  <span>💳</span>?Do You Want To Charge Your Wallet
                </h3>
                <p className="text-xs text-slate-400">
                  You Request To Get Your Wallet Charged{" "}
                </p>
              </div>

              <Link
                to="/deposit"
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-mono text-xs font-bold transition-all shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/40 whitespace-nowrap active:scale-95 cursor-pointer relative z-10">
                Charge Your Wallet Now{" "}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
