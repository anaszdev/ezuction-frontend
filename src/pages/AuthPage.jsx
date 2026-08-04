// src/pages/AuthPage.tsx
import React from "react";
import { GoogleLoginButton } from "../components/GoogleAuthButton";

export const AuthPage = () => {
  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        backgroundColor: "#0B0F17", // لون غامق هادئ ومريح للعين
        color: "#E2E8F0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}>
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          backgroundColor: "#111827",
          border: "1px solid #1F2937",
          borderRadius: "16px",
          padding: "2.5rem 2rem",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
          display: "flex",
          flexDirection: "column",
          gap: "2rem",
        }}>
        {/* 🚀 عنوان الصفحة */}
        <div style={{ textAlign: "center" }}>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: "#F9FAFB",
              margin: "0 0 0.5rem 0",
            }}>
            تسجيل الدخول
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "#9CA3AF",
              margin: 0,
              lineHeight: 1.5,
            }}>
            مرحباً بك في منصة المزادات المباشرة
          </p>
        </div>

        {/* 🔑 زر الدخول */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
          }}>
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
            }}>
            <GoogleLoginButton />
          </div>
        </div>

        {/* 🛡️ تنبيه حماية بسيط */}
        <p
          style={{
            fontSize: "0.75rem",
            color: "#6B7280",
            textAlign: "center",
            margin: 0,
            lineHeight: 1.4,
          }}>
          بتسجيل الدخول، أنت توافق على شروط الخدمة وسياسة الخصوصية الخاصة
          بالمنصة.
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
