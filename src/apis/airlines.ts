import type { AxiosInstance } from 'axios';

export interface IAirline {
  id: string;
  name: string;
  nameAr?: string;
  code?: string;
  iataCode?: string;
  icaoCode?: string;
  isActive: boolean;
  logo?: any;
  avatar?: any;
  createdAt?: string;
  updatedAt?: string;
}

export interface IAirlineListPayload {
  pagination: { page: number; take?: number; all?: boolean };
  filters?: Array<{ field: string; operation: string; value: string | boolean }>;
  sort?: { sortBy: string; order: 'ASC' | 'DESC' };
  searchTerm?: string;
}

export interface IAirlineListResponse {
  length: number;
  data: IAirline[];
  meta: {
    page: number;
    take?: number;
    itemCount?: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export default class AirlinesApi {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getList(payload: IAirlineListPayload) {
    return this.axiosInstance.post<IAirlineListResponse>('/airlines/list', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IAirline>(`/airlines/${id}`);
  }

  async update(id: string, payload: Partial<IAirline>) {
    return this.axiosInstance.put<IAirline>(`/airlines/${id}`, payload);
  }

  async updateLogo(id: string, formData: FormData) {
    return this.axiosInstance.put<IAirline>(`/airlines/${id}/logo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }
}


