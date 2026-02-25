import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import SettingsApi, { ISettingsData, type FlightProvider, type HotelProvider, type ISettingsResponse } from '@/apis/settings';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const settingsApi = new SettingsApi(axiosInstance);

/* =======================
   TYPES
======================= */

export type PaymentMethod = 'cc' | 'applepay' | 'knet' | 'applepay-knet';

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

/** Payload for adult age setting */
export interface AdultAgePayload {
    value: number;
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

export function useAge() {
    return useQuery<ISettingsData, Error>({
        queryKey: ['adult-age'],
        queryFn: async () => {
            const resp = await settingsApi.getAdultAge().then(res => res?.data);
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

/** Full URL for payment fees GET. Legacy methods use non-v2; Apple Pay KNET uses v2. */
function getPaymentFeesGetUrl(method: PaymentMethod): string {
    const base = getApiBaseUrl();
    if (method === 'applepay-knet') {
        return `${base}/v2/invoices/admin/fees/upayments/applepay-knet`;
    }
    return `${base}/invoices/admin/fees/upayments/${method}`;
}

/** Full URL for payment fees PUT (v2). KNET → .../knet, Apple Pay KNET → .../applepay-knet. */
function getPaymentFeesPutUrl(method: PaymentMethod): string {
    return `${getApiBaseUrl()}/v2/invoices/admin/fees/upayments/${method}`;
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
            // When KNET (or Apple Pay KNET) fee is 0, send 0.001 as type "fixed" (value) so backend has a minimum for correct fee calculation
            const isKnetLike = method === 'knet' || method === 'applepay-knet';
            const effectivePayload =
                isKnetLike && Number(payload.feeValue) === 0 && payload.feeType === 'percentage'
                    ? { ...payload, feeType: 'fixed' as const, feeValue: 0.001 }
                    : payload;
            const resp = await axiosInstance.put(url, effectivePayload);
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
   ADULT AGE SETTING
======================= */

export function useUpdateAdultAge() {
    const { toast } = useToast();
    const t = useTranslations('translations');
    const client = useQueryClient()

    return useMutation<void, Error, AdultAgePayload>({
        mutationFn: async (payload) => {
            const url = `${getApiBaseUrl()}/admin/allowed-child-age`;
            await axiosInstance.post(url, payload);
        },
        onSuccess: () => {
            toast({
                variant: 'success',
                description: t('common.message.item_updated'),
            });
            client.invalidateQueries({ queryKey: ["adult-age"] })
        },
        onError: () => {
            toast({
                variant: 'error',
                description: 'حدث خطأ . يرجى التحقق من الاتصال بالانترنت'
            });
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