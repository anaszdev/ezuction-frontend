// src/features/live-auction/components/LiveAuctionView.tsx
import React from "react";
import { useAuctionSocket } from "./useAuctionSocket";
import { useLiveCountdown } from "./useLiveCountdown";
import { LivePriceHeader } from "./LivePriceHeader";
import { QuickBidControls } from "./QuickBidControls";
import { LiveBidFeed } from "./LiveBidFeed";
import { PostAuctionCard } from "../../pages/PostAuctionCard";

interface LiveAuctionViewProps {
  auctionId: string;
  initialPrice: number;
  minIncrement: number;
  initialEndAt: string;
  currentUserId: string;
  onNavigateCheckout?: () => void;
  onBackToExplore?: () => void;
}

export const LiveAuctionView: React.FC<LiveAuctionViewProps> = ({
  auctionId,
  initialPrice,
  minIncrement,
  initialEndAt,
  currentUserId,
  onNavigateCheckout,
  onBackToExplore,
}) => {
  const {
    currentPrice,
    endAt,
    bidsHistory,
    participantsCount,
    auctionStatus,
    winnerId,
    errorMessage,
    placeBid,
  } = useAuctionSocket(auctionId, initialPrice, initialEndAt);

  const countdown = useLiveCountdown(endAt);

  const lastBidder = bidsHistory[0]?.bidder ?? null;
  const isWinning = bidsHistory[0]?.lastBidderId === currentUserId;

  // عند انتهاء الوقت أو تغير حالة المزاد إلى منتهي
  const isAuctionFinished = auctionStatus !== "LIVE" || countdown.isExpired;

  if (isAuctionFinished) {
    return (
      <PostAuctionCard
        status={auctionStatus}
        winnerId={winnerId || (isWinning ? currentUserId : null)}
        currentUserId={currentUserId}
        finalPrice={currentPrice}
        onNavigateCheckout={onNavigateCheckout}
        onBackToExplore={onBackToExplore}
      />
    );
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* 1. السعر والوقت المتغير لايف */}
      <LivePriceHeader
        currentPrice={currentPrice}
        lastBidder={lastBidder}
        isWinning={isWinning}
        participantsCount={participantsCount}
        minutes={countdown.minutes}
        seconds={countdown.seconds}
        milliseconds={countdown.milliseconds}
        isCritical={countdown.isCritical}
        isExtended={countdown.isExtended}
      />

      {/* 2. أزرار تقديم المزايدة */}
      <QuickBidControls
        currentPrice={currentPrice}
        minIncrement={minIncrement}
        onBid={placeBid}
        isDisabled={isWinning}
        errorMessage={errorMessage}
      />

      {/* 3. شريط المزايدات اللحظي */}
      <LiveBidFeed bidsHistory={bidsHistory} currentUserId={currentUserId} />
    </div>
  );
};

export default LiveAuctionView;
