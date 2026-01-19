"use client";
import type { SortingState } from "@tanstack/react-table";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useInvoices } from "@/components/hooks/payments/useInvoices";
import { useExportInvoices } from "@/components/hooks/payments/useExportInvoices";
import AgencyFilters from "@/components/payments/agencyFilter";
import StatusFilters from "@/components/payments/statusFilter";
import { Button } from "@/components/common/button";

import BaseTable from "../panel/BaseTable";
import useColumnBooking from "../hooks/payments/useColumnBooking";
import useSocketStore from "@/store/useSocketStore";

export default function BookingsTable({ locale }: { locale: string }) {
  const t = useTranslations("translations");
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
    status: "",
    agencyId: "",
    agencyName: "",
  });

  const [sorting, setSorting] = useState<SortingState>([]);


  // Convert sorting to API format (asc/desc → ASC/DESC)
  const apiSortBy = (sorting as SortingState)?.[0]?.id;
  const apiSortOrder = (sorting as SortingState)?.[0]?.desc ? "DESC" : "ASC";

  const { data: invoicesData, refetch, isLoading } = useInvoices({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    status: searchParams.status,
    agencyId: searchParams.agencyId,
    agencyName: searchParams.agencyName,
    sortBy: apiSortBy,
    order: apiSortOrder,
  });

  const exportMutation = useExportInvoices();

  const handleExport = () => {
    exportMutation.mutate({
      searchTerm: searchParams.searchTerm,
      status: "PAID",
      agencyId: searchParams.agencyId,
      sortBy: apiSortBy,
      order: apiSortOrder,
    });
  };
  const {
    addBookingStatusChangeApproved,
    removeBookingStatusChangeApproved,
  } = useSocketStore();


  // refetch all bookings after booking approval
  useEffect(() => {
    addBookingStatusChangeApproved(refetch);

    return () => {
      removeBookingStatusChangeApproved(refetch);
    };
  }, [refetch, addBookingStatusChangeApproved, removeBookingStatusChangeApproved]);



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

  const columns = useColumnBooking(locale);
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
        SearchAction={({ search }) =>
          handleSearch({
            search,
          })
        }
        loading={isLoading}
        FiltersComponent={
          <div className="flex gap-3">
            <StatusFilters onChange={handleStatusChange} selectedStatus={searchParams.status} />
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
