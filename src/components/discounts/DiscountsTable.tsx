"use client";
import React, { useState } from "react";
import type { SortingState } from "@tanstack/react-table";

import BaseTable from "../panel/BaseTable";
import { useDiscounts } from "../hooks/discounts/useDiscounts";
import useColumnDiscounts from "../hooks/discounts/useColumnDiscounts";
import { useTranslations } from "next-intl";
import { StatusFilter } from "../common/statusFilter";

export default function DiscountsTable({ locale }: { locale: string }) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
    status: "",
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const t = useTranslations("translations");

  // Convert sorting to API format (asc/desc → ASC/DESC)
  const apiSortBy = (sorting as SortingState)?.[0]?.id;
  const apiSortOrder = (sorting as SortingState)?.[0]?.desc ? "DESC" : "ASC";

  const { data: discountData } = useDiscounts({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    sortBy: apiSortBy,
    order: apiSortOrder,
    status: searchParams.status,
  });

  const handleNextPage = () => {
    if (discountData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (discountData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const columns = useColumnDiscounts(locale);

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

  const handleStatusChange = (status: string) => {
    setSearchParams((prev) => ({ ...prev, status }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const statusOptions = [
    { label: t("components.table.fields.all"), value: "" },
    { label: t("components.table.fields.active"), value: "active" },
    { label: t("components.table.fields.inactive"), value: "inactive" },
    { label: t("components.table.fields.expired"), value: "expired" },
  ];


  return (
    <div className="px-6 py-9">
      <StatusFilter
        title={t("components.table.fields.filter_by_status")}
        status={searchParams.status}
        setStatus={handleStatusChange}
        options={statusOptions}
      />

      <BaseTable
        columns={columns}
        dateFilter={false}
        data={discountData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          discountData?.meta || {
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
