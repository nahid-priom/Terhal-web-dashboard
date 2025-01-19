'use client';
import React, { useEffect } from 'react';

import { useAgency } from '../hooks/agencies/useAgency';
import useAgencyColumns from '../hooks/agencies/useColumnAgency';
import BaseTable from '../panel/BaseTable';

export default function AgenciesTable({ locale }: { locale: string }) {
  const { agencies, getAgencies, meta } = useAgency();
  const columns = useAgencyColumns(locale);

  useEffect(() => {
    getAgencies({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      getAgencies({ page: meta.page + 1, take: meta.take });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      getAgencies({ page: meta.page - 1, take: meta.take });
    }
  };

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
