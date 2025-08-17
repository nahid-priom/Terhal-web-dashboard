import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import { Warning } from '@/components/icons';
import RequestDetails from '@/components/requests/RequestDetails';

interface RequestDetailsPageProps {
  params: Promise<{
    requestId: string;
    locale: string;
  }>;
}
export default function RequestDetailsPage(props: RequestDetailsPageProps) {
  const params = use(props.params);

  const {
    requestId,
    locale
  } = params;

  const t = useTranslations('translations');
  return (
    <>
      <Header
        title={t('pages.request.requesterDetail')}
        locale={locale}
        backLink={`/${locale}/panel/requests`}
        type="back"
      />

      <div className="flex items-center gap-3 bg-[#FFFAEB] px-6 py-3">
        <Warning />
        <div className="text-base font-medium text-[#DC6803]">
          {t('common.message.messageSent')}
        </div>
      </div>

      <div className="w-full bg-white px-6">
        <RequestDetails requestId={requestId} locale={locale} />
      </div>
    </>
  );
}
