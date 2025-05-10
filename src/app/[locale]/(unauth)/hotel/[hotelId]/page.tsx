import React from 'react';

import Hotels from '@/apis/hotel';
import HotelDetail from '@/components/unauth/common/HotelDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

export default async function OfferDetailPage({
  params: { hotelId, locale },
  searchParams: { offerId },
}: {
  params: { hotelId: string; locale: string };
  searchParams: { offerId?: string };
}) {
  const hotels = new Hotels(publicAxiosInstance);

  try {
    // Fetch hotel details, reviews, and review scores in parallel
    const [hotelResp, reviewsResp, scoresResp] = await Promise.all([
      hotels.getDetail(hotelId),
      hotels.getReviewsDetail(hotelId, 1, 10), // First page with 10 reviews
      hotels.getReviewScores(hotelId)
    ]);

    // Extract data from responses
    const hotelData = extractData(hotelResp);
    const reviewsData = extractData(reviewsResp);
    const scoresData = extractData(scoresResp);

    return (
      <HotelDetail
        hotel={hotelData}
        reviews={reviewsData}
        reviewScores={scoresData}
        locale={locale}
        offerId={offerId}
      />
    );
  }
  catch (error) {
    console.error('Failed to fetch hotel details:', error);

    // Optionally handle errors, e.g., render an error message or redirect
    return <div>Error loading hotel details</div>;
  }
}
