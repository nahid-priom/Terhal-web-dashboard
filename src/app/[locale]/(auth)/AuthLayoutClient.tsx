'use client';

import { useEffect } from 'react';

import useAuthStore from '@/store/authStore';
import useSocketStore from '@/store/useSocketStore';

export default function AuthLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = useAuthStore(state => state.userId);

  const connectSocket = useSocketStore(state => state.connectSocket);
  const disconnectSocket = useSocketStore(state => state.disconnectSocket);

  useEffect(() => {
    if (userId) {
      connectSocket({ userId });
    }
    else {
      disconnectSocket();
    }
  }, [userId]);

  return <>{children}</>;
}
