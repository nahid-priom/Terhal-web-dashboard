import React from 'react';
import HotelDetail from '@/components/unauth/common/HotelDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import Hotels from "@/apis/hotel";

export default async function OfferDetailPage({
  params: { hotelId, locale },
}: {
  params: { hotelId: string;locale: string };
}) {
  const hotels = new Hotels(publicAxiosInstance);
  const resp = await hotels.getDetail(hotelId);
  const data = resp.data;
  return <HotelDetail hotel={data} locale={locale} />;
}
