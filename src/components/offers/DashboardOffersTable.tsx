'use client';
import React, { useCallback, useState } from 'react';

import { useOffers } from '../hooks/offers/useOffers';
import BaseTable from '../panel/BaseTable';
import useColumnDashboardOffers from '../hooks/offers/useColumnDashboardOffers';

export default function DashboardOffersTable({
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
    id: string;
    offerId: string
  }>({
    searchTerm: '',
    fromDate: null,
    toDate: null,
    id: '',
    offerId: ""
  });
  const { data: offersData, isLoading, refetch } = useOffers({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    fromDate: searchParams.fromDate,
    toDate: searchParams.toDate,
    id: searchParams.id,
    offerId: searchParams.offerId,
  });

  const columns = useColumnDashboardOffers(locale);

  const handleNextPage = () => {
    if (offersData?.meta?.hasNextPage) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (offersData?.meta?.hasPreviousPage) {
      setPagination(prev => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const handleSearch = useCallback(
    ({
      search,
      fromDate,
      toDate,
      id,
      offerId
    }: {
      search: string;
      id: string;
      offerId: string;
      fromDate: Date | null;
      toDate: Date | null;
    }) => {
      setSearchParams({
        searchTerm: search,
        fromDate: fromDate || null,
        toDate: toDate || null,
        id: id || '',
        offerId: offerId || '',
      });
      setPagination(prev => ({ ...prev, page: 1 }));
    },
    []
  );

  return (
    <div className="py-2">
      <BaseTable
        columns={columns}
        dateFilter={true}
        data={offersData?.data || []}
        meta={offersData?.meta || { page: 1, take: 10, itemCount: 0, pageCount: 0 }}
        locale={locale}
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={handleSearch}
        pageName='offers_table'
        hideSearch={hideSearch}
      />
    </div>
  );
}
