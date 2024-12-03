'use client';

import { useRouter } from 'next/navigation';
import React from 'react';
import ReactStars from 'react-stars';

import type { IOfferDetail } from '@/apis/offers';
import { Left, Share } from '@/components/icons';
import ReviewCard from '@/components/unauth/common/ReviewCard';
import {useTranslations} from "next-intl";

export default function HotelDetail({ hotel, locale }: { hotel: IOfferDetail; locale: string }) {
  console.log('hotel', hotel);
  console.log('locale', locale);
  const router = useRouter();
  const images = [
    'https://picsum.photos/200/300', // Replace with your image URLs
    'https://picsum.photos/200/300',
    'https://picsum.photos/200/300',
    'https://picsum.photos/200/300',
    'https://picsum.photos/200/300',
    'https://picsum.photos/200/300',
    'https://picsum.photos/200/300',
    'https://picsum.photos/200/300',
    'https://picsum.photos/200/300',
  ];
  const DEFAULT_IMAGE = '/images/mock-map.png';
  const t = useTranslations('Hotel');

  return (
    <div>
      <div className=" relative">
        <div
          className="absolute z-20   h-[250px] w-full  bg-cover bg-center before:absolute before:inset-0 before:z-[-1] before:bg-black/50 before:content-[''] lg:h-[300px]"
          style={{ backgroundImage: `url('https://picsum.photos/200/300')` }}
        >
          <div className="z-30 flex h-full items-start justify-between p-5">
            <div
              className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
            >
              <div className="text-white rtl:rotate-180" onClick={() => router.back()}>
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
          className="absolute inset-x-4 top-[225px] z-30 mx-4 max-w-full rounded-full border border-[#E7E7E7] bg-[#F6F6F6] p-2 lg:top-[275px]"
          style={{ background: '#fff' }}
        >
          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="size-[48px] rounded-full bg-white">
                <img src="https://picsum.photos/200/300" className="size-full rounded-full" />
              </div>
              <div>
                <div className="text-base font-medium text-[#353535]">{hotel.servicesIncluded.hotel.data.name}</div>
                <div className={'flex justify-start'}>
                  <ReactStars
                      count={5}
                      value={hotel.servicesIncluded.hotel.data.starRating}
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
          <div className="flex items-center gap-2 rounded-full border border-[#E7E7E7] bg-[#F6F6F6] px-3 py-2">
            <div className="size-4"></div>
            <div className="text-sm font-normal text-[#3D3D3D]">test</div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-[#E7E7E7] bg-[#F6F6F6] px-3 py-2">
            <div className="size-4"></div>
            <div className="text-sm font-normal text-[#3D3D3D]">Free parking on premises</div>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <div className="text-lg font-medium text-[#3D3D3D] ">{t('images_of_hotel')}</div>

          <div className="gap-2 text-sm font-medium text-[#5F9AA5]">
            {t('see_all_images')}
          </div>
        </div>

        <div className="mb-3 grid grid-cols-6 gap-4">
          {images.map((src, index) => (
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
            <span className="text-sm font-normal">(2,334)</span>
          </div>

          <div className="gap-2 text-sm font-medium text-[#5F9AA5]">
            {t('see_all_reviews')}
          </div>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-4">
          <ReviewCard name="" />
        </div>
      </div>

    </div>
  );
}
