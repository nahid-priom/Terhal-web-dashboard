import type { AxiosInstance } from 'axios';

export interface IEmployee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: 'active' | 'deactivated' | string;
  agency?: Record<string, unknown> | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICreateEmployee {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  status?: 'active' | 'deactivated' | string;
  agency?: string;
}

export interface IEmployeeListPayload {
  pagination?: {
    page: number;
    take: number;
    all?: boolean;
  };
  filters?: Array<{
    field: string;
    operation: string;
    value: unknown;
  }>;
  searchTerm?: string;
  sort?: {
    sortBy: string;
    order: 'ASC' | 'DESC';
  };
}

export interface IEmployeeListResponse {
  data: IEmployee[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export default class EmployeesApi {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async create(payload: ICreateEmployee) {
    return this.axiosInstance.post<IEmployee>('/users/employees', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IEmployee>(`/users/employees/${id}`);
  }

  async update(id: string, payload: Partial<ICreateEmployee>) {
    return this.axiosInstance.put<IEmployee>(`/users/employees/${id}`, payload);
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/users/employees/${id}`);
  }

  async getList(payload: IEmployeeListPayload) {
    return this.axiosInstance.post<IEmployeeListResponse>(
      '/users/employees/list',
      payload,
    );
  }
}


