'use client';
import React, { useEffect } from 'react';

import useOfferColumns from '../hooks/offers/useColumnOffers';
import { useOffers } from '../hooks/offers/useOffers';
import BaseTable from '../panel/BaseTable';

export default function OffersTable({ locale }: { locale: string }) {
  const { offers, getOffers, meta, loading } = useOffers();
  const columns = useOfferColumns(locale);
  useEffect(() => {
    getOffers({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      getOffers({ page: meta.page + 1, take: meta.take });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      getOffers({ page: meta.page - 1, take: meta.take });
    }
  };

  return (
    <div className="px-[24px] py-[40px]">
      <BaseTable
        columns={columns}
        dateFilter={true}
        data={offers}
        meta={meta}
        locale={locale}
        loading={loading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search, fromDate, toDate }) => getOffers({ page: 1, take: meta.take, searchTerm: search, fromDate, toDate })}
      />
    </div>
  );
}
