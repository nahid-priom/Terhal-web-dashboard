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
  newNotificationHandler: (() => void) | null;

  bookingStatusChangeRequest: (() => void) | null;
  bookingStatusChangeApproved: (() => void) | null;
  bookingStatusChangeRejected: (() => void) | null;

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
  setNewNotificationHandler: (handler: () => void) => void;

  setBookingStatusChangeRequest: (handler: () => void) => void;
  setBookingStatusChangeApproved: (handler: () => void) => void;
  setBookingStatusChangeRejected: (handler: () => void) => void;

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
  newNotificationHandler: null,

  bookingStatusChangeRequest: null,
  bookingStatusChangeApproved: null,
  bookingStatusChangeRejected: null,

  newInvoiceHandler: null,

  connectSocket: ({ userId }) => {
    if (get().socket || !userId) return;

    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;

      if (!accessToken) {
        console.warn("Socket skipped: no access token");
        set({ socket: null, isConnected: false });
        return;
      }

      const newSocket = io(AppConfig.baseURL, {
        transports: ["websocket"],
        auth: { token: `Bearer ${accessToken}` },
        autoConnect: true,
        withCredentials: true,
      });

      newSocket.on("connect", () => {
        console.info("Socket connected:", newSocket.id);
        set({ isConnected: true });
      });

      newSocket.on("disconnect", (reason) => {
        console.info("Socket disconnected:", reason);
        set({ isConnected: false });
      });

      newSocket.on("connect_error", (err) => {
        console.error("Socket connect_error:", err);
        try {
          newSocket.disconnect();
        } catch {}
        set({ socket: null, isConnected: false });
      });

      // ---------- Events ----------
      newSocket.on("newMessage", (message) => {
        get().messageHandler?.(message);
      });

      newSocket.on("myGroups", (group) => {
        get().groupHandler?.(group);
      });

      newSocket.on("messageStats", (stats) => {
        get().messageStatsHandler?.(stats);
      });

      newSocket.on("groupDeleted", (data) => {
        get().deleteGroupHandler?.(data);
      });

      newSocket.on("messageDeleted", (data) => {
        get().deleteGroupMessageHandler?.(data);
      });

      newSocket.on("userStatusChanged", (status) => {
        get().userStatusChangedHandler?.(status);
      });

      newSocket.on("newRequest", () => {
        get().newRequestHandler?.();
      });

      newSocket.on("newNotification", () => {
        get().newNotificationHandler?.();
      });

      // ✅ NEWLY ADDED – booking status events
      newSocket.on("bookingStatusChangeRequest", () => {
        get().bookingStatusChangeRequest?.();
      });

      newSocket.on("bookingStatusChangeApproved", () => {
        get().bookingStatusChangeApproved?.();
      });

      newSocket.on("bookingStatusChangeRejected", () => {
        get().bookingStatusChangeRejected?.();
      });

      newSocket.on("newInvoice", () => {
        get().newInvoiceHandler?.();
      });

      set({ socket: newSocket });
    } catch (err) {
      console.error("Socket creation failed:", err);
      set({ socket: null, isConnected: false });
    }
  },

  disconnectSocket: () => {
    const existing = get().socket;
    try {
      existing?.disconnect();
    } catch (err) {
      console.error("Error disconnecting socket:", err);
    }
    set({ socket: null, isConnected: false });
  },

  // ---------- Setters ----------
  setMessageHandler: (handler) => set({ messageHandler: handler }),
  setGroupHandler: (handler) => set({ groupHandler: handler }),
  setMessageStatsHandler: (handler) => set({ messageStatsHandler: handler }),
  setDeleteGroupHandler: (handler) => set({ deleteGroupHandler: handler }),
  setDeleteGroupMessageHandler: (handler) =>
    set({ deleteGroupMessageHandler: handler }),
  setUserStatusChangedHandler: (handler) =>
    set({ userStatusChangedHandler: handler }),

  setNewRequestHandler: (handler) => set({ newRequestHandler: handler }),
  setNewNotificationHandler: (handler) =>
    set({ newNotificationHandler: handler }),

  setBookingStatusChangeRequest: (handler) =>
    set({ bookingStatusChangeRequest: handler }),
  setBookingStatusChangeApproved: (handler) =>
    set({ bookingStatusChangeApproved: handler }),
  setBookingStatusChangeRejected: (handler) =>
    set({ bookingStatusChangeRejected: handler }),

  setNewInvoiceHandler: (handler) => set({ newInvoiceHandler: handler }),
}));

export default useSocketStore;
