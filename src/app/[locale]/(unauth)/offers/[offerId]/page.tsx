import React from 'react';

import Offers from '@/apis/offers';
import OfferDetail from '@/components/unauth/common/OfferDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export default async function OfferDetailPage({
  params: { offerId, locale },
}: {
  params: { offerId: string; locale: string };
}) {
  const offers = new Offers(publicAxiosInstance);

  try {
    const resp = await offers.getDetail(offerId);
    const data = extractData(resp);
    return <OfferDetail offer={data} locale={locale} />;
  }
  catch (error: any) {
    console.error('Error fetching offer details:', error);
    return (
      <div>
        Error loading offer details. Please try again later.
      </div>
    );
  }
}
