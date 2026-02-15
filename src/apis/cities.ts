import type { AxiosInstance } from 'axios';

export interface ICity {
  id: string;
  label: string;
  labelAr: string;
  labelFr?: string;
  code: string;
  isActive?: boolean;
  country: {
    id: string;
    label: string;
    labelAr: string;
  };
  isVisible?:boolean
}

export interface ICreateCityPayload {
  label: string;
  labelAr: string;
  country: string;
  code: string;
  isActive?: boolean;
}

export interface ICityResp {
  data: ICity;
  message: string;
}

export interface IGetCityListPayload {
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

export interface IGetCityListResp {
  data: ICity[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}
export default class Cities {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }


  /** GET public cities (From/To dropdowns). */
  async getCityList(search?: string) {
    const url = search
      ? `/location/public/cities?search=${encodeURIComponent(search)}`
      : '/location/public/cities';
    return this.axiosInstance.get<{ data: ICity[] }>(url);
  }

  /** POST cities list with search (admin cities table). */
  async getCitiesList(payload: IGetCityListPayload) {
    return this.axiosInstance.post<IGetCityListResp>('/location/cities/list', payload);
  }

  async getCityById(id: string) {
    return this.axiosInstance.get<ICityResp>(`/location/cities/${id}`);
  }

  async createCity(payload: ICreateCityPayload) {
    return this.axiosInstance.post<ICityResp>('/location/cities', payload);
  }

  async updateCity(id: string, payload: Partial<ICreateCityPayload>) {
    return this.axiosInstance.put<ICityResp>(`/admin/location/cities/${id}`, payload);
  }
}
