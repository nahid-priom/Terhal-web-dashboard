'use client';

import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import SubscriptionDetails from '@/components/subscriptions/SubscriptionDetails';
import EditProfileForm from '@/components/profile/EditProfileForm';

export default function ProfilePage(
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
        title={t('pages.agency.agency_profile')}
        locale={locale}
        type="default"
      />

      <div className="w-full px-6 py-9 space-y-6">
        <EditProfileForm locale={locale} />
        <SubscriptionDetails locale={locale} />
      </div>
    </>
  );
}
