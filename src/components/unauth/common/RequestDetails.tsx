'use client';

import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { useRequests } from '@/components/hooks/requests/useRequest';
import { ArrowRight, FromTo, Timer } from '@/components/icons';

export default function RequestDetails({
  requestId,
  locale,
}: {
  requestId: any;
  locale: any;
}) {
  console.log(locale);
  const t = useTranslations('Request');
  const { request, getRequestById } = useRequests();

  useEffect(() => {
    getRequestById(requestId);
  }, []);

  console.log(request);
  return (
    <div className="p-4">
      <div className="mb-8 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
        <div className="flex items-center  justify-between gap-3">
          <div>
            <div className="text-sm font-normal text-[#888888]">
              {' '}
              {t('from')}
            </div>
            <div className="text-base text-[#353535]">{locale === 'ar' ? request?.from.labelAr : request?.from.label}</div>
          </div>
          <div>
            <FromTo />
          </div>
          <div>
            <div className="text-sm font-normal text-[#888888]">
              {' '}
              {t('to')}
            </div>
            <div className="text-base text-[#353535]">{locale === 'ar' ? request?.to.labelAr : request?.to.label}</div>
          </div>
        </div>

        <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>
        <div className="flex flex-col">
          <div className="text-sm font-normal text-[#888888]">
            {' '}
            {t('booking_type')}
          </div>
          <div className="text-base text-[#353535]">{request?.offerType}</div>
        </div>
        <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>
        <div className="flex flex-col">
          <div className="text-sm font-normal text-[#888888]">
            {' '}
            {t('numberOfTravelers')}
          </div>
          <div className="text-base text-[#353535]">
            {request?.travelers.adult}
            {' '}
            adult,
            {' '}
            {request?.travelers.children}
            {' '}
            children ,
            {' '}
            {request?.travelers.infant}
            {' '}
            infant
          </div>
        </div>
        <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>
        <div className="flex flex-col">
          <div className="text-sm font-normal text-[#888888]">
            {' '}
            {t('note_from_you')}
          </div>
          <div className="text-base text-[#353535]">
            {request?.description}
          </div>
        </div>
      </div>

      <div className="mb-5 text-lg font-medium text-[#3D3D3D]">
        {t('list_of_responses')}
        {' '}
        (4)
      </div>

      <div className="mb-5 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-full bg-gray-800"></div>
            <div className="text-sm font-medium text-[#353535]">
              Silkway travel Agency
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border-2 border-[#FFFFFF] bg-[rgba(255,255,255,0.8)] px-4 py-2 text-sm font-medium text-[#353535] backdrop-blur-[20px]">
            <Timer />
            39:32
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4">
          <div className="mb-3 flex w-full">
            <div className="w-1/2 lg:w-2/3">
              <div className="text-sm font-normal text-[#888888]">{t('departure')}</div>
              <div className="text-sm font-medium text-[#353535]">Kuwait airways</div>
            </div>
            <div className="w-1/2 lg:w-1/3">
              <div className="text-sm font-normal text-[#888888]">{t('class')}</div>
              <div className="text-sm font-medium text-[#353535]">Business Class</div>
            </div>
          </div>

          <div className="mb-3 flex w-full">
            <div className="w-1/2 lg:w-2/3">
              <div className="text-sm font-normal text-[#888888]">{t('return')}</div>
              <div className="text-sm font-medium text-[#353535]">Turkish Airlines</div>
            </div>
            <div className="w-1/2 lg:w-1/3">
              <div className="text-sm font-normal text-[#888888]">{t('class')}</div>
              <div className="text-sm font-medium text-[#353535]">Economy Class</div>
            </div>
          </div>

          <div className="my-6 border-b-2 border-dashed border-[#D1D1D1] "></div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-normal text-[#888888]">{t('total_price')}</div>
              <div className="text-base font-medium text-[#5F9AA5]">KD278</div>
            </div>
            <div className="flex size-[44px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6]">
              <div className="rtl:rotate-180">
                <ArrowRight />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
