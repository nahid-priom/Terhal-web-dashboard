import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { create } from 'zustand';

import { toast } from '@/components/hooks/common/use-toast';
import { AppConfig } from '@/utils/AppConfig';

interface SocketState {
  socket: Socket | null;
  isConnected: boolean;
  messageHandler: ((message: any) => void) | null;

  connectSocket: (params: { userId: any }) => void;
  disconnectSocket: () => void;
  setMessageHandler: (handler: (message: any) => void) => void;
}

const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,
  messageHandler: null, // Store the message handler function

  connectSocket: ({ userId }) => {
    if (get().socket || !userId) { return; }
    const accessToken = localStorage.getItem('accessToken');

    const newSocket = io(AppConfig.baseURL, {
      transports: ['websocket'],
      auth: { token: `Bearer ${accessToken}` },
    });

    newSocket.on('connect', () => {
      set({ isConnected: true });
      console.log('Socket connected:', newSocket.id);
    });

    newSocket.on('disconnect', () => {
      set({ isConnected: false });
      console.log('Socket disconnected');
    });

    newSocket.on('newMessage', (message: any) => {
      toast({ variant: 'success', title: message?.content });
      console.log('Received newMessage:', message);

      // Use the stored message handler function to update UI
      const messageHandler = get().messageHandler;
      if (messageHandler) {
        messageHandler(message);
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
}));

export default useSocketStore;
