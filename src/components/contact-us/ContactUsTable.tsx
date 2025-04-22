"use client";
import React, { useState } from "react";
import { SortingState } from "@tanstack/react-table";
import BaseTable from "../panel/BaseTable";
import useContactUsColumns from "../hooks/contact-us/useColumnCintactUs";
import { useContactsUs } from "../hooks/contact-us/useContactsUs";
interface ContactUsTableProps {
  locale: string;
}

export default function ContactUsTable({ locale }: ContactUsTableProps) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
  });
  const [sorting, setSorting] = useState<SortingState>([]);

  const apiSortBy = sorting?.[0]?.id;
  const apiSortOrder = sorting?.[0]?.desc ? "DESC" : "ASC";



  const { data: contactUsData, isLoading } = useContactsUs({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    sortBy: apiSortBy,
    order: apiSortOrder,
  });

  const columns = useContactUsColumns({ locale });

  const handleNextPage = () => {
    if (contactUsData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (contactUsData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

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
        data={contactUsData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          contactUsData?.meta || {
            page: 1,
            take: 10,
            itemCount: 0,
            pageCount: 0,
            hasPreviousPage: false,
            hasNextPage: false,
          }
        }
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => handleSearch({ search })}
      />
    </div>
  );
}
