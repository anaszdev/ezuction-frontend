// src/features/live-auction/hooks/useAuctionSocket.ts
import { useEffect, useState, useCallback } from "react";
import { socket } from "../../service/socket";

export interface Bidder {
  id: string;
  fullName: string;
  picture?: string;
}

export interface BidItem {
  amount: number;
  lastBidderId: string;
  createdAt: string;
  bidder?: Bidder | null;
}

export interface AuctionStatusPayload {
  id: string;
  status: string;
  currentPrice?: number;
  winnerId?: string;
}

export const useAuctionSocket = (
  auctionId: string,
  initialPrice: number,
  initialEndAt: string,
) => {
  const [currentPrice, setCurrentPrice] = useState<number>(initialPrice);
  const [endAt, setEndAt] = useState<string>(initialEndAt);
  const [bidsHistory, setBidsHistory] = useState<BidItem[]>([]);
  const [participantsCount, setParticipantsCount] = useState<number>(0);
  const [auctionStatus, setAuctionStatus] = useState<string>("LIVE");
  const [winnerId, setWinnerId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!auctionId) return;

    // 1. الانضمام لغرفة المزاد بداخل Socket Gateway
    socket.emit("joinAuctionRoom", { auctionId });

    // 2. استقبال تحديث المزايدة الجديدة (bidUpdated)
    const handleBidUpdated = (data: {
      currentPrice: number;
      lastBidderId: string;
      createdAt: string;
      newEndAt?: string | null;
      bidder?: Bidder | null;
    }) => {
      setCurrentPrice(data.currentPrice);

      if (data.newEndAt) {
        setEndAt(data.newEndAt); // تحديث الوقت عند حدوث Soft Close
      }

      setBidsHistory((prev) => [
        {
          amount: data.currentPrice,
          lastBidderId: data.lastBidderId,
          createdAt: data.createdAt,
          bidder: data.bidder,
        },
        ...prev,
      ]);
      setErrorMessage(null);
    };

    // 3. تحديث عدد المتواجدين بالغرفة
    const handleParticipants = (data: { count: number }) => {
      setParticipantsCount(data.count);
    };

    // 4. تحديث حالة المزاد (إغلاق، تصفية، فوز)
    const handleAuctionUpdated = (data: AuctionStatusPayload) => {
      if (data.id === auctionId) {
        setAuctionStatus(data.status);
        if (data.currentPrice) setCurrentPrice(data.currentPrice);
        if (data.winnerId) setWinnerId(data.winnerId);
      }
    };

    // 5. استلام أخطاء المزايدة (Anti-Spam / رصيد غير كافٍ)
    const handleBidError = (data: { message: string }) => {
      setErrorMessage(data.message);
    };

    socket.on("bidUpdated", handleBidUpdated);
    socket.on("liveParticipantsUpdated", handleParticipants);
    socket.on("auctionUpdated", handleAuctionUpdated);
    socket.on("bidError", handleBidError);

    return () => {
      socket.off("bidUpdated", handleBidUpdated);
      socket.off("liveParticipantsUpdated", handleParticipants);
      socket.off("auctionUpdated", handleAuctionUpdated);
      socket.off("bidError", handleBidError);
    };
  }, [auctionId]);

  // دالة إرسال مزايدة
  const placeBid = useCallback(
    (amount: number) => {
      setErrorMessage(null);
      socket.emit("placeBid", { auctionId, amount });
    },
    [auctionId],
  );

  return {
    currentPrice,
    endAt,
    bidsHistory,
    participantsCount,
    auctionStatus,
    winnerId,
    errorMessage,
    placeBid,
  };
};
