import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { socket } from "../service/socket";

export interface Bidder {
  id: string;
  fullName: string;
  avatarUrl?: string;
}

export interface Bid {
  id: string;
  amount: number;
  createdAt: string;
  bidder: Bidder;
}

export interface AuctionData {
  id: string;
  title: string;
  currentPrice: number;
  startingPrice: number;
  bidIncrement: number;
  reservePrice?: number;
  endAt: string;
  sellerId: string;
  status:
    | "UPCOMING"
    | "LIVE"
    | "COMPLETED"
    | "CLOSED_SUCCESSFULLY"
    | "RESERVE_NOT_MET"
    | "CANCELED";
  winner?: Bidder | null;
  bids?: Bid[];
}

export interface LiveBidderSummary {
  bidderId: string;
  fullName: string;
  highestBid: number;
  totalBidsCount: number;
  lastBidTime: string;
  avatarUrl?: string;
}

interface UseLiveAuctionProps {
  auctionId?: string;
  currentUser?: { id: string; fullName: string; avatarUrl?: string } | null;
  initialData?: AuctionData | null;
}

const sortBidsDescending = (bidList: Bid[]): Bid[] => {
  return [...bidList].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
};

export const useLiveAuction = ({
  auctionId,
  currentUser,
  initialData,
}: UseLiveAuctionProps) => {
  const [auctionState, setAuctionState] = useState<AuctionData | null>(
    initialData || null,
  );
  const [currentPrice, setCurrentPrice] = useState<number>(
    initialData?.currentPrice ?? 0,
  );
  const [endAt, setEndAt] = useState<string>(initialData?.endAt ?? "");
  const [bids, setBids] = useState<Bid[]>(
    initialData?.bids ? sortBidsDescending(initialData.bids) : [],
  );
  const [status, setStatus] = useState<AuctionData["status"]>(
    initialData?.status || "LIVE",
  );
  const [winner, setWinner] = useState<Bidder | null>(
    initialData?.winner || null,
  );

  const [isConnected, setIsConnected] = useState<boolean>(socket.connected);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [accessDeniedReason, setAccessDeniedReason] = useState<string | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isInitializingSnapshot, setIsInitializingSnapshot] =
    useState<boolean>(true);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const userId = currentUser?.id ? String(currentUser.id) : null;

  // هل المستخدم الحالي هو بائع هذا المزاد؟
  const isSeller = useMemo(() => {
    if (!userId || !auctionState?.sellerId) return false;
    return String(auctionState.sellerId) === userId;
  }, [userId, auctionState?.sellerId]);

  // تحديث البيانات الأولية القادمة من API
  useEffect(() => {
    if (initialData) {
      setAuctionState(initialData);
      setCurrentPrice(initialData.currentPrice);
      setEndAt(initialData.endAt);
      setStatus(initialData.status);
      if (initialData.winner) setWinner(initialData.winner);
      if (initialData.bids) setBids(sortBidsDescending(initialData.bids));
    }
  }, [initialData]);

  const latestBid = bids[0];

  const isWinning = useMemo(() => {
    if (!userId || !latestBid?.bidder?.id || isSeller) return false;
    return String(latestBid.bidder.id) === userId;
  }, [userId, latestBid, isSeller]);

  const isOutbid = useMemo(() => {
    if (!userId || bids.length === 0 || isSeller) return false;
    const userHasBidded = bids.some(
      (b) => b.bidder?.id && String(b.bidder.id) === userId,
    );
    return userHasBidded && !isWinning;
  }, [userId, bids, isWinning, isSeller]);

  // 📡 إدارة اتصالات الـ Socket وركيزة الـ Snapshot
  useEffect(() => {
    if (!auctionId) {
      console.warn("⚠️ [useLiveAuction]: لم يتم تقديم auctionId للانضمام.");
      return;
    }

    const joinRoom = () => {
      console.log(`🔌 [Socket] الانضمام إلى غرفة المزاد: ${auctionId}`);
      setIsConnected(true);
      setErrorMessage(null);
      setAccessDeniedReason(null);
      setIsInitializingSnapshot(true);
      socket.emit("joinAuctionRoom", { auctionId, userId });
    };

    const handleDisconnect = (reason: string) => {
      console.warn(`❌ [Socket Disconnected]: انقطع الاتصال بسبب (${reason})`);
      setIsConnected(false);
    };

    const handleRoomSnapshot = (snapshot: {
      auction: AuctionData;
      bids: Bid[];
      currentPrice: number;
      endAt: string;
      status: AuctionData["status"];
      winner?: Bidder;
      accessGranted?: boolean;
      denyReason?: string;
    }) => {
      console.log("📸 [Socket Snapshot Received]:", snapshot);
      setIsInitializingSnapshot(false);

      if (snapshot.accessGranted === false) {
        const denyMsg =
          snapshot.denyReason || "غير مسموح لك بالدخول لهذه الغرفة.";
        console.error("🚫 [Access Denied]:", denyMsg);
        setAccessDeniedReason(denyMsg);
        return;
      }

      if (snapshot.auction) setAuctionState(snapshot.auction);
      if (snapshot.currentPrice !== undefined)
        setCurrentPrice(snapshot.currentPrice);
      if (snapshot.endAt) setEndAt(snapshot.endAt);
      if (snapshot.status) setStatus(snapshot.status);
      if (snapshot.winner) setWinner(snapshot.winner);
      if (snapshot.bids) setBids(sortBidsDescending(snapshot.bids));
    };

    const handleBidSuccess = (data: {
      bid?: Bid;
      currentPrice?: number;
      newEndAt?: string;
      status?: AuctionData["status"];
      winner?: Bidder;
    }) => {
      console.log("⚡ [New Bid Event]:", data);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsSubmitting(false);

      if (data.currentPrice !== undefined) {
        setCurrentPrice((prev) => Math.max(prev, data.currentPrice!));
      }
      if (data.newEndAt) setEndAt(data.newEndAt);
      if (data.status) setStatus(data.status);
      if (data.winner) setWinner(data.winner);

      if (data.bid) {
        const newBidObj = data.bid;
        setBids((prev) => {
          if (prev.some((b) => String(b.id) === String(newBidObj.id)))
            return prev;
          return sortBidsDescending([newBidObj, ...prev]);
        });
      }
    };

    const handleAuctionEnded = (data: {
      status: AuctionData["status"];
      winner?: Bidder;
      finalPrice: number;
    }) => {
      console.log("🏁 [Auction Ended Event Received]:", data);
      setStatus(data.status || "COMPLETED");
      if (data.winner) setWinner(data.winner);
      if (data.finalPrice) setCurrentPrice(data.finalPrice);
    };

    const handleBidError = (err: { message: string }) => {
      console.error("❌ [Bid Error Event]:", err);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsSubmitting(false);
      setErrorMessage(err.message || "تعذر تنفيذ المزايدة.");
    };

    socket.on("connect", joinRoom);
    socket.on("disconnect", handleDisconnect);
    socket.on("auctionRoomSnapshot", handleRoomSnapshot);
    socket.on("bidUpdated", handleBidSuccess);
    socket.on("auctionEnded", handleAuctionEnded);
    socket.on("bidError", handleBidError);
    socket.on("error", handleBidError);

    if (!socket.connected) {
      socket.connect();
    } else {
      joinRoom();
    }

    const fallbackTimer = setTimeout(() => {
      setIsInitializingSnapshot(false);
    }, 3000);

    return () => {
      clearTimeout(fallbackTimer);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      socket.emit("leaveAuctionRoom", { auctionId });
      socket.off("connect", joinRoom);
      socket.off("disconnect", handleDisconnect);
      socket.off("auctionRoomSnapshot", handleRoomSnapshot);
      socket.off("bidUpdated", handleBidSuccess);
      socket.off("auctionEnded", handleAuctionEnded);
      socket.off("bidError", handleBidError);
      socket.off("error", handleBidError);
    };
  }, [auctionId, userId]);

  const submitBid = useCallback(
    async (bidAmount: number) => {
      if (isSubmitting || !auctionId || isSeller || status !== "LIVE") {
        console.warn(
          "⚠️ [Bid Ignored]: المزاد ليس في حالة LIVE أو أنك البائع/تقوم بإرسال طلب سابق.",
        );
        return;
      }

      if (!socket.connected) {
        console.warn(
          "⚠️ [Socket]: غير متصل. جاري إعادة الاتصال قبل المزايدة...",
        );
        socket.connect();
      }

      console.log(
        `🚀 [Submitting Bid]: المبلغ ${bidAmount} للمزاد ${auctionId}`,
      );
      setIsSubmitting(true);
      setErrorMessage(null);

      socket.emit("placeBid", { auctionId, amount: Number(bidAmount) });

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        console.error(
          "⏱️ [Bid Timeout]: لم يستجب السيرفر لطلب المزايدة خلال 5 ثوانٍ.",
        );
        setIsSubmitting(false);
        setErrorMessage("انتهت مهلة المزايدة. يرجى المحاولة مرة أخرى.");
      }, 5000);
    },
    [auctionId, isSubmitting, isSeller, status],
  );

  const topBidders = useMemo(() => {
    const map = new Map<string, LiveBidderSummary>();

    bids.forEach((bid) => {
      const bId = bid.bidder?.id ? String(bid.bidder.id) : "unknown";
      const name = bid.bidder?.fullName || "مزايد مجهول";

      if (!map.has(bId)) {
        map.set(bId, {
          bidderId: bId,
          fullName: name,
          highestBid: bid.amount,
          totalBidsCount: 1,
          lastBidTime: bid.createdAt,
          avatarUrl: bid.bidder?.avatarUrl,
        });
      } else {
        const item = map.get(bId)!;
        item.totalBidsCount += 1;
        if (bid.amount > item.highestBid) {
          item.highestBid = bid.amount;
        }
      }
    });

    return Array.from(map.values()).sort((a, b) => b.highestBid - a.highestBid);
  }, [bids]);

  return {
    auctionState,
    currentPrice,
    endAt,
    status,
    winner,
    bids,
    topBidders,
    isSeller,
    isConnected,
    isWinning,
    isOutbid,
    errorMessage,
    accessDeniedReason,
    isSubmitting,
    isInitializingSnapshot,
    submitBid,
    clearError: () => setErrorMessage(null),
  };
};
