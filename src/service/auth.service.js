import { apiClient, setAccessToken } from "../api/apiClient";

export const AuthService = {
  async loginWithGoogle(idToken) {
    const response = await apiClient.post("/auth/google/mobile", { idToken });
    if (response.data?.access_token) {
      setAccessToken(response.data.access_token);
    }
    return response.data;
  },

  async refreshSession() {
    const response = await apiClient.post("/auth/refresh");
    if (response.data?.access_token) {
      setAccessToken(response.data.access_token);
    }
    return response.data;
  },

  async logout() {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },
};
