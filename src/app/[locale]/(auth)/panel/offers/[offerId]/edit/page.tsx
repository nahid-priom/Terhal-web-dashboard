'use client';

import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { Header } from '@/components/common/header';
import { useOffers } from '@/components/hooks/offers/useOffers';
import EditOfferForm from '@/components/offers/EditOfferForm';

interface EditOfferPageProps {
  params: {
    locale: string;
    offerId: string;
  };
}
export default function EditOfferPage({ params: { locale, offerId } }: EditOfferPageProps) {
  const { getOfferById, offer } = useOffers();
  const t = useTranslations('translations');

  useEffect(() => {
    getOfferById(offerId);
  }, []);

  return (
    <>
      <Header
        title={t('pages.offer.edit_offer')}
        locale={locale}
        backLink={`/${locale}/panel/offers/${offerId}`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">{offer && <EditOfferForm offer={offer} locale={locale} getOfferById={getOfferById} />}</div>
    </>
  );
}
