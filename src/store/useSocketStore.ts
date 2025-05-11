import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { create } from 'zustand';

import { AppConfig } from '@/utils/AppConfig';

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
  messageHandler: null, // Store the message handler function
  groupHandler: null, // Store the group handler function
  messageStatsHandler: null, // Store the messageStats handler function
  deleteGroupHandler: null, // Store the delete group handler function
  deleteGroupMessageHandler: null, // Store the delete group message handler function
  userStatusChangedHandler: null, // Store the user status handler function
  newRequestHandler: null, // Store the newRequest handler function
  newInvoiceHandler: null, // Store the newInvoice handler function

  connectSocket: ({ userId }) => {
    if (get().socket || !userId) {
      return;
    }
    const accessToken = localStorage.getItem('accessToken');

    const newSocket = io(AppConfig.baseURL, {
      transports: ['websocket'],
      auth: { token: `Bearer ${accessToken}` },
    });

    newSocket.on('connect', () => {
      set({ isConnected: true });
      // console.log('Socket connected:', newSocket.id);
    });

    newSocket.on('disconnect', () => {
      set({ isConnected: false });
      // console.log('Socket disconnected');
    });

    newSocket.on('newMessage', (message: any) => {
      const messageHandler = get().messageHandler;
      if (messageHandler) {
        messageHandler(message);
      }
    });
    newSocket.on('myGroups', (group: any) => {
      const groupHandler = get().groupHandler;
      if (groupHandler) {
        groupHandler(group);
      }
    });

    newSocket.on('messageStats', (stats: any) => {
      const messageStatsHandler = get().messageStatsHandler;
      if (messageStatsHandler) {
        messageStatsHandler(stats);
      }
    });

    newSocket.on('groupDeleted', (groupDelete: any) => {
      const deleteGroupHandler = get().deleteGroupHandler;
      if (deleteGroupHandler) {
        deleteGroupHandler(groupDelete);
      }
    });

    newSocket.on('messageDeleted', (groupDelete: any) => {
      const deleteGroupMessageHandler = get().deleteGroupMessageHandler;
      if (deleteGroupMessageHandler) {
        deleteGroupMessageHandler(groupDelete);
      }
    });

    newSocket.on('userStatusChanged', (status: { user: string; isConnected: boolean }) => {
      const userStatusChangedHandler = get().userStatusChangedHandler;
      if (userStatusChangedHandler) {
        userStatusChangedHandler(status);
      }
    });

    newSocket.on('newRequest', () => {
      const newRequestHandler = get().newRequestHandler;
      if (newRequestHandler) {
        newRequestHandler();
      }
    });

    newSocket.on('newInvoice', () => {
      const newInvoiceHandler = get().newInvoiceHandler;
      if (newInvoiceHandler) {
        newInvoiceHandler();
      }
    });

    set({ socket: newSocket });
  },

  disconnectSocket: () => {
    const existingSocket = get().socket;
    if (existingSocket) {
      existingSocket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },

  setMessageHandler: handler => set({ messageHandler: handler }), // Set the message handler

  setGroupHandler: handler => set({ groupHandler: handler }), // Set the group handler

  setMessageStatsHandler: handler => set({ messageStatsHandler: handler }), // Set the message stats handler

  setDeleteGroupHandler: handler => set({ deleteGroupHandler: handler }), // Set the group delete handler

  setDeleteGroupMessageHandler: handler => set({ deleteGroupMessageHandler: handler }), // Set the delete group message handler

  setUserStatusChangedHandler: handler => set({ userStatusChangedHandler: handler }), // Set the user status handler

  setNewRequestHandler: handler => set({ newRequestHandler: handler }), // Set the newRequest handler

  setNewInvoiceHandler: handler => set({ newInvoiceHandler: handler }), // Set the newInvoice handler
}));

export default useSocketStore;
