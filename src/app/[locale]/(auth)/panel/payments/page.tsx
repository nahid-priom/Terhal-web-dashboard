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
        title="Payments"
        locale={locale}
        buttonLabel={t('components.table.fields.invite')}
        extraContent={(
          <div className="flex items-center justify-end gap-2">
            <span className="text-sm font-bold">Wallet</span>
            <div className="rounded-lg bg-gray-200 p-2 text-xl font-semibold">6000</div>
            <span className="text-sm font-semibold">KD</span>
          </div>
        )}
      />

      <div className="w-full">
        <PaymentsTable locale={locale} />
      </div>
    </>
  );
}
