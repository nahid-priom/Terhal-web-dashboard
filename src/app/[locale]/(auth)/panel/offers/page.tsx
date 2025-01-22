'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import { Plus } from '@/components/icons';
import OffersTable from '@/components/offers/OffersTable';

interface OffersListPageProps {
  params: {
    locale: string;
  };
}

export default function OffersListPage({ params: { locale } }: OffersListPageProps) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.offer.title')}
        locale={locale}
        createLink="/panel/offers/new"
        buttonLabel={t('common.buttons.create')}
        buttonIcon={<Plus />}
        type="default"
      />

      <div className="w-full">
        <OffersTable locale={locale} />
      </div>
    </>
  );
}
