// src/components/ProtectedRoute.tsx
import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  isAuthenticated: boolean;
  onOpenAuth: () => void;
  children: React.ReactElement;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  isAuthenticated,
  onOpenAuth,
  children,
  redirectTo = "/",
}) => {
  useEffect(() => {
    if (!isAuthenticated) {
      // فتح مودال التسجيل عند محاولة الدخول لصفحة محمية
      onOpenAuth();
    }
  }, [isAuthenticated, onOpenAuth]);

  if (!isAuthenticated) {
    // إعادة التوجيه للصفحة الرئيسية إذا لم يكن مسجلاً
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};
