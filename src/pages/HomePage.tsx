import React, { useState } from "react";
import { Header } from "../components/Header";
// import { MidBanner } from "../components/MidBanner";
// import { Content } from "../components/Content";
// import { Footer } from "../components/Footer";
import { AuthModal } from "../components/AuthModal";
import { useAuth } from "../hooks/useAuth"; // 👈 استدعاء الـ Hook مباشرة
import { LiveAuctions } from "../components/AuctionList";
import { AboutSection } from "../components/AboutSection";
import { Footer } from "../components/Footer";
import { JoinUsSection } from "../components/JoinUs";
import { ExploreAuctionsSection } from "../components/ExploreAuctionsSection";
import { HowItWorksSection } from "../components/Begin";
// تعريف بسيط لبيانات المستخدم
export interface User {
  name: string;
  avatarUrl?: string;
}

export const HomePage: React.FC = () => {
  // 1. حالة فتح وإغلاق نافذة تسجيل الدخول
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // 2. حالة المستخدم (null = غير مسجل دخول | Object = مسجل دخول)
  //   const [user, setUser] = useState<User | null>(null);
  const { user, onOpenAuth } = useAuth(); // 👈 جلب اليوزر مباشرة من Context

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        backgroundColor: "#0B0F17",
        color: "#F9FAFB",
        display: "flex",
        flexDirection: "column",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}>
      {/* 1. الهيدر (تمرير حالة المستخدم + دالة فتح المودال) */}
      <Header user={user} onOpenAuth={() => setIsAuthOpen(true)} />

      <LiveAuctions />
      {/* 2. البانر الأوسط */}
      {/* <MidBanner /> */}

      {/* 3. المحتوى الرئيسي */}
      <main style={{ flex: 1 }}>{/* <Content /> */}</main>
      <HowItWorksSection />
      <JoinUsSection />
      <AboutSection />
      {/* 4. الفوتر */}
      {/* <Footer /> */}

      {/* 5. النافذة المنبثقة فوق الصفحة */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <Footer />
    </div>
  );
};

export default HomePage;
