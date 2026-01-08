'use client';

import React, { useState, useCallback, useEffect } from 'react';

import useOfferColumns from '../hooks/offers/useColumnOffers';
import { useOffers } from '../hooks/offers/useOffers';
import BaseTable from '../panel/BaseTable';
import { clearOfferData } from '@/utils/Helpers';
import useSocketStore from '@/store/useSocketStore';

export default function OffersTable({
  locale,
  agencyId = "",
}: {
  locale: string;
  agencyId?: string;
}) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });

  const [searchParams, setSearchParams] = useState<{
    searchTerm: string;
    fromDate: Date | null;
    toDate: Date | null;
    id: string;
    offerId: string;
  }>({
    searchTerm: "",
    fromDate: null,
    toDate: null,
    id: "",
    offerId: "",
  });

  const {
    data: offersData,
    isLoading,
    refetch,
  } = useOffers({
    agencyId, //   NEW
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    fromDate: searchParams.fromDate,
    toDate: searchParams.toDate,
    id: searchParams.id,
    offerId: searchParams.offerId,
  });




  const {
    addNewNotificationHandler,
    removeNewNotificationHandler,
  } = useSocketStore();


  // 🔁 refetch all offers after any new notification
  useEffect(() => {
    addNewNotificationHandler(refetch);

    return () => {
      removeNewNotificationHandler(refetch);
    };
  }, [refetch, addNewNotificationHandler, removeNewNotificationHandler]);



  const columns = useOfferColumns(locale, refetch);
  //reset create offer form
  useEffect(() => { clearOfferData() }, [])
  // =====================================
  // Pagination handlers (memoized)
  // =====================================
  const handleNextPage = useCallback(() => {
    if (offersData?.meta?.hasNextPage) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  }, [offersData?.meta?.hasNextPage]);

  const handlePreviousPage = useCallback(() => {
    if (offersData?.meta?.hasPreviousPage) {
      setPagination(prev => ({ ...prev, page: prev.page - 1 }));
    }
  }, [offersData?.meta?.hasPreviousPage]);

  // =====================================
  // Search handler (memoized)
  // =====================================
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


  // =====================================
  // Render
  // =====================================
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
        pageName='offers_table'
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={handleSearch}
      />
    </div>
  );
}
