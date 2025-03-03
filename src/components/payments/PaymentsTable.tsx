'use client';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { StatusFilter } from '@/components/common/statusFilter';
import useColumnPayment from '@/components/hooks/payments/useColumnPayment';
import { usePayment } from '@/components/hooks/payments/usePayment';

import BaseTable from '../panel/BaseTable';

export default function PaymentsTable({ locale }: { locale: string }) {
  const { payments, getPayments, meta } = usePayment();
  const columns = useColumnPayment(locale);
  const t = useTranslations('translations');
  const [status, setStatus] = useState('');

  useEffect(() => {
    getPayments({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      getPayments({ page: meta.page + 1, take: meta.take });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      getPayments({ page: meta.page - 1, take: meta.take });
    }
  };

  const statusOptions = [
    { label: 'All', value: '' },
    { label: 'Pay', value: 'pay' },
    { label: 'Refund', value: 'refund' },
  ];

  return (
    <div className="px-6 pb-9">
      <div className="flex items-center justify-between">
        <StatusFilter
          title={t('components.table.fields.filter_by_status')}
          status={status}
          setStatus={setStatus}
          options={statusOptions}
        />

        <div>

        </div>
      </div>

      <BaseTable
        columns={columns}
        dateFilter={false}
        data={payments}
        locale={locale}
        meta={meta}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => getPayments({ page: 1, take: meta.take, searchTerm: search })}
      />
    </div>
  );
}
