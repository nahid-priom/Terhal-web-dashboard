// AuthLayoutClient.tsx
"use client";

import { useEffect } from "react";

import useAuthStore from "@/store/authStore";
import useSocketStore from "@/store/useSocketStore";

export default function AuthLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = useAuthStore((state) => state.userId);

  const connectSocket = useSocketStore((state) => state.connectSocket);
  const disconnectSocket = useSocketStore((state) => state.disconnectSocket);

  useEffect(() => {
    // run async-safe, catch any unexpected error so it doesn't crash the app
    try {
      if (userId) {
        // make sure we don't throw synchronously
        connectSocket({ userId });
      } else {
        disconnectSocket();
      }
    } catch (err) {
      // log and ensure socket disconnected
      // eslint-disable-next-line no-console
      console.error("AuthLayoutClient effect error:", err);
      try {
        disconnectSocket();
      } catch { }
    }

    // we do not return a cleanup here because connectSocket/disconnectSocket manage socket lifecycle
  }, [userId, connectSocket, disconnectSocket]);

  return <>{children}</>;
}
