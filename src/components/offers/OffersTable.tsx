'use client';
import React, { useEffect } from 'react';

import useOfferColumns from '../hooks/offers/useColumnOffers';
import { useOffers } from '../hooks/offers/useOffers';
import BaseTable from '../panel/BaseTable';
import {Spinner} from "@/components/common/loading";

export default function OffersTable({ locale }: { locale: string }) {
  const { offers, getOffers, meta,loading } = useOffers();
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
      {loading  && (
          <Spinner/>
      )}
      {!loading && offers.length > 0 && (
          <BaseTable
              columns={columns}
              data={offers}
              meta={meta}
              onNextPage={handleNextPage}
              onPreviousPage={handlePreviousPage}
              SearchAction={({ search }) => getOffers({ page: 1, take: meta.take, searchTerm: search })}
          />
      )}

      {!loading && offers.length === 0 && (
          <div className="flex h-10 w-full items-center justify-center">
            <p className="text-gray-500">No offers found</p>
          </div>
      )}
    </div>
  );
}
