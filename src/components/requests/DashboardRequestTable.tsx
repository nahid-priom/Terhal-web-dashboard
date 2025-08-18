'use client';
import React, { useState } from 'react';

import { useRequests } from '../hooks/requests/useRequests';
import BaseTable from '../panel/BaseTable';
import useColumnRequestOffers from '../hooks/requests/useColumnRequestOffers';

export default function DashboardRequestsTable({
  locale,
  hideSearch = false
}: {
  locale: string;
  hideSearch?: boolean;
}) {
  const [pagination, setPagination] = useState({ page: 1, take: 2 });
  const [searchParams, setSearchParams] = useState<{
    searchTerm: string;
    fromDate: Date | null;
    toDate: Date | null;
  }>({
    searchTerm: '',
    fromDate: null,
    toDate: null,
  });

  const { data: requestsData, isLoading } = useRequests({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    fromDate: searchParams.fromDate,
    toDate: searchParams.toDate,
  });

  const columns = useColumnRequestOffers(locale);

  const handleNextPage = () => {
    if (requestsData?.meta?.hasNextPage) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (requestsData?.meta?.hasPreviousPage) {
      setPagination(prev => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const handleSearch = ({
    search,
    fromDate,
    toDate,
  }: {
    search: string;
    fromDate: Date | null;
    toDate: Date | null;
  }) => {
    setSearchParams({ searchTerm: search, fromDate, toDate });
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to the first page
  };

  return (
    <div className="py-2">
      <BaseTable
        columns={columns}
        dateFilter={true}
        data={requestsData?.data || []}
        meta={requestsData?.meta || { page: 1, take: 10, itemCount: 0, pageCount: 0 }}
        locale={locale}
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search, fromDate, toDate }) =>
          handleSearch({
            search,
            fromDate: fromDate || null,
            toDate: toDate || null,
          })}
        hideSearch={hideSearch}
      />
    </div>
  );
}
