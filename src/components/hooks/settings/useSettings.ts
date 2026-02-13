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

/** API base URL (env with fallback, no trailing slash) */
function getApiBaseUrl(): string {
    return (process.env.NEXT_PUBLIC_API_URL ?? 'https://develop-api.terhal.app').replace(/\/+$/, '');
}

/** Build full URL for payment methods endpoint */
function getPaymentMethodsEndpointUrl(): string {
    return `${getApiBaseUrl()}/invoices/admin/fees/upayments/cc`;
}

/** GET: method -> path segment. Apple Pay Knet uses .../knet. */
function getPaymentFeesGetPathSegment(method: PaymentMethod): string {
    return method === 'applepay-knet' ? 'knet' : method;
}

/** Full URL for payment fees GET (non-v2). */
function getPaymentFeesGetUrl(method: PaymentMethod): string {
    const segment = getPaymentFeesGetPathSegment(method);
    return `${getApiBaseUrl()}/invoices/admin/fees/upayments/${segment}`;
}

/** PUT: method -> path segment. Apple Pay Knet uses .../knet. */
function getPaymentFeesPutPathSegment(method: PaymentMethod): string {
    return method === 'applepay-knet' ? 'knet' : method;
}

/** Full URL for payment fees PUT (v2). */
function getPaymentFeesPutUrl(method: PaymentMethod): string {
    const segment = getPaymentFeesPutPathSegment(method);
    return `${getApiBaseUrl()}/v2/invoices/admin/fees/upayments/${segment}`;
}

function mapPaymentMethodOption(item: PaymentMethodOptionApi): PaymentMethodOption {
    const value = item.value ?? item.id ?? '';
    const label = item.label ?? item.name ?? value;
    return { value, label };
}

/** Fetches payment method options from API. No fallback; returns only what API returns. */
export async function getPaymentMethods(): Promise<PaymentMethodOption[]> {
    const url = getPaymentMethodsEndpointUrl();
    const resp = await axiosInstance.get<PaymentMethodOptionApi[] | { methods?: PaymentMethodOptionApi[]; data?: PaymentMethodOptionApi[] }>(url);
    const raw = resp.data;
    const list = Array.isArray(raw) ? raw : raw?.methods ?? raw?.data ?? [];
    return (Array.isArray(list) ? list : []).map(mapPaymentMethodOption).filter((o) => o.value);
}

export function usePaymentMethodOptions() {
    return useQuery<PaymentMethodOption[], Error>({
        queryKey: ['paymentMethodOptions'],
        queryFn: getPaymentMethods,
    });
}

/* =======================
   PAYMENT FEES (GENERIC)
======================= */

export function usePaymentFees(method: PaymentMethod) {
    return useQuery<PaymentFeePayload, Error>({
        queryKey: ['paymentFees', method],
        queryFn: async () => {
            const url = getPaymentFeesGetUrl(method);
            const resp = await axiosInstance.get<PaymentFeePayload>(url);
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
            const url = getPaymentFeesPutUrl(method);
            const resp = await axiosInstance.put(url, payload);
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
