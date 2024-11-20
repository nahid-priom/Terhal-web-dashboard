'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Run only on the client side
    const token = window.localStorage.getItem('accessToken');
    if (token) {
      setIsAuthenticated(true);
    }
    else {
      router.push('/ar/sign-in');
    }
  }, [router]);

  return isAuthenticated ? <>{children}</> : null;
}
