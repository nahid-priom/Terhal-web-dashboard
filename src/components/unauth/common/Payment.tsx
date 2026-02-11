'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { useCreateInvoice } from '@/components/hooks/payments/useGetStatus';

// Extend the Window interface
declare global {
  interface Window {
    FlutterChannel?: {
      postMessage: (message: string) => void;
    };
  }
}

export default function PaymentLayout({ locale }: { locale: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const invoiceId = searchParams?.get('invoiceId');

  const { mutate: createInvoice } = useCreateInvoice();

  useEffect(() => {
    if (invoiceId) {
      createInvoice(
        { gateway: 'myfatoorah', invoiceId },
        {
          onSuccess: (response: any) => {
            const isSuccess = response === true || response?.data === true;
            if (window.FlutterChannel) {
              window.FlutterChannel.postMessage(isSuccess ? 'success' : 'failure');
            }
            router.push(`/${locale}`);
          },
          onError: () => {
            if (window.FlutterChannel) {
              window.FlutterChannel.postMessage('failure');
            }
            router.push(`/${locale}`);
          },
        },
      );

    }
  }, [invoiceId, createInvoice]);

  // Do not render any result UI; let the app handle it via Flutter channel
  return null;
}
