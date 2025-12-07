import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import SettingsApi, { type FlightProvider, type HotelProvider, type ISettingsResponse } from '@/apis/settings';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const settingsApi = new SettingsApi(axiosInstance);

export function useSettings() {
  return useQuery<ISettingsResponse, Error>({
    queryKey: ['settings'],
    queryFn: async () => {
      const resp = await settingsApi.getAllSettings();
      return resp.data;
    },
  });
}

export function usePaymentFees() {
  return useQuery<any, Error>({
    queryKey: ['paymentFees'],
    queryFn: async () => {
      const resp = await axiosInstance.get("/invoices/admin/fees/upayments/cc");
      return resp.data;
    },
  });
}

export function useUpdatePaymentFees() {
  const { toast } = useToast();
  const t = useTranslations("translations");

  return useMutation<
    any,
    Error,
    { feeType: string; feeValue: number }
  >({
    mutationFn: async (payload) => {
      const resp = await axiosInstance.put(
        "/invoices/admin/fees/upayments/cc",
        payload
      );
      return resp.data;
    },
    onSuccess: () => {
      toast({ variant: "success", description: t("common.message.item_updated") });
    },
  });
}

export function useUpdateSettings() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ISettingsResponse, Error, Partial<{ default_hotel_provider: HotelProvider; default_flight_provider: FlightProvider }>>({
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



