'use client';
import React, { useEffect, useState } from 'react';

import useColumnPayment from '@/components/hooks/payments/useColumnPayment';
import { useInvoices } from '@/components/hooks/payments/useInvoices';
import AgencyFilters from '@/components/payments/agencyFilter';
import StatusFilters from '@/components/payments/statusFilter';

import BaseTable from '../panel/BaseTable';

export default function PaymentsTable({ locale }: { locale: string }) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: '',
    status: '',
    agencyId: '',
  });

  const { data: invoicesData } = useInvoices({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    status: searchParams.status,
    agencyId: searchParams.agencyId,
  });
  const handleNextPage = () => {
    if (invoicesData?.meta?.hasNextPage) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (invoicesData?.meta?.hasPreviousPage) {
      setPagination(prev => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const columns = useColumnPayment(locale);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
  }, []);

  const handleSearch = ({ search }: { search: string }) => {
    setSearchParams(prev => ({ ...prev, searchTerm: search }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleStatusChange = (status: string) => {
    setSearchParams(prev => ({ ...prev, status }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleAgencyChange = (agencyId: string) => {
    setSearchParams(prev => ({ ...prev, agencyId }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };
  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={invoicesData?.data || []}
        locale={locale}
        meta={invoicesData?.meta || { page: 1, take: 10, itemCount: 0, pageCount: 0 }}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) =>
          handleSearch({
            search,
          })}
        FiltersComponent={(
          <div className="flex gap-3">
            <StatusFilters onChange={handleStatusChange} />
            {role === 'admin' && <AgencyFilters onChange={handleAgencyChange} />}
          </div>
        )}
      />
    </div>
  );
}
