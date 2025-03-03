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
        <div className="mx-6 mb-3 flex items-center justify-end gap-2 border-b border-b-gray-50 px-6 pb-3 pt-9">
          <span className="text-sm font-bold">
            Wallet
          </span>
          {' '}
          <div className="rounded-lg bg-gray-50 p-2 text-xl font-semibold">6000</div>
          {' '}
          <span className="text-sm font-semibold">
            KD
          </span>
        </div>
        <PaymentsTable locale={locale} />
      </div>
    </>
  );
}
