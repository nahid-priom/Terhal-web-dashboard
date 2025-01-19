import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type {
  ICreateUser,
  IGetAgencySchema,
  IUserSchema,
} from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

export interface UserListDataSchema {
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

export interface IGetUserListResp {
  data: UserListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export const useAgency = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [agencies, setAgencies] = useState<IGetAgencySchema['data']>([]);
  const [meta, setMeta] = useState<IGetUserListResp['meta']>({
    page: 1,
    take: 10,
    itemCount: 0,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const [agency, setAgency] = useState<IUserSchema | undefined>(undefined);
  const users = new Users(axiosInstance);
  const a = useTranslations('translations');

  const onCreateAgency = async (data: ICreateUser) => {
    try {
      setLoading(true);
      await users.createUser(data);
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

  const getAgencies = async ({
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
      setAgencies(resp.data.data);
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

  const getAgency = async (id: string) => {
    try {
      setLoading(true);
      const resp = await users.getUserById(id);
      setAgency(resp.data.data);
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
  const getPublicAgencyById = async (id: string) => {
    try {
      setLoading(true);
      const resp = await users.getPublicUserById(id);
      setAgency(resp.data.data);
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

  const onUpdateAgency = async (id: string, data: Partial<ICreateUser>) => {
    try {
      setLoading(true);
      await users.updateAgency(id, data);
      toast({
        variant: 'success',
        description: a('common.message.item_updated'),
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

  const removeAgency = async (id: string) => {
    try {
      setLoading(true);
      await users.removeAgency(id);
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

  return {
    onCreateAgency,
    loading,
    getAgencies,
    agencies,
    removeAgency,
    onUpdateAgency,
    getAgency,
    agency,
    meta,
    getPublicAgencyById,
  };
};
