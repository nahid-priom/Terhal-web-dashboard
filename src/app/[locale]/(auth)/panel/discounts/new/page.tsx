import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import CreateDiscountForm from '@/components/discounts/CreateDiscountsFrom';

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
        title={t('pages.discounts.new_discount')}
        locale={locale}
        backLink={`/${locale}/panel/discounts`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
        <CreateDiscountForm props={locale} />
      </div>
    </>
  );
}
