import React from 'react';

import Hotels from '@/apis/hotel';
import ReviewDetail from '@/components/unauth/common/ReviewDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

export default async function ReviewsDetailPage({
  params: { hotelId, locale },
  searchParams: { offerId },
}: {
  params: { hotelId: string; locale: string };
  searchParams: { offerId?: string };
}) {
  const hotels = new Hotels(publicAxiosInstance);

  try {
    const resp = await hotels.getReviewsDetail(hotelId);
    const data = extractData(resp);

    return <ReviewDetail review={data} locale={locale} hotelId={hotelId} offerId={offerId} />;
  }
  catch (error) {
    console.error('Failed to fetch review details:', error);
    return <div>Error loading review details</div>;
  }
}
