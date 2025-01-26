import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import EditOfferForm from '@/components/offers/EditOfferForm';

interface EditOfferPageProps {
  params: {
    locale: string;
    offerId: string;
  };
}
export default function EditOfferPage({ params: { locale, offerId } }: EditOfferPageProps) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.offer.edit_offer')}
        locale={locale}
        backLink={`/${locale}/panel/offers/${offerId}`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]"><EditOfferForm offerId={offerId} locale={locale} /></div>
    </>
  );
}
