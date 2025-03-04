'use client';
import React, { useEffect, useState } from 'react';

import useColumnPayment from '@/components/hooks/payments/useColumnPayment';
import { usePayment } from '@/components/hooks/payments/usePayment';
import AgencyFilters from '@/components/payments/agencyFilter';
import StatusFilters from '@/components/payments/statusFilter';

import BaseTable from '../panel/BaseTable';

export default function PaymentsTable({ locale }: { locale: string }) {
  const { payments, getPayments, meta } = usePayment();
  const columns = useColumnPayment(locale);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    getPayments({ page: meta.page, take: meta.take });
  }, []);

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
  }, []);

  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={payments}
        locale={locale}
        meta={meta}
        onNextPage={() => getPayments({ page: meta.page + 1, take: meta.take })}
        onPreviousPage={() => getPayments({ page: meta.page - 1, take: meta.take })}
        SearchAction={({ search }) => getPayments({ page: 1, take: meta.take, searchTerm: search })}
        FiltersComponent={(
          <div className="flex gap-3">
            <StatusFilters />
            {role === 'admin' && <AgencyFilters />}
          </div>
        )}
      />
    </div>
  );
}
