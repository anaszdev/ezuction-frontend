import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  ShieldCheck,
  ArrowLeft,
  UploadCloud,
  Link2,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Loader2,
  X,
  CreditCard,
  Building2,
} from "lucide-react";
import { apiClient } from "../api/apiClient";

export const DepositPage: React.FC = () => {
  const navigate = useNavigate();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [amount, setAmount] = useState<string>("");
  const [transactionNo, setTransactionNo] = useState<string>("");
  const [receiptImage, setReceiptImage] = useState<string>("");
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageError, setImageError] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("File size exceeds 5MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptImage(reader.result as string);
      setImageError(false);
      setErrorMessage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsedAmount = Number(amount);

    if (isNaN(parsedAmount) || parsedAmount < 5000) {
      setErrorMessage("Minimum deposit amount is 5,000 SYP.");
      return;
    }

    if (!transactionNo.trim()) {
      setErrorMessage("Transaction or reference number is required.");
      return;
    }

    if (!receiptImage.trim()) {
      setErrorMessage("Please attach proof of payment.");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        amount: parsedAmount,
        transactionNo: transactionNo.trim(),
        receiptImage: receiptImage.trim(),
      };

      const response = await apiClient.post("/wallet/deposit/request", payload);

      if (response.data?.success) {
        setSuccessMessage(
          response.data.message ||
            "Deposit request submitted successfully. Awaiting verification.",
        );

        setAmount("");
        setTransactionNo("");
        setReceiptImage("");

        timerRef.current = setTimeout(() => {
          navigate("/profile");
        }, 3000);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMessage(
          err.response?.data?.message ||
            "Failed to process deposit request. Please try again.",
        );
      } else {
        setErrorMessage("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans py-14 px-4 sm:px-6 lg:px-8 relative selection:bg-amber-500 selection:text-zinc-950">
      {/* Subtle Structural Ambient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-zinc-900/40 via-zinc-950 to-zinc-950 pointer-events-none" />

      <div className="max-w-xl mx-auto space-y-8 relative z-10">
        {/* Navigation & Gateway Indicator */}
        <div className="flex items-center justify-between border-b border-zinc-900 pb-5">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors group">
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Dashboard</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800/80 text-amber-500/90 text-[11px] font-medium tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Secure Deposit</span>
          </div>
        </div>

        {/* Header Block */}
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Fund Wallet Balance
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Submit your transfer details and proof of transaction below for
            administrative clearance.
          </p>
        </div>

        {/* Alert Messages */}
        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-emerald-400 text-xs font-medium flex items-start justify-between gap-3 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span className="leading-relaxed">{successMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              className="text-emerald-500 hover:text-emerald-300 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-800/40 text-rose-400 text-xs font-medium flex items-start justify-between gap-3 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-rose-500 hover:text-rose-300 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-zinc-900/40 border border-zinc-800/60 p-6 sm:p-8 space-y-6 backdrop-blur-xl shadow-2xl">
          {/* Amount Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="amount"
                className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-amber-500/80" />
                <span>Deposit Amount</span>
              </label>
              <span className="text-[10px] text-zinc-500 font-mono">
                Min. 5,000 SYP
              </span>
            </div>
            <div className="relative">
              <input
                id="amount"
                type="number"
                min="5000"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-4 pr-16 py-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all font-mono placeholder:text-zinc-600"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-mono font-medium text-zinc-400 bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                SYP
              </span>
            </div>
          </div>

          {/* Reference Input */}
          <div className="space-y-2">
            <label
              htmlFor="transactionNo"
              className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-500/80" />
              <span>Transaction Reference Number</span>
            </label>
            <input
              id="transactionNo"
              type="text"
              value={transactionNo}
              onChange={(e) => setTransactionNo(e.target.value)}
              placeholder="e.g. TXN-890421"
              className="w-full px-4 py-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all font-mono placeholder:text-zinc-600"
            />
          </div>

          {/* Upload Method Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-500/80" />
                <span>Payment Receipt</span>
              </label>

              <div className="flex p-0.5 rounded-lg bg-zinc-950 border border-zinc-800/80">
                <button
                  type="button"
                  onClick={() => setUploadMode("file")}
                  className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all ${
                    uploadMode === "file"
                      ? "bg-zinc-800 text-zinc-100 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}>
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode("url")}
                  className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all ${
                    uploadMode === "url"
                      ? "bg-zinc-800 text-zinc-100 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}>
                  Direct Link
                </button>
              </div>
            </div>

            {uploadMode === "file" ? (
              <div className="relative border border-dashed border-zinc-800 hover:border-zinc-700 rounded-xl p-6 text-center bg-zinc-950/40 transition-colors cursor-pointer group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-400 group-hover:text-amber-500 transition-colors">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-zinc-300 font-medium">
                    Click or drag file to upload receipt
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    PNG, JPG or WEBP up to 5MB
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative">
                <input
                  type="url"
                  value={receiptImage}
                  onChange={(e) => {
                    setReceiptImage(e.target.value);
                    setImageError(false);
                  }}
                  placeholder="https://..."
                  className="w-full pl-4 pr-10 py-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all font-mono placeholder:text-zinc-600"
                />
                <Link2 className="w-4 h-4 text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            )}
          </div>

          {/* Receipt Preview */}
          {receiptImage && (
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[11px] font-mono text-zinc-400">
                  Attached Proof Preview
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setReceiptImage("");
                    setImageError(false);
                  }}
                  className="text-[11px] text-rose-400 hover:text-rose-300 transition-colors">
                  Remove
                </button>
              </div>

              <div className="w-full h-40 rounded-lg overflow-hidden bg-zinc-900/50 border border-zinc-800 flex items-center justify-center relative">
                {imageError ? (
                  <div className="text-center p-3 text-zinc-400 space-y-1">
                    <AlertTriangle className="w-5 h-5 text-rose-400 mx-auto" />
                    <p className="text-xs text-rose-400">
                      Failed to load preview image.
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Check the URL or re-upload file.
                    </p>
                  </div>
                ) : (
                  <img
                    src={receiptImage}
                    alt="Receipt preview"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="pt-4 border-t border-zinc-800/60 flex items-center justify-end gap-3">
            <Link
              to="/profile"
              className="px-5 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors">
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-semibold text-xs transition-all shadow-md active:scale-98 disabled:opacity-50 flex items-center gap-2 cursor-pointer">
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {isSubmitting ? "Processing..." : "Submit Deposit Request"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
