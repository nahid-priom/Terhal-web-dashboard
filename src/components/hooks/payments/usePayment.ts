import { useState } from 'react';

import type {
  IUserSchema,
} from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

export interface PaymentListDataSchema {
  id: string;
  username: string;
  email: string;
  agencyName: string;
  role: string;
  status: string;
  avatar: string;
  createdAt: string;
  offerCount: number;
}

export interface IGetPaymentListResp {
  data: PaymentListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export const usePayment = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [payments, setPayments] = useState<IGetPaymentListResp['data']>([]);
  const [meta, setMeta] = useState<IGetPaymentListResp['meta']>({
    page: 1,
    take: 10,
    itemCount: 0,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const [payment, setPayment] = useState<IUserSchema | undefined>(undefined);
  const users = new Users(axiosInstance);

  const getPayments = async ({
    page = 1,
    take = 10,
    searchTerm = '',
  }: {
    page?: number;
    take?: number;
    searchTerm?: string;
  }) => {
    try {
      setLoading(true);
      const body: any = {
        pagination: { page, take },
        filters: [{ field: 'role', operation: 'equal', value: 'agency' }],
      };
      if (searchTerm) {
        body.searchTerm = searchTerm;
      }
      const resp = await users.getUserList(body);
      setPayments(resp.data.data);
      setMeta(resp.data.meta); // Store the `meta` data for pagination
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

  const getPayment = async (id: string) => {
    try {
      setLoading(true);
      const resp = await users.getUserById(id);
      setPayment(resp.data.data);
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
    loading,
    getPayments,
    payments,
    getPayment,
    payment,
    meta,
  };
};
