import React from 'react';

import Offers from '@/apis/offers';
import AirlineDetail from '@/components/unauth/common/AirlineDetial';
import { publicAxiosInstance } from '@/libs/axiosInstance';

export default async function OfferDetailPage({
  params: { airlineId, locale },
  searchParams: { offerId },

}: {
  params: { airlineId: string;locale: string };
  searchParams: { offerId?: string };

}) {
  const offers = new Offers(publicAxiosInstance);
  const resp = await offers.getDetail(airlineId);
  const data = resp.data;

  return <AirlineDetail airline={data} locale={locale} offerId={offerId} />;
}
