import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { create } from 'zustand';

import { toast } from '@/components/hooks/common/use-toast';
import { AppConfig } from '@/utils/AppConfig';

interface SocketState {
  socket: Socket | null;
  isConnected: boolean;

  connectSocket: (params: { userId: any }) => void;
  disconnectSocket: () => void;
}

const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,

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
}));

export default useSocketStore;
