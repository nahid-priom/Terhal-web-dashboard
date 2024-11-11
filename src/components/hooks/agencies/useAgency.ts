import { useState } from 'react';

import type {
  IAgencySchema,
  ICreateUser,
  IGetAgencySchema,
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
  const [agency, setAgency] = useState<IAgencySchema | undefined>(undefined);
  const users = new Users(axiosInstance);

  const onCreateAgency = async (data: ICreateUser) => {
    try {
      setLoading(true);
      await users.createUser(data);
      toast({
        description: 'Agency is created.',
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

  const getAgencies = async ({
    page = 1,
    take = 10,
  }: {
    page?: number;
    take?: number;
  }) => {
    try {
      setLoading(true);
      const resp = await users.getUserList({
        pagination: { page, take },
        filters: [{ field: 'role', operation: 'equal', value: 'agency' }],
      });
      setAgencies(resp.data.data);
      setMeta(resp.data.meta); // Store the `meta` data for pagination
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

  const getAgency = async (id: string) => {
    try {
      setLoading(true);
      const resp = await users.getUserList({
        pagination: { page: 1, take: 10 },
        filters: [{ field: 'id', operation: 'equal', value: id }],
      });
      setAgency(resp.data.data[0]);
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

  const onUpdateAgency = async (id: string, data: Partial<ICreateUser>) => {
    try {
      setLoading(true);
      await users.updateAgency(id, data);
      toast({
        description: 'Agency is updated.',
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

  const removeAgency = async (id: string) => {
    try {
      setLoading(true);
      await users.removeAgency(id);
      toast({
        description: 'Agency is removed.',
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
  };
};
