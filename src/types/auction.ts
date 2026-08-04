export interface UpcomingAuction {
  id: string;
  title: string;
  description: string;
  images: string[];
  startingPrice: number;
  depositRequired: number; // قيمة العربون المطلوبة
  city: string;
  category: string;
  status: "UPCOMING" | "LIVE" | "COMPLETED";
  startAt: string; // موعد البداية
  endAt: string; // موعد الانتهاء
  subscribersCount: number; // عدد المشتركين الحقيقي
  seller?: {
    fullName?: string;
    picture?: string;
  };
}
export enum AuctionStatus {
  UPCOMING = "UPCOMING",
  LIVE = "LIVE",
  COMPLETED = "COMPLETED",
  CANCELED_INSUFFICIENT_BIDDERS = "CANCELED_INSUFFICIENT_BIDDERS",
  RESERVE_NOT_MET = "RESERVE_NOT_MET",
}

export enum ClosureType {
  FIXED = "FIXED",
  SOFT = "SOFT",
}

export interface Bidder {
  id: string;
  fullName: string;
  picture?: string;
}

export interface Bid {
  id?: string;
  amount: number;
  userId: string;
  createdAt: string;
  bidder?: Bidder;
}

export interface Auction {
  id: string;
  title: string;
  startingPrice: number;
  currentPrice: number;
  bidIncrement: number;
  reservePrice: number;
  status: AuctionStatus;
  closureType: ClosureType;
  bufferTime: number; // بالثواني
  endAt: string;
  startAt: string;
  sellerId: string;
  depositRequired: number;
  minParticipants: number;
  bids?: Bid[];
}
