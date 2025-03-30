"use client";
import React, { useState } from "react";

import BaseTable from "../panel/BaseTable";
import useColumnAgencySubscription from "../hooks/subscriptions/useColumnAgencySubscription";
import { useAgencySubscriptions } from "../hooks/subscriptions/useAgencySubscriptions";
import { SortingState } from "@tanstack/react-table";
import { useCurrentAgencyPermissions } from "../hooks/agencies";

export default function AgencySubscriptionsTable({
  locale,
  agencyId,
}: {
  locale: string;
  agencyId?: string;
}) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
  });
  const [sorting, setSorting] = useState<SortingState>([]);

  // Get permissions for the current agency
  const { data: permissions } = useCurrentAgencyPermissions(agencyId || "");

  // Convert sorting to API format (asc/desc → ASC/DESC)
  const apiSortBy = (sorting as SortingState)?.[0]?.id;
  const apiSortOrder = (sorting as SortingState)?.[0]?.desc ? "DESC" : "ASC";

  const { data: subscriptionData } = useAgencySubscriptions({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    userId: agencyId,
    sortBy: apiSortBy,
    order: apiSortOrder,
  });
  const handleNextPage = () => {
    if (subscriptionData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (subscriptionData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const columns = useColumnAgencySubscription(locale, permissions);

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
    <div className="py-2">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={subscriptionData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          subscriptionData?.meta || {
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
