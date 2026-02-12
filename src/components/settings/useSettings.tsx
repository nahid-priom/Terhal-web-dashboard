import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import SettingsApi, { type FlightProvider, type HotelProvider, type ISettingsResponse } from '@/apis/settings';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const settingsApi = new SettingsApi(axiosInstance);

/* =======================
   TYPES
======================= */

export type PaymentMethod = 'cc' | 'applepay' | 'applepay-knet';

interface PaymentFeePayload {
    feeType: 'percentage' | 'fixed';
    feeValue: number;
}

/* =======================
   SETTINGS
======================= */

export function useSettings() {
    return useQuery<ISettingsResponse, Error>({
        queryKey: ['settings'],
        queryFn: async () => {
            const resp = await settingsApi.getAllSettings();
            return resp.data;
        },
    });
}

/* =======================
   PAYMENT FEES (GENERIC)
======================= */

export function usePaymentFees(method: PaymentMethod) {
    return useQuery<any, Error>({
        queryKey: ['paymentFees', method],
        queryFn: async () => {
            const resp = await axiosInstance.get(
                `/invoices/admin/fees/upayments/${method}`
            );
            return resp.data;
        },
        enabled: !!method,
    });
}

export function useUpdatePaymentFees(method: PaymentMethod) {
    const { toast } = useToast();
    const t = useTranslations('translations');
    const queryClient = useQueryClient();

    return useMutation<any, Error, PaymentFeePayload>({
        mutationFn: async (payload) => {
            const resp = await axiosInstance.put(
                `/invoices/admin/fees/upayments/${method}`,
                payload
            );
            return resp.data;
        },
        onSuccess: () => {
            toast({
                variant: 'success',
                description: t('common.message.item_updated'),
            });
            queryClient.invalidateQueries({ queryKey: ['paymentFees', method] });
        },
    });
}

/* =======================
   UPDATE GENERAL SETTINGS
======================= */

export function useUpdateSettings() {
    const { toast } = useToast();
    const t = useTranslations('translations');
    const queryClient = useQueryClient();

    return useMutation<
        ISettingsResponse,
        Error,
        Partial<{
            default_hotel_provider: HotelProvider;
            default_flight_provider: FlightProvider;
        }>
    >({
        mutationFn: async (payload) => {
            const resp = await settingsApi.updateAllSettings(payload);
            return resp.data;
        },
        onSuccess: () => {
            toast({ variant: 'success', description: t('common.message.item_updated') });
            queryClient.invalidateQueries({ queryKey: ['settings'] });
        },
    });
}
