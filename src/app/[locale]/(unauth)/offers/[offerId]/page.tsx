import React from 'react';

import Offers from '@/apis/offers';
import OfferDetail from '@/components/unauth/common/OfferDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export default async function OfferDetailPage(
  props: {
    params: Promise<{ offerId: string; locale: string }>;
  }
) {
  const params = await props.params;

  const {
    offerId,
    locale
  } = params;

  const offers = new Offers(publicAxiosInstance);

  try {
    const resp = await offers.getDetail(offerId);
    const data = extractData(resp);
    return <OfferDetail offer={data} locale={locale} />;
  }
  catch (error: any) {
    console.error('Error fetching offer details:', error);
    return (
      <div className='w-[90vw] h-[90vh] flex justify-center gap-4 flex-col items-center '>
        You cannont view offer details. Please login then try again later.
        <a
          href={`/${locale}/agency-sign-in`}
          className="px-4 py-2 bg-primary-400 text-white rounded-lg hover:bg-primary-300 transition"
        >
          Sign in
        </a>
      </div>
    );
  }
}
