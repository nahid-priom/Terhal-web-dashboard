'use client';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { useRequests } from '@/components/hooks/requests/useRequest';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

import {
  Departure,
} from '../icons';

export default function RequestProfile({
  requestId,
  locale,
}: {
  requestId: string;
  locale: string;
}) {
  const t = useTranslations('translations');
  const { request, getRequestById } = useRequests();

  useEffect(() => {
    getRequestById(requestId);
  }, []);

  return (
    <div className="mb-8 flex flex-col justify-between rounded-xl bg-[#F9FAFB] p-3 lg:flex-row lg:px-5 lg:py-3">
      <div
        className="flex w-full flex-row-reverse items-center gap-2 rounded-xl border border-[#F2F4F7] bg-white px-2 py-3 lg:w-1/5  lg:flex-col lg:justify-center"
      >
        <Image
          src={request?.user?.avatar || '/images/no-image-placeholder.jpg'}
          alt="upload"
          height={100}
          width={100}
          className="size-14 rounded-full border border-[#E7E7E7] object-cover"
        />
        <div>
          <div className="text-center text-lg font-medium text-[#344054] lg:mb-3 lg:mt-2">
            {request?.user.firstName}
            {' '}
            {request?.user.lastName}
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] px-2.5 py-1 ">
            <div className="size-1.5 rounded-full bg-[#5E9EA6]"></div>
            <div className=" text-sm font-medium text-[#344054]">
              {request?.status}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-5 hidden h-[174px] w-0.5 bg-[#E4E7EC] lg:block"></div>
      <div className="flex w-full flex-col  gap-3.5">
        <div className="flex items-center gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
          <div>
            <div className="text-base font-medium text-[#1A1A1E]">{request?.from.code}</div>
            <div className="text-base font-normal text-[#51525C]">{locale === 'ar' ? request?.from.labelAr : request?.from.label}</div>
          </div>
          <div className="rtl:rotate-180">
            <Departure />
          </div>
          <div>
            <div className="text-base font-medium text-[#1A1A1E]">{request?.to.code}</div>
            <div className="text-base font-normal text-[#51525C]">{locale === 'ar' ? request?.to.labelAr : request?.to.label}</div>
          </div>
        </div>
        <div className="grid grid-cols-4 lg:gap-4">
          <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
            <div className="mb-1 text-base font-normal text-[#667085]">{t('components.table.fields.start_date')}</div>
            <div className="text-lg font-medium text-[#3F3F46]">
              {request?.startDate
                ? (
                    dateWithMonthFormatterLocale(
                      new Date(request.startDate ?? new Date().toString()),
                      locale,
                    )
                  )
                : (
                    'Not Yet'
                  )}
            </div>
          </div>
          <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
            <div className="mb-1 text-base font-normal text-[#667085]">{t('components.table.fields.end_date')}</div>
            <div className="text-lg font-medium text-[#3F3F46]">
              {request?.endDate
                ? (
                    dateWithMonthFormatterLocale(
                      new Date(request.endDate ?? new Date().toString()),
                      locale,
                    )
                  )
                : (
                    'Not Yet'
                  )}
            </div>
          </div>
          <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
            <div className="mb-1 text-base font-normal text-[#667085]">{t('components.table.fields.numberOfTravelers')}</div>
            <div className="text-lg font-medium text-[#3F3F46]">
              {(request?.travelers?.adult ?? 0) > 0 && (
                <span>
                  {request?.travelers.adult}
                  {' '}
                  {t('components.table.fields.adult_type')}
                  {' '}
                  ,
                </span>
              )}

              {(request?.travelers?.children ?? 0) > 0 && (
                <span>
                  {request?.travelers.children}
                  {' '}
                  {t('components.table.fields.children_type')}
                  {' '}
                  ,
                </span>
              )}
              {(request?.travelers?.infant ?? 0) > 0 && (
                <span>
                  {request?.travelers.infant}
                  {' '}
                  {t('components.table.fields.infant_type')}
                </span>
              )}
            </div>
          </div>
          <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
            <div className="mb-1 text-base font-normal text-[#667085]">{t('components.table.fields.package_type')}</div>
            <div className="text-lg font-medium text-[#3F3F46]">
              {request?.offerType === 'hotelOnly' && (
                <div>
                  {t('components.table.fields.only_hotel')}
                </div>
              )}
              {request?.offerType === 'flightOnly' && (
                <div>
                  {t('components.table.fields.only_flight')}
                </div>
              )}
              {request?.offerType === 'fullPackage' && (
                <div>
                  {t('components.table.fields.full_package')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
