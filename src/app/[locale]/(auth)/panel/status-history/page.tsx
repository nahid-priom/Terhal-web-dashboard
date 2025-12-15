"use client";

import type { SortingState } from "@tanstack/react-table";
import React, { useState } from "react";

import BaseTable from "@/components/panel/BaseTable";
import { useInvoiceStatusHistory } from "@/components/hooks/payments/useInvoiceStatusHistory";
import useColumnInvoiceStatusHistory from "@/components/hooks/payments/useColumnInvoiceStatusHistory";
import { ReasonModal } from "./ReasonModal";

interface PageProps {
    params: {
        locale: string;
    };
}

export default function StatusHistoryPage({ params }: PageProps) {
    const { locale } = params;

    const [pagination, setPagination] = useState({ page: 1, take: 10 });
    const [sorting, setSorting] = useState<SortingState>([]);
    const [status, setStatus] = useState("");
    const [invoiceId, setInvoiceId] = useState("");
    const [selected, setSelected] = useState<any>(null);

    const apiSortBy = sorting?.[0]?.id;
    const apiSortOrder = sorting?.[0]?.desc ? "DESC" : "ASC";

    const { data, isLoading } = useInvoiceStatusHistory({
        page: pagination.page,
        take: pagination.take,
        status,
        invoiceId,
        sortBy: apiSortBy,
        order: apiSortOrder,
    });

    const columns = useColumnInvoiceStatusHistory(setSelected);

    const handleNextPage = () => {
        if (data?.meta?.hasNextPage) {
            setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
        }
    };

    const handlePreviousPage = () => {
        if (data?.meta?.hasPreviousPage) {
            setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
        }
    };

    const handleSortingChange = (
        updater:
            | SortingState
            | ((old: SortingState) => SortingState)
    ) => {
        setSorting((prev) =>
            typeof updater === "function" ? updater(prev) : updater
        );
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    return (
        <div className="px-6 py-9">
            <BaseTable
                pageName="invoice-status-history"
                columns={columns}
                data={data?.data || []}
                sorting={sorting}
                onSortingChange={handleSortingChange}
                locale={locale}
                dateFilter={false}
                meta={
                    data?.meta
                }
                onNextPage={handleNextPage}
                onPreviousPage={handlePreviousPage}
                loading={isLoading}
            />

            <ReasonModal
                open={!!selected}
                onClose={() => setSelected(null)}
                reason={selected?.reason}
                notes={selected?.adminNotes}
            />
        </div>
    );
}
