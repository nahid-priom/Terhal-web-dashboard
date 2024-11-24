import { useState } from 'react';

import type { ICreateOffer, IOfferDetail } from '@/apis/offers';
import Offers from '@/apis/offers';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

export const useOffers = () => {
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

  const createOffer = async (data: ICreateOffer) => {
    try {
      setLoading(true);
      await offersService.create(data);
      toast({
        description: 'Offer is created.',
      });
    }
    catch (error: any) {
      console.error(error);
      toast({
        type: 'foreground',
        description: error.message,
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
        description: 'Offer updated.',
      });
      await getOfferById(id);
    }
    catch (error: any) {
      console.error(error);
      toast({
        type: 'foreground',
        description: error.message,
      });
    }
    finally {
      setLoading(false);
    }
  };

  const getOfferById = async (offerId: string) => {
    try {
      setLoading(true);
      const resp = await offersService.getDetail(offerId);
      // toast({
      // 	description: "Agency is created.",
      // });
      setOffer(resp.data);
    }
    catch (error: any) {
      console.error(error);
      toast({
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
        description: 'Offer removed.',
      });
    }
    catch (error: any) {
      console.error(error);
      toast({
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
    agency = '',
    filterDate = null, // Single date for filtering
  }: {
    page?: number;
    take?: number;
    searchTerm?: string;
    category?: string;
    agency?: string;
    infinite?: boolean;
    filterDate?: Date | null;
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
      if (category) {
        body.filters.push({ field: 'category', operation: 'equal', value: category });
      }
      if (agency) {
        body.filters.push({ field: 'agency', operation: 'equal', value: agency });
      }
      if (filterDate) {
        const startOfDay = new Date(filterDate);
        startOfDay.setHours(0, 0, 0, 0); // Set to 00:00:00
        const endOfDay = new Date(filterDate);
        endOfDay.setHours(23, 59, 59, 999); // Set to 23:59:59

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
      setMeta(resp.data.meta);
    }
    catch (error: any) {
      console.error(error);
      toast({
        type: 'foreground',
        description: error.message,
      });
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
