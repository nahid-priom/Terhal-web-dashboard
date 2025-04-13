"use client";
import React, { useState } from "react";
import { SortingState } from "@tanstack/react-table";
import { useTranslations } from "next-intl";

import { useAgencies } from "../hooks/agencies/useAgencies";
import useAgencyColumns from "../hooks/agencies/useColumnAgency";
import BaseTable from "../panel/BaseTable";
import { StatusFilter } from "../common/statusFilter";

interface AgenciesTableProps {
  locale: string;
}

export default function AgenciesTable({ locale }: AgenciesTableProps) {
  const t = useTranslations("translations");
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [status, setStatus] = useState("");

  const apiSortBy = sorting?.[0]?.id;
  const apiSortOrder = sorting?.[0]?.desc ? "DESC" : "ASC";

  const statusOptions = [
    { label: t("components.table.fields.all"), value: "" },
    { label: t("common.buttons.active"), value: "ACTIVE" },
    { label: t("common.status.expired"), value: "EXPIRED" },
    { label: t("common.status.pending"), value: "PENDING" },
    { label: t("common.status.paid"), value: "PAID" },
  ];

  const { data: agenciesData, isLoading } = useAgencies({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    sortBy: apiSortBy,
    order: apiSortOrder,
    status,
  });

  const columns = useAgencyColumns({ locale });

  const handleNextPage = () => {
    if (agenciesData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (agenciesData?.meta?.hasPreviousPage) {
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
      <StatusFilter
        title={t("components.table.fields.filter_by_status")}
        status={status}
        setStatus={setStatus}
        options={statusOptions}
      />

      <BaseTable
        columns={columns}
        dateFilter={false}
        data={agenciesData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          agenciesData?.meta || {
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
