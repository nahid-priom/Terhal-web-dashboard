'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = window.localStorage.getItem('accessToken');
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/ar/sign-in');
    }
  }, [isAuthenticated, router]);

  return isAuthenticated ? children : null;
}
