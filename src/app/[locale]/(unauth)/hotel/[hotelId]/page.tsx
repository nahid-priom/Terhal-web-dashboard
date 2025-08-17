import React from 'react';

import Hotels from '@/apis/hotel';
import HotelDetail from '@/components/unauth/common/HotelDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

interface Review {
  id: string;
  user: {
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  rating: number;
  comment: string;
  reviewDate: string;
}

interface ReviewsResponse {
  reviews: Review[];
  totalReviews: number;
}

export default async function OfferDetailPage(
  props: {
    params: Promise<{ hotelId: string; locale: string }>;
    searchParams: Promise<{ offerId?: string }>;
  }
) {
  const searchParams = await props.searchParams;

  const {
    offerId
  } = searchParams;

  const params = await props.params;

  const {
    hotelId,
    locale
  } = params;

  const hotels = new Hotels(publicAxiosInstance);

  try {
    // Fetch hotel details first
    const hotelResp = await hotels.getDetail(hotelId);
    const hotelData = extractData(hotelResp);

    // Initialize default values for reviews and scores
    let reviewsData: ReviewsResponse = { reviews: [], totalReviews: 0 };
    let scoresData = { scores: null, totalReviews: 0 };

    try {
      // Try to fetch reviews and scores in parallel
      const [reviewsResp, scoresResp] = await Promise.all([
        hotels.getReviewsDetail(hotelId, 1, 10),
        hotels.getReviewScores(hotelId)
      ]);

      // Only update if successful
      if (reviewsResp) {
        reviewsData = extractData(reviewsResp) as ReviewsResponse;
      }
      if (scoresResp) {
        scoresData = extractData(scoresResp);
      }
    } catch (reviewError) {
      console.warn('Failed to fetch reviews or scores:', reviewError);
      // Continue with default values
    }

    return (
      <HotelDetail
        hotel={hotelData}
        reviews={reviewsData.reviews}
        reviewScores={scoresData}
        locale={locale}
        offerId={offerId}
      />
    );
  }
  catch (error) {
    console.error('Failed to fetch hotel details:', error);
    return <div>Error loading hotel details</div>;
  }
}
