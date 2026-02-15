import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateOffer, ICreateOfferResp } from '@/apis/offers';
import Offers from '@/apis/offers';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const offersService = new Offers(axiosInstance);

export function useCreateOffer(page='new offer' ) {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICreateOfferResp, Error, ICreateOffer>({
    mutationFn: async (data: ICreateOffer): Promise<ICreateOfferResp> => {
      const isHotelBased =
        data.offerType === 'hotelOnly' || data.offerType === 'fullPackage';
      if (isHotelBased) {
        const hotelCity = data.hotelCity?.trim() || undefined;
        const v2Payload = { ...data, hotelCity };
        const response = await offersService.createV2(v2Payload);
        return response.data;
      }
      const { hotelCity: _omit, ...legacyPayload } = data;
      const response = await offersService.create(legacyPayload);
      return response.data;
    },
    onSuccess: () => {
      if(page =='new offer'){
        toast({
          variant: 'success',
          description: t('common.message.offer_created'),
        });
      }
          //  toast({ variant: 'success', description: 'Offer created successfully!' });
      queryClient.invalidateQueries({ queryKey: ['offer'] });
    },
  });
}
export function useTrackCreateOfferClick() {
  return useMutation<void, Error, void>({
    mutationFn: async () => {
      const today = new Date();

      const formattedDate = `${String(today.getDate()).padStart(2, '0')}-${String(
        today.getMonth() + 1
      ).padStart(2, '0')}-${today.getFullYear()}`;

      await axiosInstance.post('/analytics/offer-click', {
        clicked: true,
        date: formattedDate,
      });
    },
  });
}
