import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import DiscountDetails from '@/components/discounts/DiscountDetails';

interface DiscountDetailsPageProps {
  params: Promise<{
    discountId: string;
    locale: string;
  }>;
}

export default function DiscountDetailsPage(props: DiscountDetailsPageProps) {
  const params = use(props.params);

  const {
    discountId,
    locale
  } = params;

  const t = useTranslations('translations');

  console.log(discountId);
  return (
    <>
      <Header
        title={t('components.table.fields.discount_detail')}
        locale={locale}
        backLink={`/${locale}/panel/discounts`}
        type="back"
      />

      <div className="w-full bg-white px-6 py-[28px]">
        <DiscountDetails discountId={discountId} locale={locale} />
      </div>
    </>
  );
}
