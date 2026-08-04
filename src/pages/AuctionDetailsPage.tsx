import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Tag,
  Clock,
  ShieldCheck,
  Users,
  Gavel,
  DollarSign,
  Calendar,
  Layers,
  Sparkles,
  Info,
  Lock,
  XCircle,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Wallet,
  X,
  AlertCircle,
} from "lucide-react";
import { socket } from "../service/socket";
import { StartCountdown } from "../components/auctions/StartCountdown";
import { apiClient } from "../api/apiClient";

export interface AuctionDetails {
  id: string;
  title: string;
  description: string;
  images: string[];
  startingPrice: number;
  currentPrice: number;
  city: string;
  category: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  reservePrice: number;
  bidIncrement: number;
  depositRequired: number;
  sellerDepositFrozen: number;
  minParticipants: number;
  closureType: "FIXED" | "DYNAMIC" | string;
  bufferTime: number;
  status:
    | "UPCOMING"
    | "LIVE"
    | "COMPLETED"
    | "CANCELED_INSUFFICIENT_BIDDERS"
    | "CANCELLED"
    | string;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  sellerId: string;
  subscribersCount?: number;
  isSubscribed?: boolean; // حالة الاشتراك للمستخدم الحالي
}

interface AuctionDetailsPageProps {
  auctionId?: string;
  initialAuctionData?: AuctionDetails;
  onBack?: () => void;
  onSubscribeDeposit?: (auction: AuctionDetails) => void;
}

