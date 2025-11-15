import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { ICreateOffer, IOfferDetail } from '@/apis/offers';
import Offers from '@/apis/offers';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

import { useToast } from '../common/use-toast';

export const usePublicOffers = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [offers, setOffers] = useState<IOfferDetail[]>([]);
  const [offer, setOffer] = useState<IOfferDetail | null>(null);
  const [meta, setMeta] = useState({
    page: 1,
    take: 10,
    itemCount: 0,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const offersService = new Offers(axiosInstance);
  const a = useTranslations('translations');

  const createOffer = async (data: ICreateOffer) => {
    try {
      setLoading(true);
      await offersService.create(data);
      toast({
        variant: 'success',
        description: a('common.message.item_created'),
      });
    }
    catch (error: any) {
      console.error(error);
      toast({
        variant: 'error',
        type: 'foreground',
        description: error.message,
      });
    }
    finally {
      setLoading(false);
    }
  };

  const getOfferById = async (offerId: any) => {
    try {
      setLoading(true);
      const resp = await offersService.getDetail(offerId);
      const offerData = extractData<IOfferDetail>(resp);
      setOffer(offerData);
    }
    catch (error: any) {
      toast({
        variant: 'error',
        type: 'foreground',
        description: error.response?.data?.message || error.message || 'An error occurred',
      });
    }
    finally {
      setLoading(false);
    }
  };

  const updateOffer = async (id: string, data: Partial<ICreateOffer>) => {
    try {
      setLoading(true);
      await offersService.update(id, data);
      toast({
        variant: 'success',
        description: a('common.message.item_updated'),
      });
      await getOfferById(id);
    }
    catch (error: any) {
      console.error(error);
      toast({
        variant: 'error',
        type: 'foreground',
        description: error.message,
      });
    }
    finally {
      setLoading(false);
    }
  };

  const deleteOffer = async (offerId: string) => {
    try {
      setLoading(true);
      await offersService.remove(offerId);
      toast({
        variant: 'success',
        description: a('common.message.item_removed'),
      });
    }
    catch (error: any) {
      console.error(error);
      toast({
        variant: 'error',
        type: 'foreground',
        description: error.message,
      });
    }
    finally {
      setLoading(false);
    }
  };

  const getOffers = async ({
    page = 1,
    take = 10,
    searchTerm = '',
    infinite = false,
    category = '',
    categories = [],
    agency = '',
    status = '',
    fromDate = null, // Single date for filtering
    toDate = null, // Single date for filtering
    country=''
  }: {
    page?: number;
    take?: number;
    searchTerm?: string;
    category?: string; // deprecated
    categories?: string[];
    agency?: string;
    status?: string;
    infinite?: boolean;
    fromDate?: Date | null;
    toDate?: Date | null;
    country?: string;
  }) => {
    try {
      setLoading(true);
      const body: any = {
        pagination: { page, take },
        filters: [],
      };
      if (searchTerm) {
        body.searchTerm = searchTerm;
      }
      if (categories && categories.length > 0) {
        body.filters.push({ field: 'categories', operation: 'in', value: categories });
      } else if (category) {
        body.filters.push({ field: 'categories', operation: 'in', value: [category] });
      }
      if (agency) {
        body.filters.push({ field: 'agency', operation: 'equal', value: agency });
      }
      if (country) {
        body.filters.push({ field: "destinationCountry", operation: "equal",  value:country })
      }
      if (status) {
        body.filters.push({ field: 'status', operation: 'equal', value: status });
      }
      if (fromDate && toDate) {
        const startOfDay = new Date(fromDate);
        const endOfDay = new Date(toDate);

        body.filters.push({
          field: 'startDate',
          operation: 'range',
          value: [startOfDay.toISOString(), endOfDay.toISOString()],
        });
      }
      const resp = await offersService.getList(body);
      if (infinite) {
        setOffers([...offers, ...resp.data.data]);
      }
      else {
        setOffers(resp.data.data);
      }
      setMeta(resp.data?.meta);
    }
    catch (error: any) {
      console.error(error);
      // Don't show toast for 401 (unauthorized) errors
      if (error.response?.status !== 401) {
        toast({
          variant: 'error',
          type: 'foreground',
          description: error.message,
        });
      }
    }
    finally {
      setLoading(false);
    }
  };

  return {
    createOffer,
    loading,
    getOffers,
    offers,
    meta,
    getOfferById,
    offer,
    deleteOffer,
    updateOffer,
  };
};
