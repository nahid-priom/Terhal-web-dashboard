'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Left } from '@/components/icons';
import ReviewCard from '@/components/unauth/common/ReviewCard';
import HotelReviewScores from '@/components/unauth/common/HotelReviewScores';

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

export default function ReviewDetail({
  reviews,
  locale,
  offerId,
  hotelId,
  onLoadMore,
  loading,
  hasMore
}: {
  reviews: ReviewsResponse;
  locale: string;
  offerId: any;
  hotelId: string;
  onLoadMore: () => void;
  loading: boolean;
  hasMore: boolean;
}) {
  const router = useRouter();
  const t = useTranslations('translations');

  return (
    <div className="relative">
      <div className="w-full border-b border-[#F6F6F6] bg-cover bg-center">
        <div className="flex h-full items-start justify-between p-5">
          <div className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]">
            <div className="text-white rtl:rotate-180" onClick={() => router.push(`/${locale}/hotel/${hotelId}?offerId=${offerId}`)}>
              <Left />
            </div>
          </div>

          <div className="text-lg font-medium text-[#353535]">
            {t('components.table.fields.reviews')}
          </div>
        </div>
      </div>

      <div className="p-5">
        <HotelReviewScores hotelId={hotelId} />
      </div>

      <div className="w-full p-5">
        {reviews.reviews.length > 0 && (
          reviews.reviews.map((item: Review, index: number) => (
            <div className="mb-3" key={item.id || index}>
              <ReviewCard data={item} locale={locale} />
            </div>
          ))
        )}
      </div>

      {hasMore && (
        <div className="flex justify-center p-4">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="rounded-lg bg-[#5E9EA6] px-6 py-2 text-white hover:bg-[#4d8a91] disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  );
}
