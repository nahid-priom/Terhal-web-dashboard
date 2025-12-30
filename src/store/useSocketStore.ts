import type { Socket } from "socket.io-client";
import { io } from "socket.io-client";
import { create } from "zustand";

import { AppConfig } from "@/utils/AppConfig";

type VoidHandler = () => void;

interface SocketState {
  socket: Socket | null;
  isConnected: boolean;

  // ---------- single handlers ----------
  messageHandler: ((message: any) => void) | null;
  groupHandler: ((group: any) => void) | null;
  messageStatsHandler: ((stats: any) => void) | null;
  deleteGroupHandler: ((groupDelete: any) => void) | null;
  deleteGroupMessageHandler: ((stats: any) => void) | null;
  userStatusChangedHandler: ((status: any) => void) | null;

  newRequestHandler: VoidHandler | null;
  newInvoiceHandler: VoidHandler | null;

  bookingStatusChangeRequest: VoidHandler | null;
  bookingStatusChangeRejected: VoidHandler | null;

  // ---------- multi listeners ----------
  bookingStatusChangeApprovedHandlers: Set<VoidHandler>;
  newNotificationHandlers: Set<VoidHandler>;

  // ---------- socket ----------
  connectSocket: (params: { userId: any }) => void;
  disconnectSocket: () => void;

  // ---------- setters (single) ----------
  setMessageHandler: (handler: (message: any) => void) => void;
  setGroupHandler: (handler: (group: any) => void) => void;
  setMessageStatsHandler: (handler: (stats: any) => void) => void;
  setDeleteGroupHandler: (handler: (groupDelete: any) => void) => void;
  setDeleteGroupMessageHandler: (handler: (stats: any) => void) => void;
  setUserStatusChangedHandler: (handler: (status: any) => void) => void;

  setNewRequestHandler: (handler: VoidHandler) => void;
  setNewInvoiceHandler: (handler: VoidHandler) => void;

  setBookingStatusChangeRequest: (handler: VoidHandler) => void;
  setBookingStatusChangeRejected: (handler: VoidHandler) => void;

  // ---------- add / remove (multi) ----------
  addBookingStatusChangeApproved: (handler: VoidHandler) => void;
  removeBookingStatusChangeApproved: (handler: VoidHandler) => void;

  addNewNotificationHandler: (handler: VoidHandler) => void;
  removeNewNotificationHandler: (handler: VoidHandler) => void;
}

const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,

  // ---------- single handlers ----------
  messageHandler: null,
  groupHandler: null,
  messageStatsHandler: null,
  deleteGroupHandler: null,
  deleteGroupMessageHandler: null,
  userStatusChangedHandler: null,

  newRequestHandler: null,
  newInvoiceHandler: null,

  bookingStatusChangeRequest: null,
  bookingStatusChangeRejected: null,

  // ---------- multi ----------
  bookingStatusChangeApprovedHandlers: new Set(),
  newNotificationHandlers: new Set(),

  // ---------- socket ----------
  connectSocket: ({ userId }) => {
    if (get().socket || !userId) return;

    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;

      if (!accessToken) {
        console.warn("Socket skipped: no access token");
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

      newSocket.on("disconnect", () => {
        set({ isConnected: false });
      });

      // ---------- events ----------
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

      // ✅ multi
      newSocket.on("newNotification", () => {
        get().newNotificationHandlers.forEach((h) => h());
      });

      newSocket.on("bookingStatusChangeRequest", () => {
        get().bookingStatusChangeRequest?.();
      });

      // ✅ multi
      newSocket.on("bookingStatusChangeApproved", () => {
        get().bookingStatusChangeApprovedHandlers.forEach((h) => h());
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
    try {
      get().socket?.disconnect();
    } finally {
      set({ socket: null, isConnected: false });
    }
  },

  // ---------- setters (single) ----------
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

  setBookingStatusChangeRequest: (handler) =>
    set({ bookingStatusChangeRequest: handler }),
  setBookingStatusChangeRejected: (handler) =>
    set({ bookingStatusChangeRejected: handler }),

  // ---------- multi add / remove ----------
  addBookingStatusChangeApproved: (handler) =>
    set((state) => {
      state.bookingStatusChangeApprovedHandlers.add(handler);
      return { bookingStatusChangeApprovedHandlers: state.bookingStatusChangeApprovedHandlers };
    }),

  removeBookingStatusChangeApproved: (handler) =>
    set((state) => {
      state.bookingStatusChangeApprovedHandlers.delete(handler);
      return { bookingStatusChangeApprovedHandlers: state.bookingStatusChangeApprovedHandlers };
    }),

  addNewNotificationHandler: (handler) =>
    set((state) => {
      state.newNotificationHandlers.add(handler);
      return { newNotificationHandlers: state.newNotificationHandlers };
    }),

  removeNewNotificationHandler: (handler) =>
    set((state) => {
      state.newNotificationHandlers.delete(handler);
      return { newNotificationHandlers: state.newNotificationHandlers };
    }),
}));

export default useSocketStore;
