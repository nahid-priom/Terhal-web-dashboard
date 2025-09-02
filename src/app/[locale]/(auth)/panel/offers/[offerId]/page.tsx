import { getTranslations } from 'next-intl/server';
import React from 'react';

import { Header } from '@/components/common/header';
import OfferDetails from '@/components/offers/OfferDetails';

interface OfferDetailsPageProps {
  params: Promise<{
    offerId: string;
    locale: string;
  }>;
}

export default async function OfferDetailsPage(props: OfferDetailsPageProps) {
  const params = await props.params;

  const {
    offerId,
    locale
  } = params;

  const t = await getTranslations('translations');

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
