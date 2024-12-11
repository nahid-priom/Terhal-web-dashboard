import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Back, Departure, Warning } from '@/components/icons';
import RequestDetails from '@/components/requests/RequestDetails';

export default function RequestDetailsPage({
  params: { requestId, locale },
}: {
  params: { requestId: string; locale: string };
}) {
  const t = useTranslations('Request');
  const o = useTranslations('Offer');

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/requests`} className="">
            <div className={locale === 'ar' ? 'rotate-180' : ''}>
              <Back />
            </div>
          </Link>
        </div>
        <div className="">
          <p className="text-xl font-medium">
            {t('requesterDetail')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 bg-[#FFFAEB] px-6 py-3">
        <Warning />
        <div className="text-base font-medium text-[#DC6803]">
          {t('messageSent')}
        </div>
      </div>

      <div className="mb-9 mt-6 px-6">
        <div className="mb-3 flex items-center justify-between rounded-lg bg-[#F9FAFB] p-4">
          <div className="text-lg font-semibold text-[#101828]">
            {t('customerRequest')}
          </div>

          <Link href={`/${locale}/panel/requests/${requestId}/response/new`}>
            <div
              className="rounded-xl bg-[#497D83] px-4 py-2.5 text-base font-medium text-white"
              style={{
                boxShadow: `
      0px 1px 2px 0px rgba(16, 24, 40, 0.05),
      0px -2px 0px 0px rgba(16, 24, 40, 0.05) inset,
      0px 0px 0px 1px rgba(16, 24, 40, 0.05) inset
    `,
                border: '2px solid',
                borderImageSource: 'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 100%)',
              }}
            >
              {t('response')}
            </div>
          </Link>
        </div>

        <div className="mb-8 flex flex-col justify-between rounded-xl bg-[#F9FAFB] p-3 lg:flex-row lg:px-5 lg:py-3">
          <div
            className="flex w-full flex-row-reverse items-center gap-2 rounded-xl border border-[#F2F4F7] bg-white px-2 py-3 lg:w-1/5  lg:flex-col lg:justify-center"
          >
            <div className="size-14	rounded-full bg-gray-700"></div>
            <div>
              <div className="text-lg font-medium text-[#344054] lg:mb-3 lg:mt-2">
                User name
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] px-2.5 py-1 ">
                <div className="size-1.5 rounded-full bg-[#5E9EA6]"></div>
                <div className=" text-sm font-medium text-[#344054]">
                  Responsed
                </div>
              </div>
            </div>
          </div>
          <div className="mx-5 hidden h-[174px] w-0.5 bg-[#E4E7EC] lg:block"></div>
          <div className="flex w-full flex-col  gap-3.5">
            <div className="flex items-center gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
              <div>
                <div className="text-base font-medium text-[#1A1A1E]">KW</div>
                <div className="text-base font-normal text-[#51525C]">Kuwait</div>
              </div>
              <div className="rtl:rotate-180">
                <Departure />
              </div>
              <div>
                <div className="text-base font-medium text-[#1A1A1E]">ITLY</div>
                <div className="text-base font-normal text-[#51525C]">Italy</div>
              </div>
            </div>
            <div className="grid grid-cols-4 lg:gap-4">
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
                <div className="mb-1 text-base font-normal text-[#667085]">{o('start_date')}</div>
                <div className="text-lg font-medium text-[#3F3F46]">aug 20,2024</div>
              </div>
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
                <div className="mb-1 text-base font-normal text-[#667085]">{o('end_date')}</div>
                <div className="text-lg font-medium text-[#3F3F46]">aug 20,2024</div>
              </div>
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
                <div className="mb-1 text-base font-normal text-[#667085]">{o('numberOfTravelers')}</div>
                <div className="text-lg font-medium text-[#3F3F46]">2 adul, 1 children</div>
              </div>
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 	">
                <div className="mb-1 text-base font-normal text-[#667085]">{o('package_type')}</div>
                <div className="text-lg font-medium text-[#3F3F46]">Full package</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full bg-white px-6">
        <RequestDetails requestId={requestId} locale={locale} />
      </div>
    </div>
  );
}
