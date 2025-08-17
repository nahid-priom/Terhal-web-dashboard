'use client';

import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import SubscriptionsTable from '@/components/subscriptions/SubscriptionsTable';

export default function SubscriptionsListPage(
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
        title={t('pages.subscription.title')}
        locale={locale}
        type="default"
      />

      <div className="w-full">
        <SubscriptionsTable locale={locale} />
      </div>
    </>
  );
}
