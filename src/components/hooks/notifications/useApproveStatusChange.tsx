import axiosInstance from "@/libs/axiosInstance";
import { useMutation } from "@tanstack/react-query";

export const useApproveStatusChange = () =>
    useMutation({
        mutationFn: ({ id, body }: any) =>
            axiosInstance.put(`/invoices/status-change-requests/${id}/approve`, body),
    });

export const useRejectStatusChange = () =>
    useMutation({
        mutationFn: ({ id, body }: any) =>
            axiosInstance.put(`/invoices/status-change-requests/${id}/reject`, body),
    });
