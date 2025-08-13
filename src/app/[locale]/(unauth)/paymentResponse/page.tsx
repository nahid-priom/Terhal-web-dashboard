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
    <Suspense fallback={null}>
      <PaymentLayout locale={props.params.locale} />
    </Suspense>
  );
};

export default PaymentResponse;
