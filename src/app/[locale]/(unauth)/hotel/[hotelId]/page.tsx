import React from 'react';

import Hotels from '@/apis/hotel';
import HotelDetail from '@/components/unauth/common/HotelDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';

export default async function OfferDetailPage({
  params: { hotelId, locale },
  searchParams: { offerId },
}: {
  params: { hotelId: string;locale: string };
  searchParams: { offerId?: string };

}) {
  const hotels = new Hotels(publicAxiosInstance);
  const resp = await hotels.getDetail(hotelId);
  const data = resp.data;
  return <HotelDetail hotel={data} locale={locale} offerId={offerId} />;
}
