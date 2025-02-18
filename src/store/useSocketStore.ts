import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { create } from 'zustand';

import { AppConfig } from '@/utils/AppConfig';

interface SocketState {
  socket: Socket | null;
  isConnected: boolean;
  messageHandler: ((message: any) => void) | null;
  groupHandler: ((group: any) => void) | null;
  messageStatsHandler: ((group: any) => void) | null;

  connectSocket: (params: { userId: any }) => void;
  disconnectSocket: () => void;
  setMessageHandler: (handler: (message: any) => void) => void;
  setGroupHandler: (handler: (group: any) => void) => void;
  setMessageStatsHandler: (handler: (group: any) => void) => void;
}

const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,
  messageHandler: null, // Store the message handler function
  groupHandler: null, // Store the group handler function
  messageStatsHandler: null, // Store the messageStats handler function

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
}));

export default useSocketStore;
