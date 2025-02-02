import React from 'react';
import ReactStars from 'react-stars';

import { dateFormatterWithMonthLocale } from '@/utils/locale-date';

export default function ReviewCard({
  data,
  locale,
}: {
  data: any;
  locale: any;
}) {
  const DEFAULT_IMAGE = '/images/no-image-placeholder.jpg';

  return (
    <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="size-[38px] rounded-full">
            <img className="size-full rounded-full" src={data?.user?.avatar || DEFAULT_IMAGE} alt="" />
          </div>
          <div>
            <div className="text-sm font-medium text-[#353535]">
              {data?.user?.firstName}
              {' '}
              {data?.user?.lastName}
            </div>
            <div className="flex items-start">
              <ReactStars
                count={5}
                value={data?.rating}
                size={16}
                color1="#b5b4b4"
                color2="#F3B81F"
                edit={false}
              />
            </div>
          </div>
        </div>
        <div className="text-sm font-normal text-[#5D5D5D]">
          {dateFormatterWithMonthLocale(
            (data.reviewDate
              ?? new Date().toString()) as unknown as Date,
            locale,
          )}
        </div>
      </div>
      <div className="text-sm font-normal text-[#3D3D3D]">
        {data.comment}
      </div>
    </div>
  );
}
