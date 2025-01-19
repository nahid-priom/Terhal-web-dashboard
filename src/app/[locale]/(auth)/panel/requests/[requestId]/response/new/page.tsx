'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import CreateResponse from '@/components/requests/CreateResponse';

interface NewResponsePageProps {
  params: {
    requestId: string;
    locale: string;
  };
}
export default function NewResponsePage({ params: { requestId, locale } }: NewResponsePageProps) {
  const t = useTranslations('translations');
  return (
    <>
      <Header
        title={t('common.buttons.responseToRequest')}
        locale={locale}
        backLink={`/${locale}/panel/requests`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
        <CreateResponse requestId={requestId} locale={locale} />
      </div>
    </>
  );
}
