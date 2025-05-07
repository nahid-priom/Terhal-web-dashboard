'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Left } from '@/components/icons';
import ReviewCard from '@/components/unauth/common/ReviewCard';
import HotelReviewScores from '@/components/unauth/common/HotelReviewScores';

export default function ReviewDetail({ reviews, locale, offerId, hotelId }: { reviews: any; locale: string; offerId: any; hotelId: string }) {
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
          reviews.reviews.map((item: any, index: any) => (
            <div className="mb-3" key={index}>
              <ReviewCard data={item} locale={locale} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
