'use client';
import React, { useCallback, useEffect } from 'react';

import { useAgency } from '../hooks/agencies/useAgency';
import useAgencyColumns from '../hooks/agencies/useColumnAgency';
import BaseTable from '../panel/BaseTable';

interface AgenciesTableProps {
  locale: string;
}
export default function AgenciesTable({ locale }: AgenciesTableProps) {
  const { agencies, getAgencies, meta } = useAgency();
  const columns = useAgencyColumns(locale);

  useEffect(() => {
    getAgencies({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = useCallback(() => {
    if (meta.hasNextPage) {
      getAgencies({ page: meta.page + 1, take: meta.take });
    }
  }, [meta, getAgencies]);

  const handlePreviousPage = useCallback(() => {
    if (meta.hasPreviousPage) {
      getAgencies({ page: meta.page - 1, take: meta.take });
    }
  }, [meta, getAgencies]);

  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={agencies}
        locale={locale}
        meta={meta}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => getAgencies({ page: 1, take: meta.take, searchTerm: search })}
      />
    </div>
  );
}
