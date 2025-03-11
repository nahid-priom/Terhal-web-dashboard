'use client';
import React, { useCallback, useState } from 'react';

import { useAgencies } from '../hooks/agencies/useAgencies';
import useAgencyColumns from '../hooks/agencies/useColumnAgency';
import BaseTable from '../panel/BaseTable';

interface AgenciesTableProps {
  locale: string;
}

export default function AgenciesTable({ locale }: AgenciesTableProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const take = 10;

  const { data: agenciesData, isLoading } = useAgencies({
    page,
    take,
    searchTerm,
  });

  const columns = useAgencyColumns({ locale });

  const handleNextPage = useCallback(() => {
    if (agenciesData?.meta.hasNextPage) {
      setPage(prev => prev + 1);
    }
  }, [agenciesData]);

  const handlePreviousPage = useCallback(() => {
    if (agenciesData?.meta.hasPreviousPage) {
      setPage(prev => Math.max(prev - 1, 1));
    }
  }, [agenciesData]);

  const handleSearch = useCallback((search: string) => {
    setPage(1); // Reset to the first page
    setSearchTerm(search); // Update search term
  }, []);

  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={agenciesData?.data || []}
        locale={locale}
        meta={
          agenciesData?.meta || {
            page: 1,
            pageCount: 0,
            itemCount: 0,
            take,
            hasPreviousPage: false,
            hasNextPage: false,
          }
        }
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => handleSearch(search)}
      />
    </div>
  );
}
