import { useTranslations } from 'next-intl';
import { useState } from 'react';

import EmployeesApi, {
  type ICreateEmployee,
  type IEmployee,
} from '@/apis/employees';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';
import Users from '@/apis/users';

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
  const [employees, setEmployees] = useState<IEmployee[]>([]);
  const [meta, setMeta] = useState<IGetUserListResp['meta']>({
    page: 1,
    take: 10,
    itemCount: 0,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const [employee, setEmployee] = useState<IEmployee | undefined>(undefined);
  const employeesApi = new EmployeesApi(axiosInstance);
  const usersApi = new Users(axiosInstance);
  const a = useTranslations('translations');

  const onCreateEmployee = async (data: ICreateEmployee) => {
    try {
      setLoading(true);
    const res =  await employeesApi.create(data);
    console.log({res})
    if(res?.data){

      toast({
        variant: 'success',
        description: 'Employee is created successfully',
      });
    }else{
       toast({
        variant: 'error',
        description: 'Employee with this credentials already exists',
      });
    }
      return res?.data?true:false;
    }
    catch (error: any) {
      // Extract and show backend validation errors (prefer detailed arrays)
      const extractMessages = (err: any): string[] => {
        const data = err?.response?.data;
        let msgs: string[] = [];
        if (Array.isArray(data?.errors)) msgs = data.errors;
        else if (Array.isArray(data?.errorMessages)) msgs = data.errorMessages;
        else if (Array.isArray(data?.validationErrors)) msgs = data.validationErrors;
        else if (Array.isArray(data?.message)) msgs = data.message;
        else if (Array.isArray(data)) msgs = data;
        else {
          // Try to find any array property with strings
          if (data && typeof data === 'object') {
            const firstArray = Object.values(data).find((v: any) => Array.isArray(v));
            if (Array.isArray(firstArray)) msgs = firstArray as string[];
          }
        }
        if (msgs.length > 0) return msgs;
        const maybeMsg = data?.message || err?.message;
        if (typeof maybeMsg === 'string') {
          // Hide backend i18n keys like message.ERRORS.VALIDATION_ERROR
          if (/^message\./.test(maybeMsg) || /VALIDATION_ERROR/i.test(maybeMsg)) {
            return ['Validation error'];
          }
          return [maybeMsg];
        }
        return ['An error occurred while creating the employee.'];
      };

      const messages: string[] = extractMessages(error);

      messages.forEach((m, idx) => {
        setTimeout(() => {
          toast({
            variant: 'error',
            type: 'foreground',
            description: m,
          });
        }, idx * 200);
      });

      // Rethrow so caller can prevent navigation
      throw error;
    }
    finally {
      setLoading(false);
    }
  };

  const getEmployees = async ({
    page = 1,
    take = 10,
    searchTerm = '',
    agencyId,
  }: {
    page?: number;
    take?: number;
    searchTerm?: string;
    agencyId?: string;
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
      if (agencyId) {
        body.filters.push({ field: 'agency', operation: 'equal', value: agencyId });
      }
      const resp = await employeesApi.getList(body);
      setEmployees(resp.data.data);
      setMeta(resp.data?.meta);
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
    setLoading(true);
    try {
      // Try employees endpoint first
      const resp = await employeesApi.getDetail(id);
      const detail = (resp as any)?.data?.data ?? (resp as any)?.data;
      if (detail) {
        setEmployee(detail as IEmployee);
        return;
      }
    } catch (primaryError: any) {
      // Fallback to generic users endpoint
      try {
        const userResp = await usersApi.getUserById(id);
        const user = (userResp as any)?.data?.data ?? (userResp as any)?.data;
        if (user) {
          const mapped: IEmployee = {
            id: user.id,
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email || '',
            phone: user.phone || '',
            status: (user.status as any) || 'active',
            agency: (user as any).agency ?? null,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          };
          setEmployee(mapped);
          return;
        }
      } catch (fallbackError: any) {
        console.error('Failed to fetch employee via both endpoints', primaryError, fallbackError);
        toast({
          variant: 'error',
          type: 'foreground',
          description: fallbackError?.message || primaryError?.message || 'Failed to load employee',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const onUpdateEmployee = async (id: string, data: Partial<ICreateEmployee>) => {
    try {
      setLoading(true);
      await employeesApi.update(id, data);
      toast({
        variant: 'success',
        description: a('common.message.item_updated'),
      });
    }
    catch (error: any) {
      const extractMessages = (err: any): string[] => {
        const data = err?.response?.data;
        let msgs: string[] = [];
        if (Array.isArray(data?.errors)) msgs = data.errors;
        else if (Array.isArray(data?.errorMessages)) msgs = data.errorMessages;
        else if (Array.isArray(data?.validationErrors)) msgs = data.validationErrors;
        else if (Array.isArray(data?.message)) msgs = data.message;
        else if (Array.isArray(data)) msgs = data;
        else {
          if (data && typeof data === 'object') {
            const firstArray = Object.values(data).find((v: any) => Array.isArray(v));
            if (Array.isArray(firstArray)) msgs = firstArray as string[];
          }
        }
        if (msgs.length > 0) return msgs;
        const maybeMsg = data?.message || err?.message;
        if (typeof maybeMsg === 'string') {
          if (/^message\./.test(maybeMsg) || /VALIDATION_ERROR/i.test(maybeMsg)) {
            return ['Validation error'];
          }
          return [maybeMsg];
        }
        return ['An error occurred while updating the employee.'];
      };

      const messages: string[] = extractMessages(error);

      messages.forEach((m, idx) => {
        setTimeout(() => {
          toast({
            variant: 'error',
            type: 'foreground',
            description: m,
          });
        }, idx * 200);
      });

      // Rethrow so caller can prevent navigation
      throw error;
    }
    finally {
      setLoading(false);
    }
  };

  const onRemoveEmployee = async (id: string) => {
    try {
      setLoading(true);
      await employeesApi.remove(id);
      toast({
        variant: 'success',
        description: a('common.message.item_removed'),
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
  return {
    onCreateEmployee,
    loading,
    getEmployees,
    employees,
    getEmployee,
    employee,
    meta,
    onUpdateEmployee,
    onRemoveEmployee,
  };
};
