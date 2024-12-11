'use client';
import React, { useEffect } from 'react';

import useRequestColumns from '@/components/hooks/requests/useColumnRequest';
import { useRequest } from '@/components/hooks/requests/useRequest';

import BaseTable from '../panel/BaseTable';

export default function RequestsTable({ locale }: { locale: string }) {
  const { requests, getRequests, meta } = useRequest();
  const columns = useRequestColumns(locale);

  useEffect(() => {
    getRequests({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      getRequests({ page: meta.page + 1, take: meta.take });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      getRequests({ page: meta.page - 1, take: meta.take });
    }
  };

  return (
    <div className="px-[24px] py-[40px]">
      <BaseTable
        columns={columns}
        dateFilter={true}
        data={requests}
        locale={locale}
        meta={meta} // Pass meta to BaseTable
        onNextPage={handleNextPage} // Pass pagination functions to BaseTable
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => getRequests({ page: 1, take: meta.take, searchTerm: search })}
      />
    </div>
  );
}
