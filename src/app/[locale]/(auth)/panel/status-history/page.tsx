"use client";

import axiosInstance from "@/libs/axiosInstance";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import React from "react";

// ======================
// Types
// ======================
interface HistoryItem {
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

// ======================
// API
// ======================
const fetchHistory = async (params: {
    page: number;
    status?: string;
    invoiceId?: string;
}) => {
    const res = await axiosInstance.get<ApiResponse>(
        "/invoices/status-change-requests/history",
        { params: { take: 10, ...params } }
    );
    return res.data;
};

// ======================
// UI Helpers
// ======================
const StatusBadge = ({ status }: { status: string }) => {
    const base = "px-3 py-1 rounded-full text-xs font-medium";
    const variants: Record<string, string> = {
        approved: "bg-green-100 text-green-700",
        rejected: "bg-red-100 text-red-700",
        pending: "bg-yellow-100 text-yellow-700",
    };
    return (
        <span className={`${base} ${variants[status] || "bg-gray-100"}`}>
            {status.toUpperCase()}
        </span>
    );
};

// ======================
// Modal
// ======================
const ReasonModal = ({
    open,
    onClose,
    reason,
    notes,
}: {
    open: boolean;
    onClose: () => void;
    reason: string;
    notes?: string;
}) => {
    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
                <h3 className="text-lg font-semibold text-primary-400 mb-4">
                    Request Details
                </h3>
                <p className="text-sm text-gray-700 mb-4 whitespace-pre-line">
                    {reason}
                </p>
                {notes && (
                    <div className="text-sm text-gray-500">
                        <strong>Admin Notes:</strong>
                        <p>{notes}</p>
                    </div>
                )}
                <div className="mt-6 text-right">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-primary-400 text-white"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

// ======================
// Page
// ======================
export default function InvoiceStatusHistoryPage() {
    const [page, setPage] = React.useState(1);
    const [status, setStatus] = React.useState("");
    const [invoiceId, setInvoiceId] = React.useState("");
    const [selected, setSelected] = React.useState<HistoryItem | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ["invoice-status-history", page, status, invoiceId],
        queryFn: () => fetchHistory({ page, status, invoiceId }),
    });

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <h1 className="text-xl text-gray-400 mb-6">
                Booking Status Change History
            </h1>


            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border shadow-sm">
                <table className="w-full text-sm">
                    <thead className="text-primary-400 font-semibold text-md border-b">
                        <tr>
                            <th className="px-4 py-3 text-left">Booking</th>
                            <th className="px-4 py-3 text-left">Agency</th>
                            <th className="px-4 py-3 text-left">Change</th>
                            <th className="px-4 py-3 text-left">Reason</th>
                            <th className="px-4 py-3 text-left">Status</th>
                            <th className="px-4 py-3 text-left">Reviewed By</th>
                            <th className="px-4 py-3 text-left">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {data?.data.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 font-medium">{item.invoice.invoiceId}</td>
                                <td className="px-4 py-3">{item.agency.agencyName}</td>
                                <td className="px-4 py-3">
                                    {item.currentStatus} →
                                    <span className="text-primary-400 font-medium ml-1">
                                        {item.requestedStatus}
                                    </span>
                                </td>
                                <td
                                    className="px-4 py-3 text-primary-400 cursor-pointer underline"
                                    onClick={() => setSelected(item)}
                                >
                                    View
                                </td>
                                <td className="px-4 py-3">
                                    <StatusBadge status={item.status} />
                                </td>
                                <td className="px-4 py-3">
                                    {item.approvedBy
                                        ? `${item.approvedBy.firstName} ${item.approvedBy.lastName}`
                                        : item.rejectedBy
                                            ? `${item.rejectedBy.firstName} ${item.rejectedBy.lastName}`
                                            : "—"}
                                </td>
                                <td className="px-4 py-3 text-gray-500">
                                    {new Date(item.createdAt).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
                {data?.data.map((item) => (
                    <div
                        key={item.id}
                        className="border rounded-xl p-4 shadow-sm"
                    >
                        <div className="flex justify-between mb-2">
                            <span className="font-semibold">{item.invoice.invoiceId}</span>
                            <StatusBadge status={item.status} />
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                            {item.agency.agencyName}
                        </p>
                        <p className="text-sm mb-2">
                            {item.currentStatus} →
                            <span className="text-primary-400 ml-1">
                                {item.requestedStatus}
                            </span>
                        </p>
                        <button
                            onClick={() => setSelected(item)}
                            className="text-sm text-primary-400 underline"
                        >
                            View Details
                        </button>
                    </div>
                ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6">
                <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))
                    }
                    className="px-4 py-2 border rounded-lg disabled:opacity-50"
                >
                    Previous
                </button>
                <span className="text-sm">Page {page}</span>
                <button
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 rounded-lg bg-primary-400 text-white"
                >
                    Next
                </button>
            </div>

            {/* Modal */}
            <ReasonModal
                open={!!selected}
                onClose={() => setSelected(null)}
                reason={selected?.reason || ""}
                notes={selected?.adminNotes}
            />

            {isLoading && (
                <div className="text-center text-primary-400 mt-6">Loading...</div>
            )}
        </div>
    );
}
