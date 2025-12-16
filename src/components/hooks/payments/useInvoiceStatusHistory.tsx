import axiosInstance from '@/libs/axiosInstance';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// ======================
// Types
// ======================
export interface HistoryItem {
    id: string;
    requestedStatus: string;
    currentStatus: string;
    reason: string;
    status: 'approved' | 'rejected' | 'pending';
    adminNotes?: string;
    approvedAt?: string;
    rejectedAt?: string;
    createdAt: string;
    invoice: {
        invoiceId: string;
        status: string;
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

interface ApiResponse {
    data: HistoryItem[];
}

interface Params {
    page: number;
    status?: string;
    invoiceId?: string;
}

// ======================
// Hook
// ======================
export const useInvoiceStatusHistory = (params: Params) => {
    return useQuery({
        queryKey: ['invoice-status-history', params],
        queryFn: async () => {
            const res = await axiosInstance.get<ApiResponse>(
                '/invoices/status-change-requests/history',
                {
                    params: {
                        take: 10,
                        ...params,
                    },
                }
            );
            return res.data;
        },
    });
};
