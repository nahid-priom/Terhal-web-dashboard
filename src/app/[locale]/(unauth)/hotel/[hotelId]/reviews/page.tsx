'use client';

import React, { useState, use } from 'react';

import Hotels from '@/apis/hotel';
import ReviewDetail from '@/components/unauth/common/ReviewDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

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

export default function ReviewsDetailPage(
  props: {
    params: Promise<{ hotelId: string; locale: string }>;
    searchParams: Promise<{ offerId?: string }>;
  }
) {
  const searchParams = use(props.searchParams);

  const {
    offerId
  } = searchParams;

  const params = use(props.params);

  const {
    hotelId,
    locale
  } = params;

  const [currentPage, setCurrentPage] = useState(1);
  const [reviews, setReviews] = useState<ReviewsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const hotels = new Hotels(publicAxiosInstance);

  const loadReviews = async (page: number) => {
    try {
      setLoading(true);
      const resp = await hotels.getReviewsDetail(hotelId, page, 25);
      const data = extractData(resp) as ReviewsResponse;

      if (page === 1) {
        setReviews(data);
      } else {
        setReviews((prev) => {
          if (!prev) return data;
          return {
            ...data,
            reviews: [...prev.reviews, ...data.reviews]
          };
        });
      }

      // Check if we have more reviews to load
      setHasMore(data.reviews.length === 25);
    } catch (error) {
      console.error('Failed to fetch review details:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load initial reviews
  React.useEffect(() => {
    loadReviews(1);
  }, [hotelId]);

  const handleLoadMore = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    loadReviews(nextPage);
  };

  if (!reviews) {
    return <div>Loading...</div>;
  }

  return (
    <ReviewDetail
      reviews={reviews}
      locale={locale}
      hotelId={hotelId}
      offerId={offerId}
      onLoadMore={handleLoadMore}
      loading={loading}
      hasMore={hasMore}
    />
  );
}
