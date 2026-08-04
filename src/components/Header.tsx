import React, { useState } from "react";
import {
  Gavel,
  Info,
  Mail,
  LogIn,
  ChevronDown,
  Menu,
  X,
  User as UserIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

// 💡 يمكنك تغيير مسار اللوغو هنا بكل سهولة
import logoImg from "../assets/logo.png"; // 👈 استورد اللوغو الخاص بك من المجلد أو استخدم رابط مباشر

export interface User {
  name?: string;
  fullName?: string;
  avatarUrl?: string;
  picture?: string;
}

interface HeaderProps {
  onOpenAuth: () => void;
  user?: User | null;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAuth, user }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // استخراج الاسم والصورة بغض النظر عن المسمى في البيانات
  const userName = user?.name || user?.fullName || "User";
  const userAvatar =
    user?.avatarUrl ||
    user?.picture ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      userName,
    )}&background=0f172a&color=38bdf8&bold=true`;

  return (
    <header
      dir="ltr"
      className="sticky top-0 z-50 w-full bg-[#080B11]/90 backdrop-blur-2xl border-b border-slate-800/60 shadow-2xl transition-all duration-300 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* 🟢 LEFT: Premium Logo Area */}
        <Link to="/" className="flex items-center gap-3 group cursor-pointer">
          {/* تم ضبط الحجم إلى w-12 h-12 وإزالة الـ padding بالكامل p-0 */}
          <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-slate-900 via-slate-800 to-indigo-950 border border-slate-700/50 shadow-inner group-hover:border-indigo-500/50 transition-all duration-300 shrink-0 overflow-hidden p-0">
            {/* 🖼️ عنصر صورة اللوغو مع تكبير النسبة scale-110 */}
            <img
              src={logoImg}
              alt="eZuction Logo"
              className="w-full h-full object-contain scale-110 group-hover:scale-125 transition-transform duration-300 relative z-10"
            />

            {/* التأثير المضيء الخفيف خلف اللوغو */}
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 group-hover:ring-white/20 transition-all pointer-events-none" />
          </div>

          <div className="flex flex-col">
            <span className="text-base font-bold tracking-wider text-white uppercase group-hover:text-indigo-400 transition-colors">
              eZuction
            </span>
            <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">
              Premium Auctions
            </span>
          </div>
        </Link>

        {/* 💻 DESKTOP NAVIGATION & USER ACTIONS */}
        <div className="hidden md:flex items-center gap-6 lg:gap-8">
          <nav className="flex items-center gap-1 lg:gap-2">
            <a
              href="#auctions"
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wider text-slate-400 hover:text-white hover:bg-slate-800/40 transition-all duration-200 uppercase">
              <Gavel className="w-3.5 h-3.5 text-slate-500" />
              <span>Auctions</span>
            </a>

            <a
              href="#about"
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wider text-slate-400 hover:text-white hover:bg-slate-800/40 transition-all duration-200 uppercase">
              <Info className="w-3.5 h-3.5 text-slate-500" />
              <span>About</span>
            </a>

            <a
              href="#contact"
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wider text-slate-400 hover:text-white hover:bg-slate-800/40 transition-all duration-200 uppercase">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>Contact</span>
            </a>
          </nav>

          <div className="w-px h-5 bg-slate-800/80" />

          {/* User Profile Link (Desktop) */}
          {user ? (
            <Link
              to="/MyProfile"
              className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full bg-slate-900/90 border border-slate-800 hover:border-slate-700 cursor-pointer transition-all duration-200 group">
              <div className="relative shrink-0">
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-8 h-8 rounded-full object-cover border border-slate-700/80"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-950 rounded-full" />
              </div>

              <span className="text-xs font-semibold tracking-wide text-slate-300 group-hover:text-white transition-colors max-w-[100px] truncate">
                {userName}
              </span>

              <ChevronDown className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-colors" />
            </Link>
          ) : (
            <button
              onClick={onOpenAuth}
              className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] active:scale-[0.98] transition-all duration-200 shrink-0">
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>

        {/* 📱 MOBILE HAMBURGER BUTTON */}
        <div className="flex items-center md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-all focus:outline-none"
            aria-label="Toggle Menu">
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* 📱 MOBILE DROPDOWN / DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-[#080B11]/95 backdrop-blur-2xl border-b border-slate-800/80 shadow-2xl py-6 px-6 space-y-5 animate-in fade-in slide-in-from-top-2 duration-300">
          {/* Mobile User Profile Card (Clickable to /MyProfile) */}
          {user && (
            <Link
              to="/MyProfile"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-indigo-500/50 transition-all cursor-pointer group">
              <div className="relative shrink-0">
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700/80"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-950 rounded-full" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors truncate">
                  {userName}
                </span>
                <span className="text-[10px] font-mono text-emerald-400">
                  عرض الملف الشخصي ←
                </span>
              </div>
            </Link>
          )}

          {/* Mobile Nav Links */}
          <nav className="flex flex-col space-y-2">
            {user && (
              <Link
                to="/MyProfile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all uppercase">
                <UserIcon className="w-4 h-4 text-indigo-400" />
                <span>My Profile</span>
              </Link>
            )}

            <a
              href="#auctions"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all uppercase">
              <Gavel className="w-4 h-4 text-indigo-400" />
              <span>Auctions</span>
            </a>

            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all uppercase">
              <Info className="w-4 h-4 text-indigo-400" />
              <span>About</span>
            </a>

            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all uppercase">
              <Mail className="w-4 h-4 text-indigo-400" />
              <span>Contact</span>
            </a>
          </nav>

          {/* Mobile Auth Button (if not logged in) */}
          {!user && (
            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all">
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
