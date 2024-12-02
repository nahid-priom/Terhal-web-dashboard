import React from 'react';

import Offers from '@/apis/offers';
import OfferDetail from '@/components/unauth/common/OfferDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';

export default async function OfferDetailPage({
  params: { offerId, locale },
}: {
  params: { offerId: string;locale: string };
}) {
  const offers = new Offers(publicAxiosInstance);
  const resp = await offers.getDetail(offerId);
  const data = resp.data;

  console.log('1', data);
  console.log('2-', data.servicesIncluded.hotel);
  console.log('2', data.servicesIncluded.flights);

  for (const item of data.servicesIncluded.flights) {
    console.log('3', item);
  }
  return <OfferDetail offer={data} locale={locale} />;
}
