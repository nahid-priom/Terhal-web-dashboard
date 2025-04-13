'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import ESIMTable from '@/components/eSIM/ESIMTable';

export default function ESIMListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.subscription.title')}
        locale={locale}
        type="default"
      />

      <div className="w-full">
        <ESIMTable locale={locale} />
      </div>
    </>
  );
}
