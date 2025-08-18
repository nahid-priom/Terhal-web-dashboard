'use client';

import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import ESIMTable from '@/components/eSIM/ESIMTable';

export default function ESIMListPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.eSIM.title')}
        locale={locale}
        type="default"
      />

      <div className="w-full">
        <ESIMTable locale={locale} />
      </div>
    </>
  );
}
