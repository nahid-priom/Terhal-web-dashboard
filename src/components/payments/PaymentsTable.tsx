"use client";
import type { SortingState } from "@tanstack/react-table";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import useColumnPayment from "@/components/hooks/payments/useColumnPayment";
import { useDeletedInvoices, useInvoices } from "@/components/hooks/payments/useInvoices";
import { useExportInvoices } from "@/components/hooks/payments/useExportInvoices";
import AgencyFilters from "@/components/payments/agencyFilter";
import StatusFilters from "@/components/payments/statusFilter";
import { Button } from "@/components/common/button";

import BaseTable from "../panel/BaseTable";

type ViewMode = "active" | "deleted";

export default function PaymentsTable({ locale }: { locale: string }) {
  const t = useTranslations("translations");
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("active");

  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
    status: "",
    agencyId: "",
    agencyName: "",
  });

  // sorting → API format
  const apiSortBy = sorting?.[0]?.id;
  const apiSortOrder = (sorting?.[0]?.desc ? "DESC" : "ASC") as "DESC" | "ASC";

  const queryParams = {
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    status: searchParams.status,
    agencyId: searchParams.agencyId,
    agencyName: searchParams.agencyName,
    sortBy: apiSortBy,
    order: apiSortOrder,
  };

  const invoicesQuery =
    viewMode === "deleted"
      ? useDeletedInvoices(queryParams)
      : useInvoices(queryParams);

  const { data: invoicesData, refetch, isLoading } = invoicesQuery;
  const exportMutation = useExportInvoices();

  const handleExport = () => {
    exportMutation.mutate({
      status: 'PAID',
      searchTerm: searchParams.searchTerm,
      agencyId: searchParams.agencyId,
      sortBy: apiSortBy,
      order: apiSortOrder,
    });
  };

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

  const columns = useColumnPayment(locale);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "agency");
  }, []);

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

  const handleAgencyChange = (agencyName: string) => {
    setSearchParams((prev) => ({ ...prev, agencyName }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const resetFilters = () => {
    setSearchParams({
      searchTerm: "",
      status: "",
      agencyId: "",
      agencyName: "",
    });
    setPagination({ page: 1, take: 10 });
  };

  const switchToDeleted = () => {
    setViewMode("deleted");
    resetFilters();
  };

  const switchToActive = () => {
    setViewMode("active");
    resetFilters();
  };

  return (
    <div className="px-6 py-9">

      <BaseTable
        pageName='invoice'
        columns={columns}
        dateFilter={false}
        data={invoicesData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        loading={isLoading}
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
        FiltersComponent={
          <div className="flex gap-3">
            <StatusFilters
              selectedStatus={searchParams.status}
              onChange={(status) => {
                setViewMode("active");
                handleStatusChange(status);
              }}
              role={role ?? undefined}
              onDeletedClick={switchToDeleted}
              onBackToActive={switchToActive}
              isDeletedView={viewMode === "deleted"}
            />
            {(role === "admin" || role === "accountant") && (
              <AgencyFilters onChange={handleAgencyChange} />
            )}
            <Button
              onClick={handleExport}
              disabled={exportMutation.isPending}
              variant="outline"
            >
              {t("common.buttons.export_to_excel")}
            </Button>
          </div>
        }
      />
    </div>
  );
}
