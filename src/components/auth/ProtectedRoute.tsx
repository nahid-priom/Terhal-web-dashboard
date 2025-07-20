'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

import { isAuthenticated as checkIsAuthenticated, handleExpiredToken } from '@/utils/authUtils';

export default function ProtectedRoute({ children, locale }: { children: ReactNode; locale: string }) {
  const router = useRouter();
  const [isValidated, setIsValidated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Run only on the client side
    const validateAuth = () => {
      const isValid = checkIsAuthenticated();

      if (isValid) {
        setIsAuthenticated(true);
      } else {
        // Token is missing or expired
        const token = window.localStorage.getItem('accessToken');
        if (token) {
          // Token exists but is expired, handle it
          handleExpiredToken();
        } else {
          // No token, redirect to login
          router.push(`/${locale}/sign-in`);
        }
        setIsAuthenticated(false);
      }

      setIsValidated(true);
    };

    validateAuth();
  }, [router, locale]);

  // Don't render anything until validation is complete
  if (!isValidated) {
    return null;
  }

  return isAuthenticated ? <>{children}</> : null;
}
