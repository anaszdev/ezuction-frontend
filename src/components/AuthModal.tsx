import React from "react";
import { GoogleLoginButton } from "./GoogleAuthButton";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      dir="rtl"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        zIndex: 1000,
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}>
      {/* 📦 بطاقة النافذة */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "380px",
          backgroundColor: "#111827",
          border: "1px solid #1F2937",
          borderRadius: "16px",
          padding: "2rem",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: "1.75rem",
        }}>
        {/* ✖️ زر الإغلاق */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            left: "16px",
            background: "transparent",
            border: "none",
            color: "#9CA3AF",
            fontSize: "1.25rem",
            cursor: "pointer",
            padding: "4px 8px",
            lineHeight: 1,
          }}>
          ✕
        </button>

        {/* 🚀 النص والترحيب */}
        <div style={{ textAlign: "center" }}>
          <h2
            style={{
              fontSize: "1.35rem",
              fontWeight: 700,
              color: "#F9FAFB",
              margin: "0 0 0.5rem 0",
            }}>
            تسجيل الدخول
          </h2>
          <p
            style={{
              fontSize: "0.875rem",
              color: "#9CA3AF",
              margin: 0,
              lineHeight: 1.4,
            }}>
            سجّل دخولك للبدء بالمزايدة والتفاعل
          </p>
        </div>

        {/* 🔑 زر Google */}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <GoogleLoginButton />
        </div>

        {/* 🛡️ تنبيه الشروط */}
        <p
          style={{
            fontSize: "0.75rem",
            color: "#6B7280",
            textAlign: "center",
            margin: 0,
            lineHeight: 1.4,
          }}>
          بتسجيل الدخول، أنت توافق على الشروط وسياسة الخصوصية.
        </p>
      </div>
    </div>
  );
};
