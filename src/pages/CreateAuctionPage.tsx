import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import { apiClient } from "../api/apiClient";
import {
  Gavel,
  DollarSign,
  MapPin,
  Image as ImageIcon,
  ShieldAlert,
  Info,
  Plus,
  Trash2,
  Clock,
  Layers,
  Loader2,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

// 🛠️ إصلاح أيقونات Leaflet الافتراضية
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// 📌 Enums مطابقة تماماً لملف Prisma Schema
export enum CategoryType {
  CARS = "CARS",
  MOTORCYCLES = "MOTORCYCLES",
  ELECTRONICS = "ELECTRONICS",
  PHONES = "PHONES",
  LAPTOPS = "LAPTOPS",
  DESKTOPS = "DESKTOPS",
  REAL_ESTATE = "REAL_ESTATE",
}

export enum City {
  DAMASCUS = "DAMASCUS",
  HOMS = "HOMS",
  ALEPPO = "ALEPPO",
  DARA = "DARA",
  DAIRALZOR = "DAIRALZOR",
  HAMA = "HAMA",
}

export enum ClosureType {
  FIXED = "FIXED",
  SOFT = "SOFT",
}

const categoryLabels: Record<CategoryType, string> = {
  [CategoryType.CARS]: "سيارات وركوبات",
  [CategoryType.MOTORCYCLES]: "دراجات نارية",
  [CategoryType.ELECTRONICS]: "إلكترونيات ومنزلية",
  [CategoryType.PHONES]: "موبايلات واكسسوارات",
  [CategoryType.LAPTOPS]: "لابتوبات وأجهزة محمولة",
  [CategoryType.DESKTOPS]: "كمبيوترات مكتبية وسيرفرات",
  [CategoryType.REAL_ESTATE]: "عقارات وأراضي",
};

const cityLabels: Record<City, string> = {
  [City.DAMASCUS]: "دمشق",
  [City.HOMS]: "حمص",
  [City.ALEPPO]: "حلب",
  [City.DARA]: "درعا",
  [City.DAIRALZOR]: "دير الزور",
  [City.HAMA]: "حماة",
};

const cityCoordinates: Record<City, [number, number]> = {
  [City.DAMASCUS]: [33.5138, 36.2765],
  [City.ALEPPO]: [36.2021, 37.1343],
  [City.HOMS]: [34.7324, 36.7137],
  [City.HAMA]: [35.1318, 36.7578],
  [City.DARA]: [32.6256, 36.1056],
  [City.DAIRALZOR]: [35.3359, 40.1408],
};

interface CreateAuctionPageProps {
  onSuccess?: () => void;
  onClose?: () => void;
}

export const CreateAuctionPage: React.FC<CreateAuctionPageProps> = ({
  onSuccess,
  onClose,
}) => {
  const navigate = useNavigate();

  // 💰 الحالات الخاصة برصيد المحفظة الحقيقي للمستخدم
  const [userBalance, setUserBalance] = useState<number>(0);
  const [isLoadingBalance, setIsLoadingBalance] = useState<boolean>(true);

  // 📝 حالة النموذج (Form State)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: CategoryType.CARS,
    city: City.DAMASCUS,
    address: "",
    startingPrice: 100000,
    reservePrice: 500000,
    bidIncrement: 10000,
    depositRequired: 50000,
    minParticipants: 1,
    closureType: ClosureType.SOFT,
    bufferTime: 120,
    startAt: "",
    endAt: "",
    latitude: 33.5138 as number | undefined,
    longitude: 36.2765 as number | undefined,
  });

  // 🖼️ إدارة الصور والملفات الحقيقية
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);

  // ⚠️ أخطاء التحقق والحالة
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // 🔄 جلب رصيد المحفظة الحقيقي من الباك إند عند فتح الصفحة
  useEffect(() => {
    const fetchUserWallet = async () => {
      try {
        setIsLoadingBalance(true);
        const res = await apiClient.get("users/mybalance"); // المسار الفعلي في الباك إند لجلب المحفظة
        setUserBalance(res.data.balance || 0);
      } catch (err) {
        console.error("Failed", err);
      } finally {
        setIsLoadingBalance(false);
      }
    };

    fetchUserWallet();
  }, []);

  const sellerDepositRequired =
    Math.round(formData.reservePrice * 0.2 * 100) / 100;
  const isBalanceSufficient = userBalance >= sellerDepositRequired;

  useEffect(() => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const dayAfterTomorrow = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    const formatDateTime = (date: Date) => {
      const pad = (n: number) => (n < 10 ? `0${n}` : n);
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
        date.getDate(),
      )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    setFormData((prev) => ({
      ...prev,
      startAt: formatDateTime(tomorrow),
      endAt: formatDateTime(dayAfterTomorrow),
    }));
  }, []);

  const LocationPickerMarker = () => {
    useMapEvents({
      click(e: any) {
        setFormData((prev) => ({
          ...prev,
          latitude: Number(e.latlng.lat.toFixed(6)),
          longitude: Number(e.latlng.lng.toFixed(6)),
        }));
      },
    });

    return formData.latitude && formData.longitude ? (
      <Marker position={[formData.latitude, formData.longitude]} />
    ) : null;
  };

  const handleCityChange = (newCity: City) => {
    const coords = cityCoordinates[newCity];
    setFormData((prev) => ({
      ...prev,
      city: newCity,
      latitude: coords[0],
      longitude: coords[1],
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files);

    if (selectedFiles.length + filesArray.length > 8) {
      setErrors((prev) => ({
        ...prev,
        images: "8 images maximum",
      }));
      return;
    }

    const newPreviews = filesArray.map((file) => URL.createObjectURL(file));
    setSelectedFiles((prev) => [...prev, ...filesArray]);
    setImagePreviews((prev) => [...prev, ...newPreviews]);
    setErrors((prev) => ({ ...prev, images: "" }));
  };

  const handleRemoveImage = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim() || formData.title.length < 5) {
      newErrors.title = "Title must be at least 5 letterz";
    }

    if (!formData.description.trim() || formData.description.length < 20) {
      newErrors.description = "Descripton must be at least 8 letters";
    }

    if (selectedFiles.length === 0 && images.length === 0) {
      newErrors.images = "You should choose image";
    }

    if (formData.startingPrice <= 0) {
      newErrors.startingPrice = "Must be more than 0";
    }

    if (formData.reservePrice < formData.startingPrice) {
      newErrors.reservePrice =
        "Reserve price must be higher than starting price";
    }

    if (formData.bidIncrement < 1000) {
      newErrors.bidIncrement = "1000 at least";
    }

    if (formData.depositRequired < 5000) {
      newErrors.depositRequired = "must be at least 5000";
    }

    if (formData.minParticipants < 1) {
      newErrors.minParticipants = "You must leave this field 1 at least";
    }

    const startDate = new Date(formData.startAt);
    const endDate = new Date(formData.endAt);
    const now = new Date();

    if (isNaN(startDate.getTime())) {
      newErrors.startAt = "Invalid date";
    } else if (startDate.getTime() <= now.getTime()) {
      newErrors.startAt = "Start time must be in future";
    }

    if (isNaN(endDate.getTime())) {
      newErrors.endAt = "Invalid date";
    } else if (endDate.getTime() <= startDate.getTime()) {
      newErrors.endAt = "End time must after start time";
    }

    if (!isBalanceSufficient) {
      newErrors.balance = `Insufficient Balance(${sellerDepositRequired.toLocaleString()} ل.س).`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateForm()) {
      const firstError = document.querySelector(".border-rose-500");
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    try {
      setIsSubmitting(true);
      setIsUploadingImages(true);

      let finalImageUrls = [...images];

      if (selectedFiles.length > 0) {
        const formDataUpload = new FormData();
        selectedFiles.forEach((file) => {
          formDataUpload.append("images", file);
        });

        const uploadRes = await apiClient.post(
          "/upload/images",
          formDataUpload,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );

        finalImageUrls = [...finalImageUrls, ...uploadRes.data.urls];
      }

      setIsUploadingImages(false);

      const payload = {
        title: formData.title,
        description: formData.description,
        images: finalImageUrls,
        startingPrice: Number(formData.startingPrice),
        reservePrice: Number(formData.reservePrice),
        bidIncrement: Number(formData.bidIncrement),
        depositRequired: Number(formData.depositRequired),
        city: formData.city,
        category: formData.category,
        address: formData.address || undefined,
        latitude: formData.latitude ? Number(formData.latitude) : undefined,
        longitude: formData.longitude ? Number(formData.longitude) : undefined,
        closureType: formData.closureType,
        bufferTime: Number(formData.bufferTime),
        minParticipants: Number(formData.minParticipants),
        startAt: new Date(formData.startAt).toISOString(),
        endAt: new Date(formData.endAt).toISOString(),
      };

      const response = await apiClient.post("/auctions", payload);

      if (onSuccess) onSuccess();
      if (onClose) onClose();
      else navigate("/auctions");
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        (Array.isArray(err.response?.data?.message)
          ? err.response?.data?.message.join(" - ")
          : "Something went wrong. try again");
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
      setIsUploadingImages(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 p-4 sm:p-6 md:p-10 dir-rtl font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 bg-slate-900/80 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Gavel className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                Place new live auction{" "}
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm mt-1"></p>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="w-10 h-10 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-full flex items-center justify-center transition border border-slate-700">
              ✕
            </button>
          )}
        </div>

        {serverError && (
          <div className="bg-rose-950/90 border border-rose-800 text-rose-200 p-5 rounded-2xl mb-8 flex items-start gap-4 shadow-xl">
            <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-bold text-sm mb-1">Creating failed </h4>
              <p className="text-xs text-rose-300 leading-relaxed">
                {serverError}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 1. المعلومات الأساسية */}
          <div className="bg-[#111622] rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <Layers className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">Details </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Title<span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="مثال: سيارة كيا سيراتو 2021 خالية العلام بحالة الوكالة"
                  className={`w-full bg-slate-900 border ${
                    errors.title
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-semibold text-white focus:outline-none transition`}
                />
                {errors.title && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Category<span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value as CategoryType,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition">
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  المحافظة / المدينة <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.city}
                  onChange={(e) => handleCityChange(e.target.value as City)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition">
                  {Object.entries(cityLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Product(Object) Description
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Place a product description."
                  className={`w-full bg-slate-900 border ${
                    errors.description
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl p-5 text-sm text-white focus:outline-none transition leading-relaxed`}
                />
                {errors.description && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.description}
                  </p>
                )}
              </div>
            </div>

            {/* رفع الصور */}
            <div className="pt-4 border-t border-slate-800/80">
              <label className="block text-xs font-bold text-slate-300 mb-2">
                صور السلعة (أول صورة يتم اختيارها ستعتمد تلقائياً كـ{" "}
                <span className="text-amber-400 font-black">
                  صورة الغلاف الأساسية
                </span>
                ) <span className="text-rose-500">*</span>
              </label>

              <div className="flex items-center gap-4 mb-4">
                <label className="flex-1 border-2 border-dashed border-slate-700 hover:border-indigo-500 bg-slate-900/50 hover:bg-slate-900 rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2">
                  <ImageIcon className="w-8 h-8 text-indigo-400" />
                  <span className="text-xs font-bold text-slate-200">
                    اضغط لاختيار الصور من جهازك أو اسحبها هنا
                  </span>
                  <span className="text-[10px] text-slate-500">
                    PNG, JPG, WEBP (حد أقصى 5MB للصورة)
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              {errors.images && (
                <p className="text-rose-400 text-xs mb-4 font-medium">
                  {errors.images}
                </p>
              )}

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div
                      key={index}
                      className="relative group rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video shadow-md">
                      <img
                        src={preview}
                        alt={`معاينة ${index + 1}`}
                        className="w-full h-full object-cover"
                      />

                      {index === 0 ? (
                        <span className="absolute top-2 left-2 bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-1 rounded-lg shadow-lg">
                          صورة الغلاف 🌟
                        </span>
                      ) : (
                        <span className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-md text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                          #{index + 1}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-2 right-2 bg-rose-600/90 text-white p-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition shadow-md">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 2. التحكم المالي والأسعار */}
          <div className="bg-[#111622] rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">
                  السياسة المالية وقواعد المزايدة
                </h2>
              </div>
              <span className="text-xs bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-mono px-3 py-1 rounded-full">
                نظام حماية Escrow مفعل
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  السعر الابتدائي (ل.س) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={formData.startingPrice}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      startingPrice: Number(e.target.value),
                    })
                  }
                  className={`w-full bg-slate-900 border ${
                    errors.startingPrice
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-bold text-emerald-400 dir-ltr text-right focus:outline-none transition`}
                />
                {errors.startingPrice && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.startingPrice}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  السعر السري الأدنى للبائع (Reserve Price){" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={formData.reservePrice}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      reservePrice: Number(e.target.value),
                    })
                  }
                  className={`w-full bg-slate-900 border ${
                    errors.reservePrice
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-bold text-amber-400 dir-ltr text-right focus:outline-none transition`}
                />
                {errors.reservePrice && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.reservePrice}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  الحد الأدنى لرفعة السعر (Bid Increment){" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="1000"
                  step="1000"
                  value={formData.bidIncrement}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      bidIncrement: Number(e.target.value),
                    })
                  }
                  className={`w-full bg-slate-900 border ${
                    errors.bidIncrement
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-semibold text-white dir-ltr text-right focus:outline-none transition`}
                />
                {errors.bidIncrement && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.bidIncrement}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  عربون دخول المزاد المطلوب من المشترين{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="5000"
                  step="5000"
                  value={formData.depositRequired}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      depositRequired: Number(e.target.value),
                    })
                  }
                  className={`w-full bg-slate-900 border ${
                    errors.depositRequired
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-semibold text-white dir-ltr text-right focus:outline-none transition`}
                />
                {errors.depositRequired && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.depositRequired}
                  </p>
                )}
              </div>
            </div>

            {/* تفاصيل تأمين البائع ورصيد المحفظة المحلوب من الباك إند */}
            <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                  <ShieldAlert className="w-4 h-4 text-amber-500" />
                  التأمين الفعلي المحجوز من حسابك كبائع (20% من السعر السري):
                </span>
                <span className="font-mono font-black text-amber-400 text-sm">
                  {sellerDepositRequired.toLocaleString()} ل.س
                </span>
              </div>

              <div className="flex items-center justify-between text-xs border-t border-slate-900 pt-3">
                <span className="text-slate-400">
                  رصيد محفظتك الحقيقي المتاح:
                </span>
                {isLoadingBalance ? (
                  <span className="text-indigo-400 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> جاري التحميل...
                  </span>
                ) : (
                  <span
                    className={`font-mono font-bold ${isBalanceSufficient ? "text-emerald-400" : "text-rose-400"}`}>
                    {userBalance.toLocaleString()} ل.س
                  </span>
                )}
              </div>

              {!isLoadingBalance && !isBalanceSufficient && (
                <div className="bg-rose-950/40 border border-rose-800/50 p-3 rounded-xl flex items-center justify-between text-xs text-rose-300">
                  <span>
                    رصيدك الحالي لا يكفي لتجميد العربون الضامن للمزاد.
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate("/wallet")}
                    className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 rounded-lg font-bold text-[11px] transition">
                    شحن المحفظة الآن
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 3. التوقيت والإغلاق */}
          <div className="bg-[#111622] rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <Clock className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">
                جدولة الوقت وآلية الإغلاق الديناميكي
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  تاريخ ووقت انطلاق المزاد{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.startAt}
                  onChange={(e) =>
                    setFormData({ ...formData, startAt: e.target.value })
                  }
                  className={`w-full bg-slate-900 border ${
                    errors.startAt
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-semibold text-white focus:outline-none transition`}
                />
                {errors.startAt && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.startAt}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  تاريخ ووقت انتهاء المزاد{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.endAt}
                  onChange={(e) =>
                    setFormData({ ...formData, endAt: e.target.value })
                  }
                  className={`w-full bg-slate-900 border ${
                    errors.endAt
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-semibold text-white focus:outline-none transition`}
                />
                {errors.endAt && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.endAt}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  آلية حظر المزايدة الذكية (Anti-Sniping)
                </label>
                <select
                  value={formData.closureType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      closureType: e.target.value as ClosureType,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition">
                  <option value={ClosureType.SOFT}>
                    تغليق مرن SOFT (تمديد أوتوماتيكي عند التزايد الأخير)
                  </option>
                  <option value={ClosureType.FIXED}>
                    تغليق ثابت FIXED (ينتهي بدقة عند الوقت المحدد)
                  </option>
                </select>
              </div>

              {formData.closureType === ClosureType.SOFT && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    زمن التمديد الديناميكي (بالثواني)
                  </label>
                  <input
                    type="number"
                    min="30"
                    max="600"
                    step="30"
                    value={formData.bufferTime}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        bufferTime: Number(e.target.value),
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-sm font-semibold text-white dir-ltr text-right focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  الحد الأدنى للبدء (عدد المشتركين مسبقاً){" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.minParticipants}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      minParticipants: Number(e.target.value),
                    })
                  }
                  className={`w-full bg-slate-900 border ${
                    errors.minParticipants
                      ? "border-rose-500"
                      : "border-slate-800 focus:border-indigo-500"
                  } rounded-2xl px-5 py-3.5 text-sm font-semibold text-white dir-ltr text-right focus:outline-none transition`}
                />
                {errors.minParticipants && (
                  <p className="text-rose-400 text-xs mt-1.5 font-medium">
                    {errors.minParticipants}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 4. الموقع الجغرافي وخريطة OSM */}
          <div className="bg-[#111622] rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white">
                  الموقع الجغرافي المعاين (Leaflet / OSM)
                </h2>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {formData.latitude}, {formData.longitude}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                العنوان المكتوب المباشر
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="مثال: المزة - طريق الاتصالات - بجانب الأبراج"
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-indigo-500 transition mb-4"
              />
            </div>

            <div className="h-72 w-full rounded-2xl overflow-hidden border border-slate-800 relative z-0">
              <MapContainer
                center={[
                  formData.latitude || 33.5138,
                  formData.longitude || 36.2765,
                ]}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationPickerMarker />
              </MapContainer>
            </div>
          </div>

          {/* زر الإرسال */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <Info className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                بضغطك على إطلاق المزاد، أنت توافق على شروط تجميد عربون السلامة
                20%.
              </span>
            </div>

            <button
              type="submit"
              disabled={
                isSubmitting ||
                isUploadingImages ||
                isLoadingBalance ||
                !isBalanceSufficient
              }
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black text-base px-10 py-4 rounded-2xl transition shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3 border border-indigo-500/20">
              {isSubmitting || isUploadingImages || isLoadingBalance ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                  {isLoadingBalance
                    ? "جاري جلب بيانات المحفظة..."
                    : isUploadingImages
                      ? "جاري رفع الصور..."
                      : "جاري حجز العربون وإنشاء المزاد..."}
                </>
              ) : (
                <>
                  <Gavel className="w-5 h-5" />
                  إطلاق المزاد رسمياً الآن
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
