import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Back, Warning } from '@/components/icons';
import RequestDetails from '@/components/requests/RequestDetails';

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

      <div className="w-full bg-white px-6">
        <RequestDetails requestId={requestId} locale={locale} />
      </div>
    </div>
  );
}
