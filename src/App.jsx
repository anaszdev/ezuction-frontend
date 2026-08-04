// src/App.tsx
import React, { useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { HomePage } from "./pages/HomePage";
import { AuthPage } from "./pages/AuthPage";
import { MyProfile } from "./pages/MyProfile";
import { DepositPage } from "./pages/DepositPage";
import { ExploreAuctionsPage } from "./pages/ExploreAuctions";
import { AuctionDetailsPage } from "./pages/AuctionDetailsPage";
import { MySubscriptionsPage } from "./pages/MySubscriptionPages";
import { LiveAuctionRoom } from "./pages/LiveAuctionRoomPage";
import { CreateAuctionPage } from "./pages/CreateAuctionPage";
import { Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoutes";
import LoadingSpinner from "./components/LoadingSpinner"; // تأكد من صحة المسار للملف

export default function App() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner message=" loading.. " />;
  }

  const userProps = user
    ? {
        id: user.id || user._id,
        name: user?.fullName || user?.name || "User",
        avatarUrl: user?.picture || user?.avatarUrl || "",
      }
    : null;

  // التحقق مما إذا كانت الصفحة الحالية ضمن الصفحات المخفي فيها الـ Navbar
  const isNavbarHidden =
    location.pathname === "/" || location.pathname.startsWith("/live/");

  return (
    <div className="min-h-screen bg-[#080B11] text-white">
      {/* Navbar ثابت بالكامل فوق الشاشة */}
      <Navbar />

      {/* إضافة pt-14 فقط عندما يكون Navbar مفعلاً لمنع تداخل المحتوى */}
      <main className={isNavbarHidden ? "" : "pt-14"}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                user={userProps}
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onLogout={logout}
              />
            }
          />
          <Route
            path="/auctions"
            element={
              <ExploreAuctionsPage
                user={userProps}
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}
              />
            }
          />
          <Route
            path="/auctions/:id"
            element={
              <AuctionDetailsPage
                user={userProps}
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}
              />
            }
          />
          <Route
            path="/live/:id"
            element={
              <LiveAuctionRoom
                user={userProps}
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}
              />
            }
          />

          {/* Protected Routes 🔒 */}
          <Route
            path="/MyProfile"
            element={
              <ProtectedRoute
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}>
                <MyProfile
                  user={userProps}
                  isAuthenticated={isAuthenticated}
                  onOpenAuth={() => setIsAuthModalOpen(true)}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/deposit"
            element={
              <ProtectedRoute
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}>
                <DepositPage
                  user={userProps}
                  isAuthenticated={isAuthenticated}
                  onOpenAuth={() => setIsAuthModalOpen(true)}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mySub"
            element={
              <ProtectedRoute
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}>
                <MySubscriptionsPage
                  user={userProps}
                  isAuthenticated={isAuthenticated}
                  onOpenAuth={() => setIsAuthModalOpen(true)}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-auction"
            element={
              <ProtectedRoute
                isAuthenticated={isAuthenticated}
                onOpenAuth={() => setIsAuthModalOpen(true)}>
                <CreateAuctionPage
                  user={userProps}
                  isAuthenticated={isAuthenticated}
                  onOpenAuth={() => setIsAuthModalOpen(true)}
                />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      {!isAuthenticated && isAuthModalOpen && (
        <AuthPage onClose={() => setIsAuthModalOpen(false)} />
      )}
    </div>
  );
}
