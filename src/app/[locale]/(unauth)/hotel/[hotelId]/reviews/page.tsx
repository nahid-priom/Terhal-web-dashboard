import React from 'react';

import Hotels from '@/apis/hotel';
import ReviewDetail from '@/components/unauth/common/ReviewDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';

export default async function ReviewsDetailPage({
  params: { hotelId, locale },
  searchParams: { offerId },
}: {
  params: { hotelId: string;locale: string };
  searchParams: { offerId?: string };

}) {
  const hotels = new Hotels(publicAxiosInstance);
  const resp = await hotels.getReviewsDetail(hotelId);
  const data = resp.data;
  return <ReviewDetail review={data} locale={locale} hotelId={hotelId} offerId={offerId} />;
}
