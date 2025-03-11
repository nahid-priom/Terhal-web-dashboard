import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import OfferDetails from '@/components/offers/OfferDetails';

interface OfferDetailsPageProps {
  params: {
    offerId: string;
    locale: string;
  };
}

export default function OfferDetailsPage({
  params: { offerId, locale },
}: OfferDetailsPageProps) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('components.table.fields.offer_detail')}
        locale={locale}
        backLink={`/${locale}/panel/offers`}
        type="back"
      />

      <div className="w-full bg-white px-6 py-[28px]">
        <OfferDetails offerId={offerId} locale={locale} />
      </div>
    </>
  );
}
