import type { Socket } from "socket.io-client";
import { io } from "socket.io-client";
import { create } from "zustand";

import { AppConfig } from "@/utils/AppConfig";

type VoidHandler = () => void;
type InvoiceHandler = (notification: any) => void;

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
  newInvoiceHandler: InvoiceHandler | null;

  bookingStatusChangeRequest: VoidHandler | null;
  bookingStatusChangeRejected: VoidHandler | null;

  // ---------- multi listeners ----------
  bookingStatusChangeApprovedHandlers: Set<VoidHandler>;
  newNotificationHandlers: Set<(notification: any) => void>;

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
  setNewInvoiceHandler: (handler: InvoiceHandler) => void;

  setBookingStatusChangeRequest: (handler: VoidHandler) => void;
  setBookingStatusChangeRejected: (handler: VoidHandler) => void;

  // ---------- add / remove (multi) ----------
  addBookingStatusChangeApproved: (handler: VoidHandler) => void;
  removeBookingStatusChangeApproved: (handler: VoidHandler) => void;

  addNewNotificationHandler: (handler: (notification: any) => void) => void;
  removeNewNotificationHandler: (handler: (notification: any) => void) => void;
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

      // ---------- multi: notifications ----------
      newSocket.on("newNotification", (notification) => {
        console.log("New notification received:", notification);

        const role =
          typeof window !== "undefined"
            ? localStorage.getItem("role")
            : null;

        if (role === "admin" && notification?.type === "OFFER_APPROVE") return;

        let derivedType = notification.type;

        if (notification.type === "NEW_INVOICE") {
          const title = notification.title?.toLowerCase() || "";
          if (title.includes("request")) {
            derivedType = "NEW_REQUEST_PAYMENT";
          } else if (title.includes("offer")) {
            derivedType = "NEW_OFFER_PAYMENT";
          }
        }

        const enrichedNotification = {
          ...notification,
          derivedType,
        };

        get().newNotificationHandlers.forEach((h) =>
          h(enrichedNotification)
        );
      });

      newSocket.on("bookingStatusChangeRequest", () => {
        get().bookingStatusChangeRequest?.();
      });

      // ---------- multi ----------
      newSocket.on("bookingStatusChangeApproved", () => {
        get().bookingStatusChangeApprovedHandlers.forEach((h) => h());
      });

      newSocket.on("bookingStatusChangeRejected", () => {
        get().bookingStatusChangeRejected?.();
      });

      // ---------- newInvoice (both request & offer payments) ----------
      newSocket.on("newInvoice", (notification) => {
        console.log("New invoice event:", notification);

        let derivedType = "NEW_INVOICE";

        const title = notification?.title?.toLowerCase() || "";
        const dataType = notification?.data?.type?.toLowerCase() || "";

        if (title.includes("request") || dataType.includes("request")) {
          derivedType = "NEW_REQUEST_PAYMENT";
        } else if (title.includes("offer") || title.includes("offfer") || dataType.includes("offer")) {
          derivedType = "NEW_OFFER_PAYMENT";
        }

        const enriched = {
          ...notification,
          derivedType,
        };

        get().newInvoiceHandler?.(enriched);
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
      return {
        bookingStatusChangeApprovedHandlers:
          state.bookingStatusChangeApprovedHandlers,
      };
    }),

  removeBookingStatusChangeApproved: (handler) =>
    set((state) => {
      state.bookingStatusChangeApprovedHandlers.delete(handler);
      return {
        bookingStatusChangeApprovedHandlers:
          state.bookingStatusChangeApprovedHandlers,
      };
    }),

  addNewNotificationHandler: (handler) =>
    set((state) => {
      state.newNotificationHandlers.add(handler);
      return { newNotificationHandlers: new Set(state.newNotificationHandlers) };
    }),

  removeNewNotificationHandler: (handler) =>
    set((state) => {
      state.newNotificationHandlers.delete(handler);
      return { newNotificationHandlers: new Set(state.newNotificationHandlers) };
    }),
}));

export default useSocketStore;
