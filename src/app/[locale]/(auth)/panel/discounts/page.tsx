'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import DiscountsTable from '@/components/discounts/DiscountsTable';
import { Plus } from '@/components/icons';

export default function DiscountsListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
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
