'use client';
import React, { useState } from 'react';

import useOfferColumns from '../hooks/offers/useColumnOffers';
import { useOffers } from '../hooks/offers/useOffers';
import BaseTable from '../panel/BaseTable';

export default function OffersTable({ locale }: { locale: string }) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState<{
    searchTerm: string;
    fromDate: Date | null;
    toDate: Date | null;
    id: string;
  }>({
    searchTerm: '',
    fromDate: null,
    toDate: null,
    id: '',
  });

  const { data: offersData, isLoading } = useOffers({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    fromDate: searchParams.fromDate,
    toDate: searchParams.toDate,
    id: searchParams.id,
  });

  const columns = useOfferColumns(locale);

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

  const handleSearch = ({
    search,
    fromDate,
    toDate,
    id,
  }: {
    search: string;
    id: string;
    fromDate: Date | null;
    toDate: Date | null;
  }) => {
    setSearchParams({ searchTerm: search, fromDate, toDate, id });
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to the first page
  };

  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter
        data={offersData?.data || []}
        meta={
          offersData?.meta || {
            page: 1,
            take: 10,
            itemCount: 0,
            pageCount: 0,
          }
        }
        locale={locale}
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search, fromDate, toDate, id }) =>
          handleSearch({
            search,
            fromDate: fromDate || null,
            toDate: toDate || null,
            id: id || '',
          })
        }
      />
    </div>
  );
}
