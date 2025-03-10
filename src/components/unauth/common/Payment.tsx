'use client';

import { useSearchParams } from 'next/navigation';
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

  const invoiceId = searchParams.get('invoiceId');

  const { mutate: createInvoice } = useCreateInvoice();

  const [status, setStatus] = useState(false);

  useEffect(() => {
    if (invoiceId) {
      createInvoice(
        { gateway: 'myfatoorah', invoiceId },
        {
          onSuccess: (response: any) => {
            setStatus(!!response); // Set status based on response
          },
          onError: () => {
            setStatus(false); // If there's an error, set status to false
          },
        },
      );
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

  return (
    <div className="my-10 rounded-lg bg-[#F6F6F6] p-2 text-[#5D5D5D] md:p-10">
      {locale === 'en'
        ? (
            <div>
              {status
                ? (
                    <div className="mx-auto flex w-1/4 flex-col items-center justify-center gap-3">
                      <div>Payment Successful!</div>
                      <div>Your payment has been completed.</div>
                      <Button onClick={sendMessageToFlutter}>Back to site</Button>
                    </div>
                  )
                : (
                    <div className="mx-auto flex w-1/4 flex-col items-center justify-center gap-3">
                      <div>Payment Failed</div>
                      <div>Please try again.</div>
                      <Button onClick={sendMessageToFlutter}>Back to site</Button>
                    </div>
                  )}
            </div>
          )
        : (
            <div>
              {status
                ? (
                    <div className="mx-auto flex w-1/4 flex-col items-center justify-center gap-3">
                      <div>تم الدفع بنجاح!</div>
                      <div>لقد تم إكمال الدفع الخاص بك.</div>
                      <Button onClick={sendMessageToFlutter}>العودة إلى الموقع</Button>
                    </div>
                  )
                : (
                    <div className="mx-auto flex w-1/4 flex-col items-center justify-center gap-3">
                      <div>فشل الدفع</div>
                      <div>من فضلك حاول مرة أخرى.</div>
                      <Button onClick={sendMessageToFlutter}>العودة إلى الموقع</Button>
                    </div>
                  )}
            </div>
          )}
    </div>
  );
}
