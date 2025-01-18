'use client';

import { Progress } from '@radix-ui/react-progress';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';
import ReactStars from 'react-stars';

import { Left } from '@/components/icons';
import ReviewCard from '@/components/unauth/common/ReviewCard';

export default function ReviewDetail({ review, locale, offerId, hotelId }: { review: any; locale: string; offerId: any;hotelId: string }) {
  const router = useRouter();
  const t = useTranslations('translations');

  return (
    <div className="relative">
      <div
        className="w-full border-b  border-[#F6F6F6] bg-cover bg-center "
      >
        <div className="flex h-full items-start justify-between p-5">
          <div
            className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
          >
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
        <div className="rounded-xl border border-[#F6F6F6] bg-[#F9F9F9] p-4">
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold text-[#353535]">{review[0]?.rating}</div>
            <ReactStars
              count={5}
              value={review[0]?.rating}
              size={16}
              color1="#b5b4b4"
              color2="#F3B81F"
              edit={false}
            />
          </div>
          <div className="mb-4 text-lg font-medium text-[#888888] ">
            {review?.length}
            <span className="text-xs font-normal text-[#888888] ltr:ml-2 rtl:mr-2">
              (
              {t('components.table.fields.reviews')}
              )
            </span>
          </div>

          <div className="mb-2 flex items-center gap-2">
            <div className="w-[30%] text-sm font-normal text-[#3D3D3D]">
              {t('components.table.fields.cleanliness')}
            </div>
            <div className="w-1/2">
              <Progress value={50} color="orange" />
            </div>
            <div className="w-1/5 text-sm font-normal text-[#5D5D5D]">
              4.8
            </div>
          </div>

          <div className="mb-2 flex items-center gap-2">
            <div className="w-[30%] text-sm font-normal text-[#3D3D3D]">
              {t('components.table.fields.accuracy')}
            </div>
            <div className="w-1/2">
              <Progress value={50} color="orange" />
            </div>
            <div className="w-1/5 text-sm font-normal text-[#5D5D5D]">
              4.8
            </div>
          </div>

          <div className="mb-2 flex items-center gap-2">
            <div className="w-[30%] text-sm font-normal text-[#3D3D3D]">
              {t('components.table.fields.pool')}
            </div>
            <div className="w-1/2">
              <Progress value={50} color="orange" />
            </div>
            <div className="w-1/5 text-sm font-normal text-[#5D5D5D]">
              4.8
            </div>
          </div>

          <div className="mb-2 flex items-center gap-2">
            <div className="w-[30%] text-sm font-normal text-[#3D3D3D]">
              {t('components.table.fields.room')}
            </div>
            <div className="w-1/2">
              <Progress value={50} color="orange" />
            </div>
            <div className="w-1/5 text-sm font-normal text-[#5D5D5D]">
              4.8
            </div>
          </div>

          <div className="flex items-center gap-2 ">
            <div className="w-[30%] text-sm font-normal text-[#3D3D3D]">
              {t('components.table.fields.foods')}
            </div>
            <div className="w-1/2">
              <Progress value={50} color="orange" />
            </div>
            <div className="w-1/5 text-sm font-normal text-[#5D5D5D]">
              4.8
            </div>
          </div>
        </div>
      </div>
      <div className="w-full p-5">
        {review?.map((item: any, index: any) => (
          <div className="mb-3" key={index}>
            <ReviewCard data={item} locale={locale} />
          </div>
        ))}
      </div>

    </div>
  );
}
