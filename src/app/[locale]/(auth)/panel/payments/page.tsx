'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import PaymentsTable from '@/components/payments/PaymentsTable';

export default function PaymentsListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title="Payments All"
        locale={locale}
        buttonLabel={t('components.table.fields.invite')}
      />

      <div className="w-full">
        <PaymentsTable locale={locale} />
      </div>
    </>
  );
}
