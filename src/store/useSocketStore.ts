import type { Socket } from "socket.io-client";
import { io } from "socket.io-client";
import { create } from "zustand";

import { AppConfig } from "@/utils/AppConfig";

interface SocketState {
  socket: Socket | null;
  isConnected: boolean;

  messageHandler: ((message: any) => void) | null;
  groupHandler: ((group: any) => void) | null;
  messageStatsHandler: ((stats: any) => void) | null;
  deleteGroupHandler: ((groupDelete: any) => void) | null;
  deleteGroupMessageHandler: ((stats: any) => void) | null;
  userStatusChangedHandler: ((status: any) => void) | null;
  newRequestHandler: (() => void) | null;
  newInvoiceHandler: (() => void) | null;

  connectSocket: (params: { userId: any }) => void;
  disconnectSocket: () => void;

  setMessageHandler: (handler: (message: any) => void) => void;
  setGroupHandler: (handler: (group: any) => void) => void;
  setMessageStatsHandler: (handler: (stats: any) => void) => void;
  setDeleteGroupHandler: (handler: (groupDelete: any) => void) => void;
  setDeleteGroupMessageHandler: (handler: (stats: any) => void) => void;
  setUserStatusChangedHandler: (handler: (status: any) => void) => void;
  setNewRequestHandler: (handler: () => void) => void;
  setNewInvoiceHandler: (handler: () => void) => void;
}

const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,

  messageHandler: null,
  groupHandler: null,
  messageStatsHandler: null,
  deleteGroupHandler: null,
  deleteGroupMessageHandler: null,
  userStatusChangedHandler: null,
  newRequestHandler: null,
  newInvoiceHandler: null,

  connectSocket: ({ userId }) => {
    // Prevent duplicate connections
    if (get().socket || !userId) return;

    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;

      // No token? Do NOT connect
      if (!accessToken) {
        console.warn("Socket skipped: no access token");
        set({ socket: null, isConnected: false });
        return;
      }

      const newSocket = io(AppConfig.baseURL, {
        transports: ["websocket"],
        auth: { token: `Bearer ${accessToken}` },
        autoConnect: true,
        withCredentials:true
      });

      newSocket.on("connect", () => {
        console.info("Socket connected:", newSocket.id);
        set({ isConnected: true });
      });

      newSocket.on("disconnect", (reason) => {
        console.info("Socket disconnected:", reason);
        set({ isConnected: false });
      });

      // ——— CRITICAL FOR PREVENTING CRASHES ———
      newSocket.on("connect_error", (err) => {
        console.error("Socket connect_error:", err);
        try {
          newSocket.disconnect();
        } catch {}
        set({ socket: null, isConnected: false });
      });

      newSocket.on("error", (err) => {
        console.error("Socket general error:", err);
      });

      // ——— Forwarded Events ———
      newSocket.on("newMessage", (message) => {
        const h = get().messageHandler;
        if (h) h(message);
      });

      newSocket.on("myGroups", (group) => {
        const h = get().groupHandler;
        if (h) h(group);
      });
    

      newSocket.on("messageStats", (stats) => {
        const h = get().messageStatsHandler;
        if (h) h(stats);
      });

      newSocket.on("groupDeleted", (data) => {
        const h = get().deleteGroupHandler;
        if (h) h(data);
      });

      newSocket.on("messageDeleted", (data) => {
        const h = get().deleteGroupMessageHandler;
        if (h) h(data);
      });

      newSocket.on("userStatusChanged", (status) => {
        const h = get().userStatusChangedHandler;
        if (h) h(status);
      });

      newSocket.on("newRequest", () => {
        const h = get().newRequestHandler;
        if (h) h();
      });
      
      newSocket.on("newNotification", () => {
        const h = get().newRequestHandler;
        if (h) h();
      });
      
      newSocket.on("bookingStatusChangeRequest", () => {
        const h = get().newRequestHandler;
        if (h) h();
      });
      
      newSocket.on("bookingStatusChangeApproved", () => {
        const h = get().newRequestHandler;
        if (h) h();
      });

      newSocket.on("bookingStatusChangeRequest", () => {
        const h = get().newRequestHandler;
        if (h) h();
      });

      newSocket.on("newInvoice", () => {
        const h = get().newInvoiceHandler;
        if (h) h();
      });

      // Attach socket ONLY after listeners are added
      set({ socket: newSocket });
    } catch (err) {
      console.error("Socket creation failed:", err);
      set({ socket: null, isConnected: false });
    }
  },

  disconnectSocket: () => {
    const existing = get().socket;

    try {
      if (existing) existing.disconnect();
    } catch (err) {
      console.error("Error disconnecting socket:", err);
    }

    set({ socket: null, isConnected: false });
  },

  // ——— Handlers ———
  setMessageHandler: (handler) => set({ messageHandler: handler }),
  setGroupHandler: (handler) => set({ groupHandler: handler }),
  setMessageStatsHandler: (handler) => set({ messageStatsHandler: handler }),
  setDeleteGroupHandler: (handler) => set({ deleteGroupHandler: handler }),
  setDeleteGroupMessageHandler: (handler) =>
    set({ deleteGroupMessageHandler: handler }),
  setUserStatusChangedHandler: (handler) =>
    set({ userStatusChangedHandler: handler }),
  setNewRequestHandler: (handler) => set({ newRequestHandler: handler }),
  setNewInvoiceHandler: (handler) => set({ newInvoiceHandler: handler }),
}));

export default useSocketStore;
