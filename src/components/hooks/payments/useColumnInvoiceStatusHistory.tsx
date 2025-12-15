"use client";

import { ColumnDef } from "@tanstack/react-table";
import { HistoryItem } from "./useInvoiceStatusHistory";
import { StatusBadge } from "@/app/[locale]/(auth)/panel/status-history/StatusBadge";


export default function useColumnInvoiceStatusHistory(
    onViewReason: (item: HistoryItem) => void
): ColumnDef<HistoryItem>[] {
    return [
        {
            accessorKey: "invoice.invoiceId",
            header: "Booking",
            cell: ({ row }) => row.original.invoice.invoiceId,
        },
        {
            accessorKey: "agency.agencyName",
            header: "Agency",
            cell: ({ row }) => row.original.agency.agencyName,
        },
        {
            id: "change",
            header: "Change",
            cell: ({ row }) => {
                const item = row.original;
                return (
                    <>
                        {item.currentStatus} →{" "}
                        <span className="text-primary-400 font-medium">
                            {item.requestedStatus}
                        </span>
                    </>
                );
            },
        },
        {
            id: "reason",
            header: "Reason",
            cell: ({ row }) => (
                <button
                    onClick={() => onViewReason(row.original)}
                    className="text-primary-400 underline"
                >
                    View
                </button>
            ),
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            id: "reviewedBy",
            header: "Reviewed By",
            cell: ({ row }) => {
                const { approvedBy, rejectedBy } = row.original;
                if (approvedBy)
                    return `${approvedBy.firstName} ${approvedBy.lastName}`;
                if (rejectedBy)
                    return `${rejectedBy.firstName} ${rejectedBy.lastName}`;
                return "—";
            },
        },
        {
            accessorKey: "createdAt",
            header: "Date",
            cell: ({ row }) =>
                new Date(row.original.createdAt).toLocaleString(),
        },
    ];
}
