import React from 'react';

import Offers from '@/apis/offers';
import HotelDetail from '@/components/unauth/common/HotelDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';

export default async function OfferDetailPage({
  params: { hotelId, locale },
}: {
  params: { hotelId: string;locale: string };
}) {
  const offers = new Offers(publicAxiosInstance);
  const resp = await offers.getDetail(hotelId);
  const data = resp.data;
  return <HotelDetail hotel={data} locale={locale} />;
}
