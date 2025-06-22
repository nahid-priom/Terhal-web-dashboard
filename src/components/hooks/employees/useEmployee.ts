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
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  status: string;
  avatar: {
    filePath: string;
  };
  createdAt: string;
  offerCount: number;
  latestSubscriptionStatus: string;
  nationality?: {
    name: string;
  };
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

export const useEmployee = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [employees, setEmployees] = useState<IGetAgencySchema['data']>([]);
  const [meta, setMeta] = useState<IGetUserListResp['meta']>({
    page: 1,
    take: 10,
    itemCount: 0,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const [employee, setEmployee] = useState<IUserSchema | undefined>(undefined);
  const users = new Users(axiosInstance);
  const a = useTranslations('translations');

  const onCreateEmployee = async (data: ICreateUser) => {
    try {
      setLoading(true);
      await users.createUser(data);
      toast({
        variant: 'success',
        description: a('common.message.item_created'),
      });
    }
    catch (error: any) {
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

  const getEmployees = async ({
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
      setEmployees(resp.data.data);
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

  const getEmployee = async (id: string) => {
    try {
      setLoading(true);
      const resp = await users.getUserById(id);
      setEmployee(resp.data.data);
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
  const getPublicEmployeeById = async (id: string) => {
    try {
      setLoading(true);
      const resp = await users.getPublicUserById(id);
      setEmployee(resp.data.data);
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
    onCreateEmployee,
    loading,
    getEmployees,
    employees,
    getEmployee,
    employee,
    meta,
    getPublicEmployeeById,
  };
};
