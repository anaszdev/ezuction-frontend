// src/components/Navbar.tsx
import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Gavel,
  PlusCircle,
  FolderKanban,
  User,
  Wallet,
} from "lucide-react";

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: "Home", path: "/", icon: Home },
    { label: "Explore Auctions", path: "/auctions", icon: Gavel },
    { label: "Create Auction", path: "/create-auction", icon: PlusCircle },
    { label: "My Subscriptions", path: "/mySub", icon: FolderKanban },
    { label: "Deposit", path: "/deposit", icon: Wallet },
    { label: "Profile", path: "/MyProfile", icon: User },
  ];

  if (location.pathname === "/" || location.pathname.startsWith("/live/")) {
    return null;
  }

  return (
    // 🟢 fixed top-0 لتثبيته والنزول مع التمرير دائماً
    <header className="fixed top-0 left-0 right-0 z-50 w-full backdrop-blur-xl bg-[#080B11]/85 border-b border-white/[0.08] shadow-2xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-13">
          {/* Left Section: Back Button & Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              title="Back"
              aria-label="Go back"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 active:scale-95 transition-all duration-150 border border-transparent hover:border-white/10">
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />

            <NavLink
              to="/"
              className="flex items-center gap-2 group text-indigo-400 hover:text-indigo-300 transition-colors"
              title="eZuction">
              <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1] group-hover:scale-125 transition-transform duration-200" />
              <span className="font-bold tracking-wider text-sm text-slate-100 group-hover:text-indigo-300 transition-colors">
                eZuction
              </span>
            </NavLink>
          </div>

          {/* Right Section: Navigation Links */}
          <nav className="flex items-center space-x-1 sm:space-x-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={item.label}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    `relative p-2 rounded-xl transition-all duration-200 group flex items-center justify-center ${
                      isActive
                        ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                        : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]"
                    }`
                  }>
                  {({ isActive }) => (
                    <>
                      <Icon className="w-4 h-4 transition-transform duration-200 group-hover:scale-110 active:scale-95" />

                      <span className="absolute -bottom-9 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200 bg-[#0F141C] border border-white/15 text-slate-200 text-[10px] font-medium px-2.5 py-1 rounded-md pointer-events-none whitespace-nowrap shadow-2xl z-50">
                        {item.label}
                      </span>

                      {isActive && (
                        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-400 rounded-full shadow-[0_0_8px_#818cf8]" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
