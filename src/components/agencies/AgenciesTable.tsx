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
    <div className="px-[24px] py-[40px]">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={agencies}
        locale={locale}
        meta={meta} // Pass meta to BaseTable
        onNextPage={handleNextPage} // Pass pagination functions to BaseTable
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => getAgencies({ page: 1, take: meta.take, searchTerm: search })}
      />
    </div>
  );
}
