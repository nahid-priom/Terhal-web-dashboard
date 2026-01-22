"use client";

import axiosInstance from "@/libs/axiosInstance";
import { useQuery } from "@tanstack/react-query";

// ======================
// Types
// ======================
export interface HistoryItem {
    id: string;
    requestedStatus: string;
    currentStatus: string;
    reason: string;
    status: "approved" | "rejected" | "pending";
    adminNotes?: string;
    approvedAt?: string;
    rejectedAt?: string;
    createdAt: string;
    invoice: {
        invoiceId: string;
        status: string;
        isDeleted?: boolean;
        deletedAt?: string;
        deletedBy?: {
            id?: string,
            firstName: string;
            lastName: string;
        };
    };
    agency: {
        agencyName: string;
    };
    approvedBy?: {
        firstName: string;
        lastName: string;
    };
    rejectedBy?: {
        firstName: string;
        lastName: string;
    };
}

export interface PaginationMeta {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
}

interface ApiResponse {
    data: HistoryItem[];
    meta: PaginationMeta;
}

export interface InvoiceStatusHistoryParams {
    page: number;
    take: number;
    status?: string;
    invoiceId?: string;
    sortBy?: string;
    order?: "ASC" | "DESC";
}

// ======================
// Hook
// ======================
export const useInvoiceStatusHistory = (
    params: InvoiceStatusHistoryParams
) => {
    return useQuery({
        queryKey: ["invoice-status-history", params],
        queryFn: async () => {
            // ⚠️ Safe localStorage access
            const role =
                typeof window !== "undefined"
                    ? localStorage.getItem("role") ?? "agency"
                    : "agency";

            const res = await axiosInstance.get<ApiResponse>(
                role === "agency"
                    ? "/invoices/status-change-requests/my-history"
                    : "/invoices/status-change-requests/history",
                {
                    params,
                }
            );


            return {
                ...res.data,
                meta: {
                    ...res.data.meta,
                    hasNextPage: Boolean(res.data.meta.hasNextPage),
                    hasPreviousPage: Boolean(res.data.meta.hasPreviousPage),
                },
            };


        },

        // React Query v5 replacement
        placeholderData: (previousData) => previousData,
    });
};
