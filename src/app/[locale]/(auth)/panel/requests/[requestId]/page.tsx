import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Back, Warning } from '@/components/icons';
import RequestDetails from '@/components/requests/RequestDetails';
import RequestProfile from '@/components/requests/RequestProfile';

export default function RequestDetailsPage({
  params: { requestId, locale },
}: {
  params: { requestId: string; locale: string };
}) {
  const t = useTranslations('Request');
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

        <div>
          <RequestProfile requestId={requestId} locale={locale} />
        </div>
      </div>

      <div className="w-full bg-white px-6">
        <RequestDetails requestId={requestId} locale={locale} />
      </div>
    </div>
  );
}
