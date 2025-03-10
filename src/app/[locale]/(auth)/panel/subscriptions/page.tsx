'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import SubscriptionsTable from '@/components/subscriptions/SubscriptionsTable';

export default function SubscriptionsListPage({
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
        <SubscriptionsTable locale={locale} />
      </div>
    </>
  );
}
