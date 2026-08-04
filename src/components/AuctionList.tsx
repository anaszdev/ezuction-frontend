import React, { useEffect, useState } from "react";
import axios from "axios";
import { socket } from "../service/socket";

export interface AuctionCounts {
  upcoming: number;
  completed: number;
}

const formatCompactNumber = (number: number) => {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(number);
};

export const LiveAuctions: React.FC = () => {
  const [auctionCounts, setAuctionCounts] = useState<AuctionCounts>({
    upcoming: 0,
    completed: 0,
  });
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<boolean>(false);

  // 1️⃣ Initial Fetch using Promise.allSettled
  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const [countsResult, usersResult] = await Promise.allSettled([
          axios.get<AuctionCounts>("http://localhost:7000/auctions/counts", {
            signal: controller.signal,
          }),
          axios.get<{ totalUsers: number }>(
            "http://localhost:7000/users/count",
            {
              signal: controller.signal,
            },
          ),
        ]);

        if (countsResult.status === "fulfilled") {
          setAuctionCounts(countsResult.value.data);
        } else {
          console.warn("Auction counts fetch warning:", countsResult.reason);
        }

        if (usersResult.status === "fulfilled") {
          setTotalUsers(usersResult.value.data.totalUsers);
        } else {
          console.warn("Users count fetch warning:", usersResult.reason);
          setTotalUsers(0);
        }
      } catch (error: any) {
        if (!axios.isCancel(error)) {
          console.error("Failed to fetch platform metrics:", error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  // 2️⃣ Real-time WebSocket Updates
  useEffect(() => {
    const triggerUpdateEffect = () => {
      setLastUpdated(true);
      setTimeout(() => setLastUpdated(false), 1000);
    };

    socket.on("auctionCountsUpdated", (newCounts: Partial<AuctionCounts>) => {
      setAuctionCounts((prev) => ({
        ...prev,
        ...newCounts,
      }));
      triggerUpdateEffect();
    });

    socket.on("totalUsersUpdated", (newCount: number) => {
      setTotalUsers(newCount);
      triggerUpdateEffect();
    });

    return () => {
      socket.off("auctionCountsUpdated");
      socket.off("totalUsersUpdated");
    };
  }, []);

  if (loading) {
    return (
      <div className="w-full py-16 flex justify-center items-center bg-[#090D16] text-slate-400 font-mono text-xs tracking-wider uppercase">
        <div className="flex items-center gap-3 bg-slate-900/80 px-4 py-2.5 rounded-full border border-slate-800/80">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Connecting to telemetry pipeline...
        </div>
      </div>
    );
  }

  return (
    <section className="relative w-full py-16 px-4 sm:px-6 lg:px-8 bg-[#07090E] text-slate-100 font-sans border-y border-slate-800/40">
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-800/60">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
              <span className="text-xs font-mono font-medium tracking-widest text-slate-400 uppercase">
                Platform Intelligence
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              Real-Time Metrics
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900/90 px-3 py-1.5 rounded-md border border-slate-800/80">
            <span
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                lastUpdated ? "bg-amber-400" : "bg-emerald-400"
              }`}
            />
            <span>{lastUpdated ? "Syncing..." : "Live Connection"}</span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Active Auctions */}
          <div className="group relative rounded-2xl bg-slate-900/40 border border-slate-800/70 p-6 backdrop-blur-md transition-all duration-200 hover:border-slate-700 hover:bg-slate-900/60">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Active & Upcoming
              </span>
              <div className="p-2 rounded-lg bg-slate-800/50 text-emerald-400 border border-slate-700/40">
                {/* Activity Pulse Icon */}
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
            </div>
            <div>
              <div className="text-4xl font-extrabold font-mono tracking-tight text-white tabular-nums">
                {formatCompactNumber(auctionCounts.upcoming)}
              </div>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Live auctions currently open for bidding
              </p>
            </div>
          </div>

          {/* Card 2: Completed Auctions */}
          <div className="group relative rounded-2xl bg-slate-900/40 border border-slate-800/70 p-6 backdrop-blur-md transition-all duration-200 hover:border-slate-700 hover:bg-slate-900/60">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Completed Volume
              </span>
              <div className="p-2 rounded-lg bg-slate-800/50 text-indigo-400 border border-slate-700/40">
                {/* Check / Archive Icon */}
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
            <div>
              <div className="text-4xl font-extrabold font-mono tracking-tight text-white tabular-nums">
                {formatCompactNumber(auctionCounts.completed)}
              </div>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Successfully settled and closed auctions
              </p>
            </div>
          </div>

          {/* Card 3: Total Users */}
          <div className="group relative rounded-2xl bg-slate-900/40 border border-slate-800/70 p-6 backdrop-blur-md transition-all duration-200 hover:border-slate-700 hover:bg-slate-900/60">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Registered Members
              </span>
              <div className="p-2 rounded-lg bg-slate-800/50 text-slate-300 border border-slate-700/40">
                {/* Users Icon */}
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
            </div>
            <div>
              <div className="text-4xl font-extrabold font-mono tracking-tight text-white tabular-nums">
                {formatCompactNumber(totalUsers)}
              </div>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Verified platform accounts worldwide
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
