'use client';

import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import DiscountsTable from '@/components/discounts/DiscountsTable';
import { Plus } from '@/components/icons';

export default function DiscountsListPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations('translations');

  return (
    <>

      <Header
        title={t('pages.discounts.title')}
        locale={locale}
        createLink={"/panel/discounts/new"}
        buttonLabel={t('common.buttons.create')}
        buttonIcon={<Plus />}
        type="default"
      />

      <div className="w-full">
        <DiscountsTable locale={locale} />
      </div>
    </>
  );
}
