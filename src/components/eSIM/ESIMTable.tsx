"use client";
import React, { useState } from "react";

import BaseTable from "../panel/BaseTable";
import useColumnEsim from "../hooks/eSIM/useColumnESIM";
import { useInvoices } from "../hooks/payments/useInvoices";
import { SortingState } from "@tanstack/react-table";

export default function ESIMTable({ locale }: { locale: string }) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
    status: "",
    agencyId: "",
  });

  const [sorting, setSorting] = useState<SortingState>([]);

  // Convert sorting to API format (asc/desc → ASC/DESC)
  const apiSortBy = (sorting as SortingState)?.[0]?.id;
  const apiSortOrder = (sorting as SortingState)?.[0]?.desc ? "DESC" : "ASC";

  const { data: invoicesData } = useInvoices({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    status: searchParams.status,
    agencyId: searchParams.agencyId,
    sortBy: apiSortBy,
    order: apiSortOrder,
    needsESim: true,
  });
  const handleNextPage = () => {
    if (invoicesData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (invoicesData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const columns = useColumnEsim(locale);


  const handleSearch = ({ search }: { search: string }) => {
    setSearchParams((prev) => ({ ...prev, searchTerm: search }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };
  const handleSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => {
    setSorting((prevSorting) =>
      typeof updaterOrValue === "function"
        ? updaterOrValue(prevSorting)
        : updaterOrValue
    );
    setPagination((prev) => ({ ...prev, page: 1 }));
  };


  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={invoicesData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          invoicesData?.meta || {
            page: 1,
            take: 10,
            itemCount: 0,
            pageCount: 0,
          }
        }
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) =>
          handleSearch({
            search,
          })
        }
      />
    </div>
  );
}
