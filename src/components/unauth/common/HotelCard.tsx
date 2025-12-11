import { Button } from '@/components/common/button';
import { Dialog, DialogContent, DialogPortal } from '@/components/common/dialog';
import { IHotelRoom } from '@/components/hooks/hotels/useHotelRooms';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React, { useState } from 'react';
import ReactStars from 'react-stars';
import ImagePreview from './ImagePreview';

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

  // hotel-level images toggle
  const [showAllImages, setShowAllImages] = useState(false);

  const images = data?.data?.images || [];
  const displayedImages = showAllImages ? images : images.slice(0, 3);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);


  const handleCardClick = (img: any) => {
    setSelectedMedia(img);

  };

  const toggleImages = () => setShowAllImages(!showAllImages);

  const addressStr =
    typeof data?.data?.address === 'object'
      ? data?.data?.address?.city || ''
      : typeof data?.data?.address === 'string'
        ? data.data.address
        : '';

  const cityName =
    data?.data?.city?.name ||
    (typeof data?.data?.city === 'string' ? data.data.city : '');

  const countryName =
    data?.data?.country?.name ||
    (typeof data?.data?.country === 'string' ? data.data.country : '');

  const reviewCount = data?.data?.reviewCount || 0;
  const reviewScore = data?.data?.reviewScore || 0;

  const hasLocationData = addressStr || cityName || countryName;
  const t = useTranslations('translations');
  const closeModal = () => {
    setSelectedMedia(null);

  };

  return (
    <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
      {/* ================= HOTEL INFO ================= */}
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
                <span className="bg-[#F3B81F] text-white text-xs font-medium px-1.5 py-0.5 rounded mr-1">
                  {reviewScore.toFixed(1)}
                </span>
                <span className="text-sm text-gray-600">
                  ({reviewCount} {t('components.table.fields.reviews')})
                </span>
              </div>
            )}
          </div>

          {hasLocationData && (
            <div className="mt-2">
              <div className="text-sm text-gray-600 mb-1">
                {t('components.table.fields.location')}:
              </div>
              <div className="text-sm">
                {addressStr && <span>{addressStr}</span>}
                {cityName && <span>{addressStr ? ', ' : ''}{cityName}</span>}
                {countryName && <span>{(addressStr || cityName) ? ', ' : ''}{countryName}</span>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= HOTEL IMAGES ================= */}
      {images.length > 0 && (
        <div className="mt-4">
          <div className="text-sm font-semibold mb-2">
            {t('components.table.fields.all_images_of_hotel')}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {displayedImages.map((image: string, index: number) => (
              <div key={`image-${index}`} className="h-32 overflow-hidden rounded-lg" onClick={() => {
                handleCardClick(image)
              }}>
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
                ? t('components.table.fields.show_less')
                : `${t('components.table.fields.show_more')} (${images.length - 3})`}
            </Button>
          )}

        </div>
      )}

      {/* ================= ROOMS SECTION ================= */}
      {Array.isArray(data?.rooms) && data?.rooms?.length > 0 && (
        <div className="mt-6">
          <div className="text-base font-semibold text-[#353535] mb-2">
            {t('components.table.fields.room_details')}
          </div>

          {data?.rooms?.map((room: IHotelRoom, roomIndex: number) => {
            const [showFacilities, setShowFacilities] = useState(false);
            const [showBeds, setShowBeds] = useState(false);
            const [showRoomPhotos, setShowRoomPhotos] = useState(false);

            const facilities = room.facilities || [];
            const displayedFacilities = showFacilities ? facilities : facilities.slice(0, 3);

            const bedTypes = room.bedTypes || [];
            const displayedBeds = showBeds ? bedTypes : bedTypes.slice(0, 3);

            const photos = room.photos || [];
            const displayedRoomPhotos = showRoomPhotos ? photos : photos.slice(0, 3);

            return (
              <div
                key={`room-${roomIndex}`}
                className="border border-[#DDD] rounded-xl p-3 bg-white mt-3"
              >
                <div className="font-medium text-[#353535] text-sm mb-1">
                  {room.roomName || t('components.table.fields.room')}
                </div>
                {room.roomSize && <div className="font-medium text-[#353535] text-sm mb-1 bg-gray-200 rounded-md w-fit py-2 px-4">
                  {room.roomSize.includes('m2') ? room.roomSize : `${room.roomSize} m2`}
                </div>}

                {room.description && (
                  <div className="text-xs text-gray-600 mb-2">{room.description}</div>
                )}

                {/* Bed types */}
                {bedTypes.length > 0 && (
                  <div className="mt-2">
                    <div className="text-sm text-gray-600 mb-1">
                      {t('components.table.fields.bed_types')}:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {displayedBeds.map((b: any, i: number) => (
                        <div
                          key={`bed-${i}`}
                          className="rounded-full bg-[#E6F2F3] px-3 py-1 text-sm text-[#5E9EA6]"
                        >
                          {b.name} {b.count ? `(${b.count})` : ''}
                        </div>
                      ))}
                    </div>
                    {bedTypes.length > 3 && (
                      <Button
                        onClick={() => setShowBeds(!showBeds)}
                        type="button"
                        className="mt-2 text-sm font-medium hover:underline"
                      >
                        {showBeds
                          ? t('components.table.fields.show_less')
                          : `${t('components.table.fields.show_more')} (${bedTypes.length - 3})`}
                      </Button>
                    )}
                  </div>
                )}

                {/* Facilities */}
                {facilities.length > 0 && (
                  <div className="mt-3">
                    <div className="text-sm text-gray-600 mb-1">
                      {t('components.table.fields.facilities')}:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {displayedFacilities.map((f: any, i: number) => (
                        <div
                          key={`facility-${i}`}
                          className="rounded-full bg-[#F0E9FB] px-3 py-1 text-sm text-[#8E5EC9]"
                        >
                          {f.name}
                        </div>
                      ))}
                    </div>
                    {facilities.length > 3 && (
                      <Button
                        onClick={() => setShowFacilities(!showFacilities)}
                        type="button"
                        className="mt-2 text-sm font-medium bg-[#96d9e1] hover:underline hover:bg-[#a0dce4]/70"
                      >
                        {showFacilities
                          ? t('components.table.fields.show_less')
                          : `${t('components.table.fields.show_more')} (${facilities.length - 3})`}
                      </Button>
                    )}
                  </div>
                )}

                {/* Room photos */}
                {photos.length > 0 && (
                  <div className="mt-3">
                    <div className="text-sm text-gray-600 mb-1">
                      {t('components.table.fields.all_images_of_room')}:
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {displayedRoomPhotos.map((p: any, i: number) => (
                        <div key={`photo-${i}`} className="h-24 overflow-hidden rounded-lg"
                          onClick={() => handleCardClick(p.urlOriginal || p.url || '/images/image-not-available.png')}
                        >
                          <img
                            className="h-full w-full object-cover"
                            src={p.urlOriginal || p.url || '/images/image-not-available.png'}
                            alt={`Room ${room.roomName || ''} - ${i + 1}`}
                          />
                        </div>
                      ))}
                    </div>
                    {photos.length > 3 && (
                      <Button
                        onClick={() => setShowRoomPhotos(!showRoomPhotos)}
                        type="button"
                        className="mt-2 text-sm font-medium hover:underline bg-[#96d9e1] hover:bg-[#a0dce4]/70"
                      >
                        {showRoomPhotos
                          ? t('components.table.fields.show_less')
                          : `${t('components.table.fields.show_more')} (${photos.length - 3})`}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <ImagePreview selectedMedia={selectedMedia} closeModal={closeModal} />
        </div>
      )}
    </div>
  );
}
