import React from 'react';

import { Airplane } from '@/components/icons';

export default function AirlineCard({
  data,
}: {
  data?: any;
}) {
  const totalDuration = data.segments.reduce((total: any, segment: any) => total + segment.durationMinutes, 0);
  const hours = Math.floor(totalDuration / 60);
  const minutes = totalDuration % 60;

  const formattedDuration = minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;

  return (
    <div className="mb-2 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-[33px] rounded-full">
            <img
              className="size-full rounded-full"
              src=""
              alt=""
            />
          </div>
          <div>
            <div className="text-sm font-medium text-[#353535]">{data.segments[0].airline.name}</div>
            <div className="text-xs font-normal text-[#5D5D5D]">
              {data.segments.length}
              {' '}
              layovers
            </div>
          </div>
        </div>
        <div className="rounded-full border-2 border-white px-4 py-2 text-xs font-medium text-[#353535] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]">
          {data.class}
        </div>
      </div>

      <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

      <div className="flex w-full items-center">
        <div className="w-1/3">
          <div className="text-xs font-normal text-[#888888]">From</div>
          <div className="text-base font-medium text-[#353535]">{data.segments[0].from.airport.name}</div>
        </div>

        <div className="relative w-2/3">
          <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[100px] before:border before:border-dashed before:border-[#5F9AA5] before:content-['']
                        after:absolute after:left-[30px] after:top-[11px] after:h-px after:w-[100px] after:border after:border-dashed after:border-[#5F9AA5] after:content-['']"
          >
            {data.flightType === 'departure' && (
              <Airplane />
            )}

            {data.flightType === 'inbound' && (
              <div className="rotate-180">
                <Airplane />
              </div>
            )}
          </div>
          <div className="text-center text-sm font-normal text-[#888888]">
            {formattedDuration}
          </div>
        </div>

        <div className="w-1/3">
          <div className="text-xs font-normal text-[#888888]">To</div>
          <div className="text-base font-medium text-[#353535]">{data.segments[data.segments.length - 1].to.airport.name}</div>
        </div>
      </div>
    </div>
  );
}
