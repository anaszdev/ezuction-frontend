import React from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "../hooks/useAuth";

export function GoogleLoginButton({ onSuccessError }) {
  const { loginWithGoogle } = useAuth();

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        // نرسل access_token إلى الباك إند
        await loginWithGoogle(tokenResponse.access_token);
      } catch (err) {
        if (onSuccessError) onSuccessError(err);
      }
    },
    onError: () => console.error("Google OAuth Client Error"),
  });

  return (
    <button
      type="button"
      onClick={() => login()}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        width: "100%",
        padding: "10px",
        borderRadius: "6px",
        border: "1px solid #ccc",
        backgroundColor: "#fff",
        cursor: "pointer",
        fontWeight: "bold",
      }}>
      <img
        src="https://www.svgrepo.com/show/475656/google-color.svg"
        alt="Google logo"
        style={{ width: "18px", height: "18px" }}
      />
      تسجيل الدخول باستخدام Google
    </button>
  );
}
