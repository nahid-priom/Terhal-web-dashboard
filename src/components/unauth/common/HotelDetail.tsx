'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { WhatsappShareButton } from 'react-share';
import ReactStars from 'react-stars';

import { Dialog, DialogContent, DialogOverlay, DialogPortal } from '@/components/common/dialog';
import { Left, Share } from '@/components/icons';
import AmenityCard from '@/components/unauth/common/AmenityCard';
import ReviewCard from '@/components/unauth/common/ReviewCard';

// Helper function to convert star rating to number
const convertStarRatingToNumber = (starRating: string): number => {
  switch (starRating) {
    case 'ONE': return 1;
    case 'TWO': return 2;
    case 'THREE': return 3;
    case 'FOUR': return 4;
    case 'FIVE': return 5;
    default: return 0;
  }
};

export default function HotelDetail({
  hotel,
  locale,
  offerId,
  reviews,
  reviewScores
}: {
  hotel: any;
  locale: string;
  offerId: any;
  reviews: any;
  reviewScores: any;
}) {
  const router = useRouter();
  const t = useTranslations('translations');

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  console.log('hotel', hotel);
  // State to manage the Dialog visibility
  const [open, setOpen] = useState(false);

  const [expandedFacilities, setExpandedFacilities] = useState<Record<number, boolean>>({});
  const facilitySetIndex = 0; // Add a constant index for facilities

  const toggleFacilities = (index: number, event: React.MouseEvent) => {
    event.stopPropagation();
    setExpandedFacilities(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  console.log('reviews', reviews);
  return (
    <div>
      <div className="relative">
        <div
          className="absolute z-20 h-[250px] w-full bg-cover bg-center before:absolute before:inset-0 before:z-[-1] before:bg-black/50 before:content-[''] lg:h-[300px]"
          style={{ backgroundImage: `url('${hotel.images[0]}')` }}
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
              <WhatsappShareButton url={currentUrl}>
                <Share />
              </WhatsappShareButton>
            </div>
          </div>
        </div>

        <div
          className="absolute inset-x-4 top-[225px] z-20 mx-4 max-w-full rounded-full border border-[#E7E7E7] bg-[#F6F6F6] p-2 lg:top-[275px]"
          style={{ background: '#fff' }}
        >
          <div className="relative">
            <div className="flex items-center gap-2">

              <div className='px-3'>
                <div className="text-base font-medium text-[#353535]">
                  {hotel?.name}
                </div>
                <div className="flex justify-start">
                  <ReactStars
                    count={5}
                    value={hotel?.starRating ? convertStarRatingToNumber(hotel.starRating) : 0}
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
        <div className="mb-6">
          <div className="text-base font-medium text-[#353535] mb-4">
            {t('components.table.fields.description')}
          </div>
          <div className="text-sm font-normal text-[#5D5D5D]">
            {hotel?.description}
          </div>
        </div>

        <div className="mb-5 text-lg font-medium text-[#3D3D3D]">{t('components.table.fields.what_includes')}</div>

        {hotel.amenities && hotel.amenities.length > 0 && (
          <div className="mb-8 flex gap-2">
            {hotel.amenities.map((amenity: any, index: number) => (
              <AmenityCard key={index} title={amenity.title} titleAr={amenity.titleAr} icon={amenity.icon} locale={locale} />
            ))}
          </div>
        )}

        {((hotel.facilities && hotel.facilities.length > 0) || (hotel.amenities && hotel.amenities.length > 0)) && (
          <div className="mb-2">
            <div className="flex flex-wrap gap-1">
              {(expandedFacilities[facilitySetIndex]
                ? [...(hotel.amenities || []), ...(hotel.facilities || [])]
                : [...(hotel.amenities || []), ...(hotel.facilities || [])].slice(0, 10)
              ).map((item, facilityIndex) => (
                <span
                  key={facilityIndex}
                  className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                >
                  {item}
                </span>
              ))}
            </div>
            {[...(hotel.amenities || []), ...(hotel.facilities || [])].length > 10 && (
              <button
                onClick={(e) => toggleFacilities(facilitySetIndex, e)}
                type="button"
                className="mt-2 text-xs font-medium text-[#5E9EA6] hover:underline"
              >
                {expandedFacilities[facilitySetIndex]
                  ? t("components.table.fields.show_less")
                  : ` ${t("components.table.fields.see_all")} ${[...(hotel.amenities || []), ...(hotel.facilities || [])].length} ${t("components.table.fields.items")}`}
              </button>
            )}
          </div>
        )}

        <div className="mb-5 flex items-center justify-between">
          <div className="text-lg font-medium text-[#3D3D3D] ">{t('components.table.fields.images_of_hotel')}</div>

          {/* Button to open Dialog */}
          {hotel.images.length > 0 && (
            <div
              className="gap-2 text-sm font-medium text-[#5F9AA5] hover:cursor-pointer"
              onClick={() => setOpen(true)}
            >
              {t('components.table.fields.see_all_images')}
            </div>
          )}
        </div>

        <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          {hotel.images.slice(0, 6).map((src: string, index: number) => (
            <div key={index} className="relative h-60 w-full">
              <img
                src={src}
                alt={`Image ${index + 1}`}
                className="size-full rounded-lg object-cover"
              />
            </div>
          ))}
        </div>

        {/* Dialog for All Images */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogPortal>
            <DialogOverlay className="fixed inset-0 bg-black/50 backdrop-blur-md" />
            <DialogContent className="fixed left-1/2 top-1/2 w-[90%] max-w-4xl -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto">
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {hotel.images.map((src: string, index: number) => (
                  <div key={index} className="relative h-48 w-full">
                    <img src={src} alt={`Image ${index + 1}`} className="size-full rounded-lg object-cover" />
                  </div>
                ))}
              </div>
            </DialogContent>
          </DialogPortal>
        </Dialog>



        <div className="mb-5 flex items-center justify-between">
          <div className="text-lg font-medium text-[#3D3D3D] ">
            {t('components.table.fields.reviews')}
            <span className="text-sm font-normal">
              (
              {reviewScores?.totalReviews}
              )
            </span>
          </div>

          {reviews?.reviews?.length >= 10 && (
            <Link href={`/${locale}/hotel/${hotel?.id}/reviews/?offerId=${offerId}`}>
              <div className="gap-2 text-sm font-medium text-[#5F9AA5]">
                {t('components.table.fields.see_all_reviews')}
              </div>
            </Link>
          )}
        </div>

        {reviews?.reviews?.length > 0 && (
          <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {reviews?.reviews?.map((review: any, index: number) => (
              <ReviewCard key={index} data={review} locale={locale} />
            ))}
          </div>
        )}


      </div>
    </div>
  );
}
