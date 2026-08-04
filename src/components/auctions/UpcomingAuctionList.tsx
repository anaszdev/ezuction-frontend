import React from "react";
import { UpcomingAuctionCard } from "./UpcomingAuctionCard";
import { UpcomingAuction } from "../../types/auction";

interface Props {
  auctions: UpcomingAuction[];
}

export const UpcomingAuctionsList: React.FC<Props> = ({ auctions }) => {
  const handleRegister = (auctionId: string) => {
    // فتح مودال الدفع/حجز العربون
    console.log("إعادة التوجيه لدفع العربون للمزاد:", auctionId);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
      {auctions.map((auction) => (
        <UpcomingAuctionCard
          key={auction.id}
          initialAuction={auction}
          socketUrl="http://localhost:7000"
          onRegisterClick={handleRegister}
        />
      ))}
    </div>
  );
};
