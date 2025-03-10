import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';

export default function NewSubscriptionPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');
  return (
    <>
      <Header
        title={t('pages.subscription.create_subscription')}
        locale={locale}
        backLink={`/${locale}/panel/subscriptions`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
      </div>
    </>
  );
}
