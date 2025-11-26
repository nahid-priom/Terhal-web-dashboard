"use client";
import React, { useState } from "react";
import { SortingState } from "@tanstack/react-table";
import { useTranslations } from "next-intl";

import { useNotifications } from "../hooks/notifications/useNotifications";
import BaseTable from "../panel/BaseTable";
import useNotificationColumns from "../hooks/notifications/useNotificationColumns";
import { Button } from "../common/button";
import { useNotificationAllAsSeen } from "../hooks/notifications/useNotinifactionAllAsSeen";

interface NotificationsTableProps {
  locale: string;
}

export default function NotificationsTable({ locale }: NotificationsTableProps) {
  const t = useTranslations();
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);

  const apiSortBy = sorting?.[0]?.id;
  const apiSortOrder = sorting?.[0]?.desc ? "DESC" : "ASC";

  const { data: notificationsData, isLoading } = useNotifications({
    page: pagination.page,
    take: pagination.take,
    sortBy: apiSortBy,
    order: apiSortOrder,
  });

  const { markAllAsSeen } = useNotificationAllAsSeen();

  const handleMarkAllAsSeen = () => {
    markAllAsSeen.mutate();
  };

  const { columns } = useNotificationColumns({ locale });

  const handleNextPage = () => {
    if (notificationsData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (notificationsData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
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
      <div className="flex justify-end mb-4">
        <Button
          onClick={handleMarkAllAsSeen}
          disabled={markAllAsSeen.isPending}
          variant="outline"
        >
          {t("translations.components.table.fields.mark_all_as_seen")}
        </Button>
      </div>

      <BaseTable
        columns={columns}
        dateFilter={false}
        data={notificationsData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          notificationsData?.meta || {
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
      />
    </div>
  );
}
