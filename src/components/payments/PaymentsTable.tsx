'use client';
import React, { useEffect } from 'react';

import useColumnPayment from '@/components/hooks/payments/useColumnPayment';
import { usePayment } from '@/components/hooks/payments/usePayment';

import BaseTable from '../panel/BaseTable';

export default function PaymentsTable({ locale }: { locale: string }) {
  const { payments, getPayments, meta } = usePayment();
  const columns = useColumnPayment(locale);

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

  return (
    <div className="px-6 py-9">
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
