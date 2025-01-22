'use client';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import CreateOfferForm from '@/components/offers/CreateOffersFrom';

export default function NewOfferPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');
  return (
    <>
      <Header
        title={t('pages.offer.create_offer')}
        locale={locale}
        backLink={`/${locale}/panel/offers`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
        <CreateOfferForm props={locale} />
      </div>
    </>
  );
}
