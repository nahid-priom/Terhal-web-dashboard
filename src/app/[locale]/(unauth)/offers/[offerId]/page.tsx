import React from 'react';

import Offers from '@/apis/offers';
import OfferDetail from '@/components/unauth/common/OfferDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';

export default async function OfferDetailPage({
  params: { offerId, locale },
}: {
  params: { offerId: string;locale: string };
}) {
  console.log('offerId', offerId);
  const offers = new Offers(publicAxiosInstance);
  const resp = await offers.getDetail(offerId);
  const data = resp.data;

  return <OfferDetail offer={data} locale={locale} />;
}
