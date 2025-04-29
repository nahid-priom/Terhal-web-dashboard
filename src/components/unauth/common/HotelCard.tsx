import React from 'react';
import ReactStars from 'react-stars';

export default function HotelCard({
  data,
}: {
  data?: any;
}) {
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
                value={data?.data?.starRating}
                size={16}
                color1="#b5b4b4"
                color2="#F3B81F"
                edit={false}
              />
            </div>
          </div>

          {data?.data?.roomDetails && (
            <div className="mt-3">
              <div className="text-sm text-gray-600 mb-1">Room Details:</div>
              <div className="flex flex-wrap gap-2">
                {data?.data?.roomDetails?.facilities?.map((facility: { name: string }, index: number) => (
                  <div key={`facility-${index}`} className="rounded-full bg-[#F0E9FB] px-3 py-1 text-sm text-[#8E5EC9]">
                    <span className="font-medium">{facility.name}</span>
                  </div>
                ))}
              </div>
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
