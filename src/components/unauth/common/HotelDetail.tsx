'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';
import ReactStars from 'react-stars';

import { Left, Share } from '@/components/icons';
import ReviewCard from '@/components/unauth/common/ReviewCard';

export default function HotelDetail({ hotel, locale, offerId }: { hotel: any; locale: string; offerId: any }) {
  const router = useRouter();
  const DEFAULT_IMAGE = '/images/mock-map.png';
  const t = useTranslations('Hotel');
  return (
    <div>
      <div className=" relative">
        <div
          className="absolute z-20   h-[250px] w-full  bg-cover bg-center before:absolute before:inset-0 before:z-[-1] before:bg-black/50 before:content-[''] lg:h-[300px]"
          style={{ backgroundImage: `url('https://picsum.photos/200/300')` }}
        >
          <div className="z-10 flex h-full items-start justify-between p-5">
            <div
              className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
            >
              <div className="text-white rtl:rotate-180" onClick={() => router.push(`/${locale}/offers/${offerId}`)}>
                <Left />
              </div>
            </div>
            <div
              className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
            >
              <div className="text-white">
                <Share />
              </div>
            </div>
          </div>
        </div>

        <div
          className="absolute inset-x-4 top-[225px] z-20 mx-4 max-w-full rounded-full border border-[#E7E7E7] bg-[#F6F6F6] p-2 lg:top-[275px]"
          style={{ background: '#fff' }}
        >
          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="size-[48px] rounded-full bg-white">
                <img src={hotel?.avatar} className="size-full rounded-full" />
              </div>
              <div>
                <div className="text-base font-medium text-[#353535]">
                  {hotel?.name}
                </div>
                <div className="flex justify-start">
                  <ReactStars
                    count={5}
                    value={hotel?.starRating}
                    size={16}
                    color1="#b5b4b4"
                    color2="#F3B81F"
                    edit={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 pt-[360px]">
        <div className="mb-5 text-lg font-medium text-[#3D3D3D]">{t('what_includes')}</div>

        <div className="mb-8 flex gap-2">
          {hotel.amenities.map((amenity: any) => (
            <div
              key={amenity.title}
              className="flex items-center gap-2 rounded-full border border-[#E7E7E7] bg-[#F6F6F6] px-3 py-2"
            >
              <div className="size-4">
                <img className="size-full object-cover" src={amenity.icon} alt="" />
              </div>
              <div className="text-sm font-normal text-[#3D3D3D]">
                {locale === 'ar' ? amenity.titleAr : amenity.title}
              </div>
            </div>
          ))}

        </div>

        <div className="mb-5 flex items-center justify-between">
          <div className="text-lg font-medium text-[#3D3D3D] ">{t('images_of_hotel')}</div>

          <div className="gap-2 text-sm font-medium text-[#5F9AA5]">
            {t('see_all_images')}
          </div>
        </div>

        <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          {hotel.images.map((src: any, index: any) => (
            <div key={index} className="relative h-60 w-full">
              <img
                src={src}
                alt={`Image ${index + 1}`}
                className="size-full rounded-lg object-cover"
              />
            </div>
          ))}
        </div>

        <div className="mb-5 text-lg font-medium text-[#3D3D3D]">{t('where_is_your_hotel')}</div>

        <div className="mb-5 rounded-2xl">
          <img src={DEFAULT_IMAGE} className="h-72 w-full rounded-2xl object-cover" />
        </div>

        <div className="mb-5 flex items-center justify-between">
          <div className="text-lg font-medium text-[#3D3D3D] ">
            {t('reviews')}
            <span className="text-sm font-normal">
              (
              {hotel.reviews.length}
              )
            </span>
          </div>

          <Link href={`/${locale}/hotel/${hotel?.id}/reviews/?offerId=${offerId}`}>
            <div className="gap-2 text-sm font-medium text-[#5F9AA5]">
              {t('see_all_reviews')}
            </div>
          </Link>
        </div>

        <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 ">
          {hotel.reviews.map((review: any) => (
            <ReviewCard data={review} locale={locale} />
          ))}
        </div>
      </div>

    </div>
  );
}