export const AuctionDetailsPage: React.FC<AuctionDetailsPageProps> = ({
  auctionId,
  initialAuctionData,
  onBack,
  onSubscribeDeposit,
}) => {
  const { id } = useParams<{ id: string }>();
  const currentAuctionId = auctionId || id || initialAuctionData?.id;
  const navigate = useNavigate();
  const [auction, setAuction] = useState<AuctionDetails | null>(
    initialAuctionData || null,
  );
  const [loading, setLoading] = useState<boolean>(!initialAuctionData);
  const [error, setError] = useState<string | null>(null);

  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [hasNewSubscriber, setHasNewSubscriber] = useState<boolean>(false);
  const [submittingDeposit, setSubmittingDeposit] = useState<boolean>(false);

  // 🔔 حالات التحكم بنافذة التأكيد (Modal)
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [modalActionType, setModalActionType] = useState<
    "subscribe" | "unsubscribe"
  >("subscribe");
  const [actionError, setActionError] = useState<string | null>(null);

  // Fetch auction details
  const fetchAuctionDetails = useCallback(async () => {
    if (!currentAuctionId) {
      setError("Auction ID was not provided.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get<any>(
        `/auctions/${currentAuctionId}`,
      );
      const data: AuctionDetails = response.data?.data ?? response.data;
      setAuction(data);
    } catch (err: any) {
      console.error("Failed to fetch auction details:", err);
      setError(
        err?.response?.data?.message ||
          "An error occurred while loading auction details. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentAuctionId]);

  useEffect(() => {
    if (!auction || auction.id !== currentAuctionId) {
      fetchAuctionDetails();
    }
  }, [currentAuctionId, fetchAuctionDetails]);

  // Socket.io Real-time handlers
  useEffect(() => {
    if (!socket || !currentAuctionId) return;

    const targetRoomId = currentAuctionId;
    socket.emit("joinAuctionRoom", { auctionId: targetRoomId });

    const handleAuctionUpdated = (updatedData: Partial<AuctionDetails>) => {
      if (updatedData.id === targetRoomId) {
        setAuction((prev) => (prev ? { ...prev, ...updatedData } : null));
      }
    };

    const handleSubscriberCountChanged = (data: {
      auctionId: string;
      subscribersCount: number;
    }) => {
      if (data.auctionId === targetRoomId) {
        setAuction((prev) =>
          prev ? { ...prev, subscribersCount: data.subscribersCount } : null,
        );
        setHasNewSubscriber(true);
        setTimeout(() => setHasNewSubscriber(false), 2000);
      }
    };

    const handleStatusChanged = (data: {
      auctionId: string;
      status: string;
    }) => {
      if (data.auctionId === targetRoomId) {
        setAuction((prev) => (prev ? { ...prev, status: data.status } : null));
      }
    };

    socket.on("auctionUpdated", handleAuctionUpdated);
    socket.on("subscriber_count_changed", handleSubscriberCountChanged);
    socket.on("auctionStatusChanged", handleStatusChanged);

    return () => {
      socket.emit("leaveAuctionRoom", { auctionId: targetRoomId });
      socket.off("auctionUpdated", handleAuctionUpdated);
      socket.off("subscriber_count_changed", handleSubscriberCountChanged);
      socket.off("auctionStatusChanged", handleStatusChanged);
    };
  }, [currentAuctionId]);

  // Slider Controls
  const handleNextImage = () => {
    if (!auction?.images?.length) return;
    setSelectedImage((prev) => (prev + 1) % auction.images.length);
  };

  const handlePrevImage = () => {
    if (!auction?.images?.length) return;
    setSelectedImage(
      (prev) => (prev - 1 + auction.images.length) % auction.images.length,
    );
  };

  // فتح نافذة التأكيد
  const handleOpenSubscribeModal = (type: "subscribe" | "unsubscribe") => {
    setActionError(null);
    setModalActionType(type);
    setIsConfirmModalOpen(true);
  };

  // التنفيذ الفعلي للاشتراك / إلغاء الاشتراك عند الضغط على تأكيد
  const handleConfirmAction = async () => {
    if (!auction) return;

    if (onSubscribeDeposit && modalActionType === "subscribe") {
      setIsConfirmModalOpen(false);
      onSubscribeDeposit(auction);
      return;
    }

    try {
      setSubmittingDeposit(true);
      setActionError(null);

      if (modalActionType === "subscribe") {
        await apiClient.post(`/auctions/${auction.id}/subscribe`);
      } else {
        await apiClient.delete(`/auctions/${auction.id}/subscribe`);
      }

      setIsConfirmModalOpen(false);
      fetchAuctionDetails(); // إعادة تحميل بيانات المزاد بعد تحديث الحالة
    } catch (err: any) {
      setActionError(
        err?.response?.data?.message ||
          "حدث خطأ أثناء معالجة الطلب. يرجى التأكد من رصيد محفظتك والمحاولة مجدداً.",
      );
    } finally {
      setSubmittingDeposit(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Invalid Date";

    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date);
  };

  const renderStatusBadge = () => {
    if (!auction) return null;
    switch (auction.status) {
      case "LIVE":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            LIVE NOW
          </span>
        );
      case "UPCOMING":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-bold">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            UPCOMING
          </span>
        );
      case "CANCELED_INSUFFICIENT_BIDDERS":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 text-xs font-bold">
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            CANCELLED (Insufficient Bidders)
          </span>
        );
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
            COMPLETED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-white/10 text-slate-300 text-xs font-bold">
            {auction.status}
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-slate-100 dir-ltr">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-400 animate-pulse">
          Loading auction details...
        </p>
      </div>
    );
  }

  if (error || !auction) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-slate-100 dir-ltr">
        <div className="bg-slate-900 border border-rose-500/20 p-8 rounded-3xl text-center max-w-md w-full shadow-2xl">
          <AlertTriangle className="w-12 h-12 text-rose-400 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-white mb-2">
            Failed to Load Data
          </h2>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            {error || "The requested auction could not be found."}
          </p>
          <div className="flex gap-3 justify-center">
            {onBack && (
              <button
                onClick={onBack}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition">
                Go Back
              </button>
            )}
            <button
              onClick={fetchAuctionDetails}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white flex items-center gap-2 transition">
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasCoordinates = auction.latitude != null && auction.longitude != null;
  const mapUrl = hasCoordinates
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${
        auction.longitude! - 0.01
      },${auction.latitude! - 0.01},${auction.longitude! + 0.01},${
        auction.latitude! + 0.01
      }&layer=mapnik&marker=${auction.latitude},${auction.longitude}`
    : null;

  const currentDisplayedImage =
    auction.images && auction.images.length > 0
      ? auction.images[selectedImage] || auction.images[0]
      : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 dir-ltr font-sans pb-16 selection:bg-indigo-500 selection:text-white">
      {/* Background glow effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <button
            onClick={() => navigate("/auctions")}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900 border border-white/10 hover:border-indigo-500/50 hover:bg-slate-800 transition text-xs font-semibold text-slate-300">
            <ArrowLeft className="w-4 h-4" />
            Back to Auctions
          </button>

          <div className="flex items-center gap-3">
            {renderStatusBadge()}
            <span className="hidden sm:inline-block font-mono text-xs text-slate-500 bg-slate-900 border border-white/5 px-3 py-1.5 rounded-xl">
              ID: {auction.id}
            </span>
          </div>
        </div>

        {/* Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Image Slider */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative h-80 sm:h-96 w-full rounded-3xl bg-slate-900 border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center group">
              {currentDisplayedImage ? (
                <img
                  src={currentDisplayedImage}
                  alt={auction.title}
                  className="w-full h-full object-cover transition-all duration-300"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-slate-500">
                  <Layers className="w-16 h-16 stroke-1 text-slate-600" />
                  <span className="text-xs">No images available</span>
                </div>
              )}

              {auction.images && auction.images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white border border-white/10 transition backdrop-blur-md opacity-80 hover:opacity-100"
                    aria-label="Previous Image">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white border border-white/10 transition backdrop-blur-md opacity-80 hover:opacity-100"
                    aria-label="Next Image">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-[11px] font-mono text-slate-300">
                    {selectedImage + 1} / {auction.images.length}
                  </div>
                </>
              )}

              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {auction.category}
                </span>
                <span className="px-3 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  {auction.city}
                </span>
              </div>
            </div>

            {/* Thumbnail Carousel Track */}
            {auction.images && auction.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
                {auction.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative min-w-[5rem] h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImage === idx
                        ? "border-indigo-500 scale-105 shadow-lg shadow-indigo-500/20"
                        : "border-white/10 opacity-60 hover:opacity-100"
                    }`}>
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Auction Info & Action Card */}
          <div className="lg:col-span-5 space-y-6 bg-slate-900/80 border border-white/10 backdrop-blur-xl p-6 rounded-3xl shadow-2xl">
            <div>
              <h1 className="text-2xl font-extrabold text-white leading-snug">
                {auction.title}
              </h1>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {auction.description}
              </p>
            </div>

            {/* Live Countdown */}
            <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30">
              <span className="text-[11px] text-indigo-300 font-semibold mb-2 block">
                ⏱️ Live Auction Start Time:
              </span>
              <StartCountdown startAt={auction.startAt} />
            </div>

            {/* Live Subscriber Tracker */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/80 border border-white/10">
              <span className="text-xs text-slate-400 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                Registered Bidders:
              </span>
              <span
                className={`text-sm font-bold px-3 py-1 rounded-xl transition-all ${
                  hasNewSubscriber
                    ? "bg-emerald-500/30 text-emerald-300 scale-110 border border-emerald-400"
                    : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                }`}>
                {auction.subscribersCount || 0} of {auction.minParticipants}{" "}
                required
              </span>
            </div>

            {/* Pricing Section */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">
                  Starting Price
                </span>
                <span className="text-lg font-black font-mono text-white">
                  {auction.startingPrice?.toLocaleString()} JOD
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">
                  Current Price
                </span>
                <span className="text-lg font-black font-mono text-emerald-400">
                  {auction.currentPrice > 0
                    ? `${auction.currentPrice.toLocaleString()} JOD`
                    : "No Bids Yet"}
                </span>
              </div>
            </div>

            {/* Subscribe & Deposit Action Button */}
            {auction.isSubscribed ? (
              <div className="space-y-2">
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-300">
                      أنت مشترك في هذا المزاد
                    </span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/30 font-semibold">
                    العربون محجوز
                  </span>
                </div>
                <button
                  onClick={() => handleOpenSubscribeModal("unsubscribe")}
                  className="w-full py-2.5 rounded-xl font-medium text-xs text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-all flex items-center justify-center gap-2">
                  <span>إلغاء الاشتراك وفك حجز العربون</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleOpenSubscribeModal("subscribe")}
                disabled={
                  auction.status === "CANCELED_INSUFFICIENT_BIDDERS" ||
                  auction.status === "CANCELLED"
                }
                className="w-full py-3.5 rounded-2xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                <Gavel className="w-4 h-4" />
                <span>
                  {auction.status === "CANCELED_INSUFFICIENT_BIDDERS" ||
                  auction.status === "CANCELLED"
                    ? "Auction Cancelled - Unavailable"
                    : `Reserve Deposit & Join (${auction.depositRequired?.toLocaleString()} JOD)`}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Middle Section: Map & Rules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Map Preview */}
          <div className="lg:col-span-5 bg-slate-900/60 border border-white/10 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-400" />
                Location & Map Preview
              </h3>
              <span className="text-xs text-slate-400">{auction.city}</span>
            </div>

            <div className="relative h-64 w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-950 flex items-center justify-center">
              {hasCoordinates && mapUrl ? (
                <iframe
                  title="Auction Location Map"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  scrolling="no"
                  marginHeight={0}
                  marginWidth={0}
                  src={mapUrl}
                  className="w-full h-full filter contrast-125 opacity-90 hover:opacity-100 transition"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-500">
                  <MapPin className="w-10 h-10 stroke-1 text-slate-600 animate-bounce" />
                  <p className="text-xs font-medium">
                    {auction.address || "No precise GPS coordinates provided."}
                  </p>
                  <span className="text-[10px] text-slate-600">
                    City: {auction.city}
                  </span>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5 flex items-start gap-3">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[11px] text-slate-400 block font-semibold">
                  Address Details:
                </span>
                <p className="text-xs text-slate-200 mt-0.5">
                  {auction.address ||
                    `City: ${auction.city} - Exact address revealed upon winning.`}
                </p>
              </div>
            </div>
          </div>

          {/* Financial Terms & Rules */}
          <div className="lg:col-span-7 bg-slate-900/60 border border-white/10 rounded-3xl p-6 space-y-6 backdrop-blur-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Financial Terms & Smart Bidding Rules
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1">
                <span className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  Buyer Deposit
                </span>
                <p className="text-base font-bold font-mono text-emerald-400">
                  {auction.depositRequired?.toLocaleString()} JOD
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1">
                <span className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  Seller Frozen Deposit
                </span>
                <p className="text-base font-bold font-mono text-amber-300">
                  {auction.sellerDepositFrozen?.toLocaleString()} JOD
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1">
                <span className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  Reserve Price
                </span>
                <p className="text-base font-bold font-mono text-purple-300">
                  {auction.reservePrice?.toLocaleString()} JOD
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 space-y-1">
                <span className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
                  <Gavel className="w-3.5 h-3.5 text-indigo-400" />
                  Bid Increment
                </span>
                <p className="text-base font-bold font-mono text-indigo-300">
                  +{auction.bidIncrement?.toLocaleString()} JOD
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-slate-950/50 border border-white/5">
                <span className="text-[10px] text-slate-500 block">
                  Min Participants
                </span>
                <span className="text-xs font-bold text-slate-200 mt-1 block">
                  {auction.minParticipants} users
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/50 border border-white/5">
                <span className="text-[10px] text-slate-500 block">
                  Closure Type
                </span>
                <span className="text-xs font-bold text-slate-200 mt-1 block">
                  {auction.closureType === "FIXED" ? "FIXED" : "DYNAMIC"}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/50 border border-white/5">
                <span className="text-[10px] text-slate-500 block">
                  Buffer Time
                </span>
                <span className="text-xs font-bold text-slate-200 mt-1 block">
                  {auction.bufferTime} seconds
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Timestamps */}
        <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-6 backdrop-blur-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-400" />
            Auction Timeline & Audit
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
              <span className="text-[10px] text-slate-500 block">
                Scheduled Start
              </span>
              <span className="text-xs font-semibold text-slate-200 mt-1 block">
                {formatDate(auction.startAt)}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
              <span className="text-[10px] text-slate-500 block">
                Scheduled End
              </span>
              <span className="text-xs font-semibold text-slate-200 mt-1 block">
                {formatDate(auction.endAt)}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
              <span className="text-[10px] text-slate-500 block">
                Created At
              </span>
              <span className="text-xs font-semibold text-slate-200 mt-1 block">
                {formatDate(auction.createdAt)}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
              <span className="text-[10px] text-slate-500 block">
                Updated At
              </span>
              <span className="text-xs font-semibold text-slate-200 mt-1 block">
                {formatDate(auction.updatedAt)}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between text-[11px] text-slate-500 border-t border-white/5 gap-2">
            <span>
              Seller ID:{" "}
              <strong className="font-mono text-slate-400">
                {auction.sellerId}
              </strong>
            </span>
            <span>
              Auction ID:{" "}
              <strong className="font-mono text-slate-400">{auction.id}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 💳✨ Confirmation & Deposit Modal (نافذة التأكيد الأنيقة) */}
      {isConfirmModalOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-6">
            {/* زر الإغلاق */}
            <button
              onClick={() => setIsConfirmModalOpen(false)}
              disabled={submittingDeposit}
              className="absolute left-5 top-5 text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition">
              <X className="w-5 h-5" />
            </button>

            {/* الأيقونة والعنوان */}
            <div className="flex items-center gap-3">
              <div
                className={`p-3 rounded-2xl ${
                  modalActionType === "subscribe"
                    ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                    : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                }`}>
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  {modalActionType === "subscribe"
                    ? "تأكيد الاشتراك وحجز العربون"
                    : "تأكيد إلغاء الاشتراك"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {modalActionType === "subscribe"
                    ? "يرجى مراجعة تفاصيل الحجز قبل المتابعة"
                    : "سيتم فك حجز مبلغ العربون وإعادته إلى محفظتك"}
                </p>
              </div>
            </div>

            {/* تفاصيل المزاد والمبلغ المحجوز */}
            <div className="bg-slate-950/80 border border-white/5 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-white/5">
                <span className="text-slate-400">اسم المزاد</span>
                <span className="font-semibold text-slate-200 max-w-[180px] truncate">
                  {auction.title}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">مبلغ عربون الأمان</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {auction.depositRequired?.toLocaleString()} JOD
                </span>
              </div>
            </div>

            {/* رسائل التوضيح والشروط */}
            {modalActionType === "subscribe" ? (
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p>
                    سيتم **حجز (Freeze)** المبلغ مؤقتاً في محفظتك ولن يتم خصمه
                    نهائياً.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p>
                    في حال لم تكسب المزاد، سيتم **فك الحجز تلقائياً** وإعادة
                    المبلغ لرصيدك المتاح.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  عند إلغاء الاشتراك، لن تتمكن من دخول غرفة المزاد أو المزايدة
                  إلا بعد إعادة الحجز مرة أخرى.
                </span>
              </div>
            )}

            {/* عرض الأخطاء إن وجدت */}
            {actionError && (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}

            {/* أزرار التحكم */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                disabled={submittingDeposit}
                className="w-1/2 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition disabled:opacity-50">
                إلغاء
              </button>
              <button
                onClick={handleConfirmAction}
                disabled={submittingDeposit}
                className={`w-1/2 py-3 rounded-xl font-bold text-xs text-white transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 ${
                  modalActionType === "subscribe"
                    ? "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30"
                    : "bg-rose-600 hover:bg-rose-500 shadow-rose-600/30"
                }`}>
                {submittingDeposit ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : modalActionType === "subscribe" ? (
                  "تأكيد وحجز المبلغ"
                ) : (
                  "تأكيد إلغاء الاشتراك"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuctionDetailsPage;
