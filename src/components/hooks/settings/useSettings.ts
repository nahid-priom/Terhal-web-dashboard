import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import SettingsApi, { type FlightProvider, type HotelProvider, type ISettingsResponse } from '@/apis/settings';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const settingsApi = new SettingsApi(axiosInstance);

/* =======================
   TYPES
======================= */

export type PaymentMethod = 'cc' | 'knet' | 'applepay';

/** GET/PUT payload shape for payment fees API */
export interface PaymentFeePayload {
    feeType: 'percentage' | 'fixed';
    feeValue: number;
    isActive: boolean;
}

/** API response for GET /invoices/admin/fees/upayments/cc (payment method options) */
export interface PaymentMethodOptionApi {
    id?: string;
    value?: string;
    name?: string;
    label?: string;
}

export interface PaymentMethodOption {
    value: string;
    label: string;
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
   PAYMENT METHOD OPTIONS (DROPDOWN)
======================= */

function mapPaymentMethodOption(item: PaymentMethodOptionApi): PaymentMethodOption {
    const value = item.value ?? item.id ?? '';
    const label = item.label ?? item.name ?? value;
    return { value, label };
}

export function usePaymentMethodOptions() {
    return useQuery<PaymentMethodOption[], Error>({
        queryKey: ['paymentMethodOptions'],
        queryFn: async () => {
            const resp = await axiosInstance.get<PaymentMethodOptionApi[] | { methods?: PaymentMethodOptionApi[]; data?: PaymentMethodOptionApi[] }>(
                '/invoices/admin/fees/upayments/cc'
            );
            const raw = resp.data;
            const list = Array.isArray(raw) ? raw : raw?.methods ?? raw?.data ?? [];
            return (Array.isArray(list) ? list : []).map(mapPaymentMethodOption).filter((o) => o.value);
        },
    });
}

/* =======================
   PAYMENT FEES (GENERIC)
======================= */

export function usePaymentFees(method: PaymentMethod) {
    return useQuery<PaymentFeePayload, Error>({
        queryKey: ['paymentFees', method],
        queryFn: async () => {
            const resp = await axiosInstance.get<PaymentFeePayload>(
                `/v2/invoices/admin/fees/upayments/${method}`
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

    return useMutation<PaymentFeePayload, Error, PaymentFeePayload>({
        mutationFn: async (payload) => {
            const resp = await axiosInstance.put(
                `/v2/invoices/admin/fees/upayments/${method}`,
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
