import React from 'react';
import ReactStars from 'react-stars';

export default function HotelCard({
  data,
}: {
  data?: any;
}) {
  console.log(data);
  return (
    <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-[33px] rounded-full">
            <img
              className="size-full rounded-full"
              src={data?.data?.images[0]}
              alt=""
            />
          </div>
          <div>
            <div className="text-sm text-[#353535]">{data?.data?.name}</div>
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
        </div>
      </div>
    </div>
  );
}
