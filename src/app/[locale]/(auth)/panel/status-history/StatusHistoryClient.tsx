"use client";

import type { SortingState } from "@tanstack/react-table";
import React, { useState } from "react";

import BaseTable from "@/components/panel/BaseTable";
import { useInvoiceStatusHistory } from "@/components/hooks/payments/useInvoiceStatusHistory";
import useColumnInvoiceStatusHistory from "@/components/hooks/payments/useColumnInvoiceStatusHistory";
import { ReasonModal } from "./ReasonModal";

export default function StatusHistoryClient({
    locale,
}: {
    locale: string;
}) {
    const [pagination, setPagination] = useState({ page: 1, take: 10 });
    const [sorting, setSorting] = useState<SortingState>([]);
    const [status] = useState("");
    const [invoiceId] = useState("");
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

    return (
        <div className="px-6 py-9">
            <BaseTable
                pageName="invoice-status-history"
                columns={columns}
                data={data?.data || []}
                sorting={sorting}
                onSortingChange={setSorting}
                locale={locale}
                dateFilter={false}
                meta={data?.meta}
                onNextPage={() =>
                    data?.meta?.hasNextPage &&
                    setPagination((p) => ({ ...p, page: p.page + 1 }))
                }
                onPreviousPage={() =>
                    data?.meta?.hasPreviousPage &&
                    setPagination((p) => ({ ...p, page: p.page - 1 }))
                }
                loading={isLoading}
            />

            <ReasonModal
                open={!!selected}
                onClose={() => setSelected(null)}
                reason={selected?.invoice?.isDeleted ? `This booking was deleted on ${new Date(selected?.invoice?.deletedAt ?? selected?.updatedAt).toLocaleDateString(locale)} by ${selected?.invoice?.deletedBy ? `${selected?.invoice?.deletedBy.firstName} ${selected?.invoice?.deletedBy.lastName}` : 'an admin'}.` : selected?.reason}
                notes={selected?.adminNotes}
                type={selected?.invoice?.isDeleted ? "deletion" : "status-change"}
            />
        </div>
    );
}
