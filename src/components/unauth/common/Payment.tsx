'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { Button } from '@/components/common/button';
import { useCreateInvoice } from '@/components/hooks/payments/useGetStatus';

export default function PaymentLayout({ locale }: { locale: string }) {
  const searchParams = useSearchParams();

  const paymentId = searchParams.get('paymentId');
  const Id = searchParams.get('Id');

  const { mutate: createInvoice } = useCreateInvoice();

  useEffect(() => {
    if (paymentId && Id) {
      createInvoice({ gateway: Id, paymentId });
    }
  }, [paymentId, Id, createInvoice]);
  return (
    <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
      {locale === 'en'
        ? (
            <div className="mx-auto flex w-1/4 flex-col items-center justify-center gap-3">
              <div>
                Payment Successful!
              </div>
              <div>
                Your payment has been completed.
              </div>

              <Button className="">
                Back to site
              </Button>
            </div>
          )
        : (
            <div className="mx-auto flex w-1/4 flex-col items-center justify-center gap-3">
              <div>
                Payment Successful!
              </div>
              <div>
                Your payment has been completed.
              </div>

              <Button className="">
                Back to site
              </Button>
            </div>
          )}
    </div>
  );
}
