// src/services/socket.ts
import { io, Socket } from "socket.io-client";
import { getAccessToken } from "../api/apiClient";

const SOCKET_URL = "http://localhost:7000";

export const socket: Socket = io(SOCKET_URL, {
  autoConnect: false, // 👈 تعطيل الاتصال التلقائي عند التحميل المبدئي
  transports: ["websocket", "polling"],
  auth: (cb) => {
    cb({ token: getAccessToken() });
  },
});
