import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';

export default function NewSubscriptionPage(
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
