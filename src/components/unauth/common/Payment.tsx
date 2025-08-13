'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/common/button';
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

  const invoiceId = searchParams.get('invoiceId');

  const { mutate: createInvoice } = useCreateInvoice();

  const [status, setStatus] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (invoiceId) {
      createInvoice(
        { gateway: 'myfatoorah', invoiceId },
        {
          onSuccess: (response: any) => {
            const isSuccess = response === true || response?.data === true;
            setStatus(!!isSuccess);
            setLoading(false);
          },
          onError: () => {
            setStatus(false);
            setLoading(false);
          },

        },
      );
      console.log(status);

    }
  }, [invoiceId, createInvoice]);

  // Function to send message to Flutter
  const sendMessageToFlutter = () => {
    if (window.FlutterChannel) {
      window.FlutterChannel.postMessage(status ? 'success' : 'failure');
    }
    else {
      console.log('FlutterChannel not available');
    }
  };

  // Auto call and redirect after 2.5s when status is resolved
  useEffect(() => {
    if (!loading && status !== null) {
      const timerId = setTimeout(() => {
        sendMessageToFlutter();
        // Fallback redirect in case Flutter handler is not available
        router.push(`/${locale}`);
      }, 2500);

      return () => clearTimeout(timerId);
    }
    return undefined;
  }, [loading, status, router, locale]);

  return (
    <div className="my-10 rounded-lg bg-[#F6F6F6] p-2 text-[#5D5D5D] lg:p-10">
      {locale === 'en'
        ? (
          <div className="mx-auto flex flex-col items-center justify-center gap-3 lg:w-1/4">
            {loading
              ? (
                <div className="flex flex-col items-center">
                  <div className="size-10 animate-spin rounded-full border-4 border-gray-300 border-t-[#5D5D5D]"></div>
                  <div>Processing Payment...</div>
                </div>
              )
              : status
                ? (
                  <>
                    <div>Payment Successful!</div>
                    <div>Your payment has been completed.</div>
                    <Button onClick={sendMessageToFlutter}>Back to Terhal</Button>
                  </>
                )
                : (
                  <>
                    <div>Payment Failed</div>
                    <div>Please try again.</div>
                    <Button onClick={sendMessageToFlutter}>Back to Terhal</Button>
                  </>
                )}
          </div>
        )
        : (
          <div className="mx-auto flex flex-col items-center justify-center gap-3 lg:w-1/4">
            {loading
              ? (
                <div className="flex flex-col items-center">
                  <div className="size-10 animate-spin rounded-full border-4 border-gray-300 border-t-[#5D5D5D]"></div>
                  <div>جاري معالجة الدفع...</div>
                </div>
              )
              : status
                ? (
                  <>
                    <div>تم الدفع بنجاح!</div>
                    <div>لقد تم إكمال الدفع الخاص بك.</div>
                    <Button onClick={sendMessageToFlutter}>العودة إلى ترحال</Button>
                  </>
                )
                : (
                  <>
                    <div>فشل الدفع</div>
                    <div>من فضلك حاول مرة أخرى.</div>
                    <Button onClick={sendMessageToFlutter}>العودة إلى ترحال</Button>
                  </>
                )}
          </div>
        )}
    </div>
  );
}
