'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import PaymentsTable from '@/components/payments/PaymentsTable';
import useAuthStore from '@/store/authStore';

export default function InvoicesListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');
  const { agencyBalance } = useAuthStore();

  return (
    <>
      <Header
        title={t('pages.invoice.title')}
        locale={locale}
        buttonLabel={t('components.table.fields.invite')}
        extraContent={(
          <div className="flex items-center justify-end gap-2">
            <span className="text-sm font-bold">{t('pages.invoice.wallet')}</span>
            <div className="rounded-lg bg-gray-200 p-2 text-xl font-semibold">{agencyBalance}</div>
            <span className="text-sm font-semibold">{t('pages.invoice.kw')}</span>
          </div>
        )}
      />

      <div className="w-full">
        <PaymentsTable locale={locale} />
      </div>
    </>
  );
}
