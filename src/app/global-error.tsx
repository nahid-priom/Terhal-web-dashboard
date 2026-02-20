'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

export default function GlobalError(props: {
  error: Error & { digest?: string };
  params?: { locale?: string };
}) {
  useEffect(() => {
    Sentry.captureException(props.error);
  }, [props.error]);

  const locale = props.params?.locale || 'en';

  return (
    <html lang={locale}>
      <body className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <h1 className="text-2xl font-semibold text-gray-900">Something went wrong</h1>
          <p className="mt-2 text-gray-600">An unexpected error occurred. Please try again.</p>
          <button
            type="button"
            className="mt-4 rounded bg-black px-4 py-2 text-white hover:bg-gray-800"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
