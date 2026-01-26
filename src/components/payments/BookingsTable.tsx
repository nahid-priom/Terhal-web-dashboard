"use client";

import type { SortingState } from "@tanstack/react-table";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { useDeletedInvoices, useInvoices } from "@/components/hooks/payments/useInvoices";
import { useExportInvoices } from "@/components/hooks/payments/useExportInvoices";
import AgencyFilters from "@/components/payments/agencyFilter";
import StatusFilters from "@/components/payments/statusFilter";
import { Button } from "@/components/common/button";

import BaseTable from "../panel/BaseTable";
import useColumnBooking from "../hooks/payments/useColumnBooking";
import useSocketStore from "@/store/useSocketStore";

type ViewMode = "active" | "deleted";

export default function BookingsTable({ locale }: { locale: string }) {
  const t = useTranslations("translations");

  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("active");
  const [role, setRole] = useState<string>("agency");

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
  const columns = useColumnBooking(locale);

  const {
    addBookingStatusChangeApproved,
    removeBookingStatusChangeApproved,
  } = useSocketStore();

  // socket refetch
  useEffect(() => {
    addBookingStatusChangeApproved(refetch);
    return () => removeBookingStatusChangeApproved(refetch);
  }, [refetch, addBookingStatusChangeApproved, removeBookingStatusChangeApproved]);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "agency");
  }, []);

  /* =========================
     Handlers
  ========================= */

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

  const handleStatusChange = (status: string) => {
    if (viewMode === "deleted") return;
    setSearchParams((prev) => ({ ...prev, status }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleAgencyChange = (agencyName: string) => {
    setSearchParams((prev) => ({ ...prev, agencyName }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSearch = ({ search }: { search: string }) => {
    setSearchParams((prev) => ({ ...prev, searchTerm: search }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSortingChange = (
    updater: SortingState | ((old: SortingState) => SortingState)
  ) => {
    setSorting((prev) =>
      typeof updater === "function" ? updater(prev) : updater
    );
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleExport = () => {
    exportMutation.mutate({
      searchTerm: searchParams.searchTerm,
      status: "PAID",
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

  /* =========================
     Render
  ========================= */

  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        pageName="bookings"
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
        SearchAction={({ search }) => handleSearch({ search })}
        loading={isLoading}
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
