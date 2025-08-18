import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import CreateOfferForm from '@/components/offers/CreateOffersFrom';

export default function NewOfferPage(
  props0: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = use(props0.params);

  const {
    locale
  } = params;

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
