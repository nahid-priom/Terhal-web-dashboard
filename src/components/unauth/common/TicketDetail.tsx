'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Airplane, ArrowRight, MessageText, Timer } from '@/components/icons';

export default function TicketDetail({
  request,
  locale,
}: {
  request: any;
  locale: any;
}) {
  const t = useTranslations('translations');
  console.log(request);
  console.log(locale);
  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <div
          className="flex size-[44px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6]"
        >
          <div className="ltr:rotate-180">
            <ArrowRight />
          </div>
        </div>
        <div className="text-lg font-medium text-[#353535]">
          {t('components.table.fields.ticket_details')}
        </div>
        <div
          className="flex items-center gap-2 rounded-full border-2 border-[#FFFFFF] bg-[rgba(255,255,255,0.8)] px-4 py-2 text-sm font-medium text-[#353535] backdrop-blur-[20px]"
        >
          <Timer />
          39:32
        </div>
      </div>

      <div className="mb-3 mt-4 flex  items-center justify-between rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
        <div className="flex gap-3">
          <div className="size-12 rounded-full bg-blue-300"></div>
          <div>
            <div className="text-base font-medium text-[#353535]">Silkway travel agency</div>
            <div className="text-sm font-normal text-[#5D5D5D]">Kuwait</div>
          </div>
        </div>
        <div className="flex size-12 items-center justify-center rounded-full border border-[#BFDDE2] bg-[#F2F9F9]">
          <MessageText />
        </div>
      </div>

      <div className="my-5 text-lg font-medium text-[#3D3D3D]">
        {t('components.table.fields.departure_details')}
      </div>

      <div className="rounded-xl border  border-[#E7E7E7] bg-white p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
        <div className="rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] p-3">
          <div className="flex gap-2">
            <div className="size-11 rounded-full bg-gray-500"></div>
            <div>
              <div className="text-base font-medium text-[#353535]">Kuwait airways</div>
              <div className="text-sm font-normal text-[#5D5D5D]">2 layover</div>
            </div>
          </div>

          <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

          <div className="flex">
            <div className="w-1/4">
              <div className="text-sm font-normal text-[#888888]">From</div>
              <div className="text-base font-medium text-[#353535]">Kuwait</div>
            </div>
            <div className="relative w-2/4">
              <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                        after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
              >
                {locale === 'ar' ? <div className="rtl:rotate-180">
                  <Airplane />
                </div> : <Airplane />}
              </div>
              <div className="text-center text-sm font-normal text-[#888888]">
                6h 30m
              </div>
            </div>
            <div className="flex w-1/4 flex-col  items-end">
              <div className=" text-sm font-normal text-[#888888]">To</div>
              <div className="text-base font-medium text-[#353535]">Istanbul</div>
            </div>
          </div>

          <div className="flex items-center rounded-xl bg-white px-4 py-3">
            <div className="w-2/3">
              <div className="text-xs font-normal text-[#888888]">Flight type</div>
              <div className="text-sm font-medium text-[#353535]">Premium Economy Class</div>
            </div>
            <div className="mx-3 h-[25px] w-px bg-[#E7E7E7]"></div>
            <div className="flex w-1/3 flex-col items-center">
              <div className="text-xs font-normal text-[#888888]">Baggage</div>
              <div className="text-sm font-medium text-[#353535]">30 kq</div>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="flex gap-4">
            <div className="flex flex-col items-center gap-2">
              <div className="size-3 min-h-3 rounded-full border border-[#BFDDE2] bg-[#5F9AA5]"></div>
              <div className="h-full w-px border  border-dashed border-[#5F9AA5]"></div>
              <div className="size-3 min-h-3 rounded-full border border-[#BFDDE2] bg-[#5F9AA5]"></div>
            </div>
            <div className="flex flex-col gap-5">
              <div>
                <div className="text-sm text-[#888888]">Oct 20, 2024</div>
                <div className="text-lg font-medium text-[#353535]">7:00 PM</div>
                <div className="text-sm text-[#888888] ">Dubai International Airport (DXB)</div>
              </div>
              <div>
                <div className="text-sm text-[#888888]">Oct 20, 2024</div>
                <div className="text-lg font-medium text-[#353535]">7:00 PM</div>
                <div className="text-sm text-[#888888] ">Dubai International Airport (DXB)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
