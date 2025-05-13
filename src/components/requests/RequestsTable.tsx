"use client";

import { useTranslations } from "next-intl";
import React, { useState } from "react";

import { Button } from "@/components/common/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/common/dialog";
import { StatusFilter } from "@/components/common/statusFilter";
import { toast } from "@/components/hooks/common/use-toast";
import useRequestColumns from "@/components/hooks/requests/useColumnRequest";
import { useRemoveRequest } from "@/components/hooks/requests/useRemoveRequest";
import { useRequests } from "@/components/hooks/requests/useRequests";

import BaseTable from "../panel/BaseTable";

export default function RequestsTable({ locale }: { locale: string }) {
  const t = useTranslations("translations");
  const [status, setStatus] = useState("");
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState<{
    searchTerm: string;
    fromDate: Date | null;
    toDate: Date | null;
  }>({
    searchTerm: "",
    fromDate: null,
    toDate: null,
  });

  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null
  );

  const statusOptions = [
    { label: t("components.table.fields.all"), value: "" },
    { label: t("components.table.fields.responded"), value: "responded" },
    { label: t("components.table.fields.not-responded"), value: "not-responded" },
    { label: t("components.table.fields.expired"), value: "expired" },
    { label: t("components.table.fields.closed"), value: "closed" },
    { label: t("components.table.fields.paid"), value: "paid" },
  ];

  const { mutate: removeRequest } = useRemoveRequest();

  const { data: requestsData, isLoading } = useRequests({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    fromDate: searchParams.fromDate,
    toDate: searchParams.toDate,
    status,
  });

  const columns = useRequestColumns(locale, setSelectedRequestId);

  const handleNextPage = () => {
    if (requestsData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (requestsData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const handleSearch = ({
    search,
    fromDate,
    toDate,
  }: {
    search: string;
    fromDate: Date | null;
    toDate: Date | null;
  }) => {
    setSearchParams({ searchTerm: search, fromDate, toDate });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleConfirmDelete = async () => {
    if (!selectedRequestId) {
      return;
    }

    removeRequest(selectedRequestId, {
      onSuccess: () => {
        toast({
          variant: "success",
          description: t("common.message.item_removed"),
        });
      },
      onError: (error: any) => {
        console.error("Error deleting request:", error);
      },
    });

    setSelectedRequestId(null);
    await requestsData;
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
        dateFilter={true}
        data={requestsData?.data || []}
        meta={
          requestsData?.meta || {
            page: 1,
            take: 10,
            itemCount: 0,
            pageCount: 0,
          }
        }
        locale={locale}
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search, fromDate, toDate }) =>
          handleSearch({
            search,
            fromDate: fromDate || null,
            toDate: toDate || null,
          })
        }
      />

      <Dialog
        open={!!selectedRequestId}
        onOpenChange={() => setSelectedRequestId(null)}
      >
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {t("common.message.delete_title")}
            </DialogTitle>
            <DialogDescription>
              <p className="text-sm">{t("common.message.delete_des")}</p>
              <div className="mt-6 flex flex-col space-y-3">
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
                    onClick={handleConfirmDelete}
                  >
                    {t("common.buttons.delete")}
                  </Button>
                </DialogClose>
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB]"
                  >
                    {t("common.buttons.cancel")}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
