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

      <div className="my-3 px-6">
        <div className="rounded-xl bg-[#F9FAFB] p-5">
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="flex size-20 items-center justify-center rounded-full bg-white">
              <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clip-path="url(#clip0_717_32585)">
                  <path
                    d="M28.4696 11.4888L24.5409 15.1802L28.5223 26.1357C28.5905 26.325 28.6032 26.5298 28.5588 26.726C28.5144 26.9222 28.4149 27.1017 28.2718 27.2432L25.1078 30.4072C24.997 30.5152 24.8644 30.5981 24.7188 30.6504C24.5733 30.7027 24.4182 30.7232 24.264 30.7104C24.1108 30.6933 23.9631 30.6432 23.8312 30.5635C23.6992 30.4839 23.586 30.3766 23.4994 30.249L17.8832 22.0356L15.4047 24.3164V27.019C15.4013 27.3012 15.2878 27.5709 15.0882 27.7705L12.4515 30.4072C12.3545 30.5038 12.2393 30.5803 12.1126 30.6324C11.9859 30.6844 11.8502 30.7109 11.7133 30.7104L11.4759 30.6841C11.3006 30.6444 11.1384 30.5606 11.0045 30.4407C10.8707 30.3207 10.7698 30.1685 10.7113 29.9985L9.01061 24.9756L3.98766 23.2749C3.81771 23.2164 3.66552 23.1155 3.54554 22.9816C3.42556 22.8478 3.34176 22.6856 3.30212 22.5103C3.26386 22.3354 3.2691 22.1538 3.31737 21.9814C3.36564 21.809 3.45546 21.6511 3.57897 21.5215L6.21569 18.8848C6.41661 18.6889 6.68656 18.58 6.96716 18.5815H9.69616L12.1615 16.103L3.73718 10.5C3.61156 10.4084 3.50588 10.2922 3.42656 10.1585C3.34724 10.0248 3.29593 9.87632 3.27575 9.72216C3.26104 9.56588 3.28055 9.40826 3.33292 9.26028C3.38528 9.11229 3.46924 8.97748 3.57897 8.86523L6.74303 5.70117C6.88505 5.55899 7.06517 5.46093 7.26167 5.41883C7.45817 5.37672 7.66265 5.39236 7.85046 5.46386L18.806 9.44531L22.3129 5.72753C22.3496 5.67313 22.394 5.62429 22.4447 5.58251C23.218 4.82976 24.2503 4.40196 25.3294 4.38712C26.4085 4.37228 27.4522 4.77153 28.2459 5.50273C29.0396 6.23394 29.5229 7.24151 29.5964 8.31818C29.6699 9.39484 29.328 10.4587 28.641 11.291C28.5945 11.3654 28.5367 11.4322 28.4696 11.4888Z"
                    fill="#BED8DA"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_717_32585">
                    <rect width="33.75" height="33.75" fill="white" transform="translate(0.125 0.125)" />
                  </clipPath>
                </defs>
              </svg>
            </div>
            <div className="m-auto w-1/4 text-center text-base font-normal text-[#667085]">
              {t('unansweredRequest')}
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
                {t('respondToIt')}
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="w-full bg-white px-6">
        <RequestDetails requestId={requestId} locale={locale} />
      </div>
    </div>
  );
}
