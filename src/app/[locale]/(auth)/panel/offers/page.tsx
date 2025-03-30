'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import { Plus } from '@/components/icons';
import OffersTable from '@/components/offers/OffersTable';
import { useCurrentUserAgencyPermissions } from '@/components/hooks/agencies/useCurrentUserAgencyPermissions';

interface OffersListPageProps {
  params: {
    locale: string;
  };
}

export default function OffersListPage({ params: { locale } }: OffersListPageProps) {
  const t = useTranslations('translations');
  const { data: permissions } = useCurrentUserAgencyPermissions();
  

  return (
    <>
      <Header
        title={t('pages.offer.title')}
        locale={locale}
        createLink={permissions?.canCreateOffers ? "/panel/offers/new" : undefined}
        buttonLabel={permissions?.canCreateOffers ? t('common.buttons.create') : undefined}
        buttonIcon={permissions?.canCreateOffers ? <Plus /> : undefined}
        type="default"
      />

      <div className="w-full">
        <OffersTable locale={locale} />
      </div>
    </>
  );
}
