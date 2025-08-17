import { unstable_setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';

import PaymentLayout from '@/components/unauth/common/Payment';

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;

  const {
    locale
  } = params;

  console.log(locale);

  return {
    title: 'Terhal',
  };
}

const PaymentResponse = async (props: { params: Promise<{ locale: string }> }) => {
  unstable_setRequestLocale((await props.params).locale);

  return (
    <Suspense fallback={null}>
      <PaymentLayout locale={(await props.params).locale} />
    </Suspense>
  );
};

export default PaymentResponse;
