import { unstable_setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';

import PaymentLayout from '@/components/unauth/common/Payment';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }) {
  console.log(locale);

  return {
    title: 'Terhal',
  };
}

const PaymentResponse = (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);

  return (
    <div className="container mx-auto block w-full">
      <Suspense fallback={<div>Loading...</div>}>
        <PaymentLayout locale={props.params.locale} />
      </Suspense>
    </div>
  );
};

export default PaymentResponse;
