import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { IOfferDetail } from '@/apis/offers';
import type { IRequest, IRequestSchema } from '@/apis/request';
import Requests from '@/apis/request';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export const useRequests = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [requests, setRequests] = useState<any[]>([]);
  const [request, setRequest] = useState<IRequestSchema | null>(null);
  const [responses, setResponses] = useState<IOfferDetail[]>([]);
  const [meta, setMeta] = useState({
    page: 1,
    take: 10,
    itemCount: 0,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const requestsService = new Requests(axiosInstance);
  const a = useTranslations('translations');

  const createRequest = async (data: IRequest) => {
    try {
      setLoading(true);
      await requestsService.create(data);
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

  const getRequestById = async (requestId: any) => {
    try {
      setLoading(true);
      const resp = await requestsService.getDetail(requestId);
      const requestData = extractData<IRequestSchema>(resp);
      setRequest(requestData);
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

  const getResponsesById = async (requestId: any) => {
    try {
      setLoading(true);
      const resp = await requestsService.getResponses(requestId);
      const requestData = extractData<IOfferDetail[]>(resp);
      setResponses(requestData);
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

  const updateRequest = async (id: string, data: Partial<IRequest>) => {
    try {
      setLoading(true);
      await requestsService.update(id, data);
      toast({
        variant: 'success',
        description: a('common.message.item_updated'),
      });
      await getRequestById(id);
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

  const deleteRequest = async (requestId: string) => {
    try {
      setLoading(true);
      await requestsService.remove(requestId);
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

  const getRequests = async ({
    page = 1,
    take = 10,
    searchTerm = '',
    infinite = false,
    fromDate = null, // Single date for filtering
    toDate = null, // Single date for filtering
    status = '',
  }: {
    page?: number;
    take?: number;
    searchTerm?: string;
    infinite?: boolean;
    fromDate?: Date | null;
    toDate?: Date | null;
    status?: string;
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
      if (fromDate && toDate) {
        const startOfDay = new Date(fromDate);
        const endOfDay = new Date(toDate);

        body.filters.push({
          field: 'startDate',
          operation: 'range',
          value: [startOfDay.toISOString(), endOfDay.toISOString()],
        });
      }
      if (status) {
        body.filters.push({
          field: 'status',
          operation: 'equal',
          value: status,
        });
      }
      const resp = await requestsService.getList(body);
      if (infinite) {
        setRequests([...requests, ...resp.data.data]);
      }
      else {
        setRequests(resp.data.data);
      }
      setMeta(resp.data.meta);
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

  return {
    createRequest,
    loading,
    getRequests,
    requests,
    meta,
    getRequestById,
    getResponsesById,
    responses,
    request,
    deleteRequest,
    updateRequest,
  };
};
