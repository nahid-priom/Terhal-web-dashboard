import { Button } from '@/components/common/button';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import ReactStars from 'react-stars';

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

export default function HotelCard({
  data,
}: {
  data?: any;
}) {
  const numericStarRating = data?.data?.starRating ? convertStarRatingToNumber(data.data.starRating) : 0;
  const [showAllFacilities, setShowAllFacilities] = useState(false);
  const [showAllImages, setShowAllImages] = useState(false);
  const [showAllBedTypes, setShowAllBedTypes] = useState(false);
  const [showAllRoomPhotos, setShowAllRoomPhotos] = useState(false);

  // Room details
  const facilities = data?.room?.facilities || [];
  const displayedFacilities = showAllFacilities ? facilities : facilities.slice(0, 3);

  const bedTypes = data?.room?.bedTypes || [];
  const displayedBedTypes = showAllBedTypes ? bedTypes : bedTypes.slice(0, 3);

  // Room photos
  const roomPhotos = data?.room?.photos || [];
  const displayedRoomPhotos = showAllRoomPhotos ? roomPhotos : roomPhotos.slice(0, 3);

  // Hotel images
  const images = data?.data?.images || [];
  const displayedImages = showAllImages ? images : images.slice(0, 3);

  const toggleFacilities = () => {
    setShowAllFacilities(!showAllFacilities);
  };

  const toggleImages = () => {
    setShowAllImages(!showAllImages);
  };

  const toggleBedTypes = () => {
    setShowAllBedTypes(!showAllBedTypes);
  };

  const toggleRoomPhotos = () => {
    setShowAllRoomPhotos(!showAllRoomPhotos);
  };

  // Extract address, city and country values safely
  const addressStr = typeof data?.data?.address === 'object'
    ? (data?.data?.address?.city || '')
    : (typeof data?.data?.address === 'string' ? data.data.address : '');

  const cityName = data?.data?.city?.name ||
    (typeof data?.data?.city === 'string' ? data.data.city : '');

  const countryName = data?.data?.country?.name ||
    (typeof data?.data?.country === 'string' ? data.data.country : '');

  // Extract review data
  const reviewCount = data?.data?.reviewCount || 0;
  const reviewScore = data?.data?.reviewScore || 0;

  // Check if we have location data to display
  const hasLocationData = addressStr || cityName || countryName;
  const t = useTranslations('translations');

  return (
    <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
      <div className="flex gap-2 flex-col sm:flex-row">
        <div className="sm:w-1/4 mb-4 sm:mb-0">
          {images.length > 0 ? (
            <div className="space-y-2">
              <div className="h-32 w-full overflow-hidden rounded-lg">
                <img
                  className="h-full w-full object-cover"
                  src={images[0] || '/images/placeholder-hotel.jpg'}
                  alt={`${data?.data?.name || 'Hotel'} - Main Image`}
                />
              </div>
            </div>
          ) : (
            <div className="h-32 w-full overflow-hidden rounded-lg">
              <img
                className="h-full w-full object-cover"
                src="/images/placeholder-hotel.jpg"
                alt={data?.data?.name || 'Hotel'}
              />
            </div>
          )}
        </div>
        <div className="sm:w-3/4">
          <div className="">
            <div className="text-base font-medium text-[#353535]">{data?.data?.name}</div>
            <div className="flex items-center justify-between">
              <ReactStars
                count={5}
                value={numericStarRating}
                size={16}
                color1="#b5b4b4"
                color2="#F3B81F"
                edit={false}
              />
              {reviewCount > 0 && (
                <div className="ml-2 flex gap-2 items-center">
                  <span className="bg-[#F3B81F] text-white text-xs font-medium px-1.5 py-0.5 rounded mr-1">{reviewScore.toFixed(1)}</span>
                  <span className="text-sm text-gray-600">({reviewCount} {reviewCount === 1 ? `${t('components.table.fields.reviews')}` : `${t('components.table.fields.reviews')}`})</span>
                </div>
              )}
            </div>
          </div>

          {hasLocationData && (
            <div className="mt-2">
              <div className="text-sm text-gray-600 mb-1">{t("components.table.fields.location")}:</div>
              <div className="text-sm">
                {addressStr && <span>{addressStr}</span>}
                {cityName && (
                  <span>{addressStr ? ', ' : ''}{cityName}</span>
                )}
                {countryName && (
                  <span>{(addressStr || cityName) ? ', ' : ''}{countryName}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hotel Images Section */}
      {images.length > 0 && (
        <div className="mt-4">
          <div className='text-sm font-semibold mb-2'>
            {t("components.table.fields.all_images_of_hotel")}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {displayedImages.map((image: string, index: number) => (
              <div key={`image-${index}`} className="h-32 overflow-hidden rounded-lg">
                <img
                  className="h-full w-full object-cover"
                  src={image}
                  alt={`${data?.data?.name || 'Hotel'} - Image ${index + 1}`}
                />
              </div>
            ))}
          </div>

          {images.length > 3 && (
            <Button
              onClick={toggleImages}
              type="button"
              className="mt-2 text-sm font-medium hover:underline w-full"
            >
              {showAllImages
                ? t("components.table.fields.show_less")
                : `${t("components.table.fields.show_more")} (${images.length - 3})`}
            </Button>
          )}
        </div>
      )}

      {/* Room Information Section */}
      <div className="mt-4">
        <div className="text-base font-semibold text-[#353535] mb-2">{t("components.table.fields.room_details")}</div>
        {data?.room?.roomName && (
          <div className="mt-3">
            <div className="text-sm text-gray-600 mb-1">{t("components.table.fields.roomName")}:</div>
            <div className="text-sm">{data?.room?.roomName}</div>
          </div>
        )}
        {/* Bed Types */}
        {data?.room && data?.room?.bedTypes.length > 0 && (
          <div className="mt-3">
            <div className="text-sm text-gray-600 mb-1">{t("components.table.fields.bed_types")}:</div>
            <div className="flex flex-wrap gap-2">
              {displayedBedTypes.map((bedType: { name: string; count: string }, index: number) => (
                <div key={`bed-${index}`} className="rounded-full bg-[#E6F2F3] px-3 py-1 text-sm text-[#5E9EA6]">
                  <span className="font-medium">{bedType.name}:</span> {bedType.count}
                </div>
              ))}
            </div>
            {bedTypes.length > 3 && (
              <Button
                onClick={toggleBedTypes}
                type="button"
                className="mt-2 text-sm font-medium hover:underline"
              >
                {showAllBedTypes
                  ? t("components.table.fields.show_less")
                  : `${t("components.table.fields.show_more")} (${bedTypes.length - 3})`}
              </Button>
            )}
          </div>
        )}

        {/* Facilities */}
        {data?.room && facilities.length > 0 && (
          <div className="mt-3">
            <div className="text-sm text-gray-600 mb-1">{t("components.table.fields.facilities")}:</div>
            <div className="flex flex-wrap gap-2">
              {displayedFacilities.map((facility: { name: string }, index: number) => (
                <div key={`facility-${index}`} className="rounded-full bg-[#F0E9FB] px-3 py-1 text-sm text-[#8E5EC9]">
                  <span className="font-medium">{facility.name}</span>
                </div>
              ))}
            </div>
            {facilities.length > 3 && (
              <Button
                onClick={toggleFacilities}
                type="button"
                className="mt-2 text-sm font-medium hover:underline"
              >
                {showAllFacilities
                  ? t("components.table.fields.show_less")
                  : `${t("components.table.fields.show_more")} (${facilities.length - 3})`}
              </Button>
            )}
          </div>
        )}

        {/* Room Photos */}
        {roomPhotos.length > 0 && (
          <div className="mt-3">
            <div className="text-sm text-gray-600 mb-1">{t("components.table.fields.all_images_of_room")}:</div>
            <div className="grid grid-cols-3 gap-2">
              {displayedRoomPhotos.map((photo: { urlOriginal: string }, index: number) => (
                <div key={`room-photo-${index}`} className="h-24 overflow-hidden rounded-lg">
                  <img
                    className="h-full w-full object-cover"
                    src={photo.urlOriginal}
                    alt={`${data?.data?.name || 'Room'} - Photo ${index + 1}`}
                  />
                </div>
              ))}
            </div>
            {roomPhotos.length > 3 && (
              <Button
                onClick={toggleRoomPhotos}
                type="button"
                className="mt-2 text-sm font-medium hover:underline"
              >
                {showAllRoomPhotos
                  ? t("components.table.fields.show_less")
                  : `${t("components.table.fields.show_more")} (${roomPhotos.length - 3})`}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
