import { Button } from '@/components/common/button';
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

  const facilities = data?.data?.roomDetails?.facilities || [];
  const displayedFacilities = showAllFacilities ? facilities : facilities.slice(0, 3);

  const toggleFacilities = () => {
    setShowAllFacilities(!showAllFacilities);
  };

  // Extract address, city and country values safely
  const addressStr = typeof data?.data?.address === 'object'
    ? (data?.data?.address?.city || '')
    : (typeof data?.data?.address === 'string' ? data.data.address : '');

  const cityName = data?.data?.city?.name ||
    (typeof data?.data?.city === 'string' ? data.data.city : '');

  const countryName = data?.data?.country?.name ||
    (typeof data?.data?.country === 'string' ? data.data.country : '');

  // Check if we have location data to display
  const hasLocationData = addressStr || cityName || countryName;

  return (
    <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
      <div className="flex flex-col sm:flex-row">
        <div className="sm:w-1/4 mb-4 sm:mb-0">
          <div className="h-32 w-full overflow-hidden rounded-lg">
            <img
              className="h-full w-full object-cover"
              src={data?.data?.images?.[0] || '/images/placeholder-hotel.jpg'}
              alt={data?.data?.name || 'Hotel'}
            />
          </div>
        </div>
        <div className="sm:w-3/4 sm:pl-4">
          <div className="">
            <div className="text-base font-medium text-[#353535]">{data?.data?.name}</div>
            <div className="flex items-start">
              <ReactStars
                count={5}
                value={numericStarRating}
                size={16}
                color1="#b5b4b4"
                color2="#F3B81F"
                edit={false}
              />
            </div>
          </div>

          {hasLocationData && (
            <div className="mt-2">
              <div className="text-sm text-gray-600 mb-1">Location:</div>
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

          {data?.data?.roomDetails && facilities.length > 0 && (
            <div className="mt-3">
              <div className="text-sm text-gray-600 mb-1">Room Details:</div>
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
                  className="mt-2 text-sm  font-medium hover:underline"
                >
                  {showAllFacilities ? 'See less' : `See more (${facilities.length - 3})`}
                </Button>
              )}
            </div>
          )}

          {data?.data?.roomDetails && (
            <div className="mt-3">
              <div className="text-sm text-gray-600 mb-1">Bed Types:</div>
              <div className="flex flex-wrap gap-2">
                {data?.data?.roomDetails?.bedTypes?.map((bedType: { name: string; count: string }, index: number) => (
                  <div key={`bed-${index}`} className="rounded-full bg-[#E6F2F3] px-3 py-1 text-sm text-[#5E9EA6]">
                    <span className="font-medium">{bedType.name}:</span> {bedType.count}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
