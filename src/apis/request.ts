import type { AxiosInstance } from 'axios';

import type { ICreateOffer, ICreateOfferResp, IOfferDetail } from '@/apis/offers';

export interface IRequest {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

interface LocationDetails {
  id: string;
  label: string;
  labelAr: string;
  code: string;
  country: CountryDetails;
}

interface CountryDetails {
  id: string;
  label: string;
  labelAr: string;
  code: string;
}

interface Travelers {
  id: string;
  adult: number;
  children: number;
  infant: number;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatar: any;
}

export interface IRequestSchema {
  id: string;
  from: LocationDetails;
  to: LocationDetails;
  roundTrip: boolean;
  offerType: string;
  startDate: string;
  endDate: string;
  travelers: Travelers;
  description: string;
  status: string;
  user: User;
  createdAt: string;
}

interface IRequestListPayload {
  pagination?: {
    page: number;
    take: number;
  };
  filters?: [
    {
      field: string;
      operation: string;
      value: string;
    },
  ];
}

export default class Requests {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async create(payload: IRequest) {
    return this.axiosInstance.post<ICreateOfferResp>('/requests', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IRequest>(`/requests/${id}`);
  }

  async getResponses(id: string) {
    return this.axiosInstance.get<IOfferDetail[]>(`/requests/${id}/response`);
  }

  async update(id: string, payload: Partial<ICreateOffer>) {
    return this.axiosInstance.patch<IRequest>(`/requests/${id}`, payload);
  }

  async getList(payload: IRequestListPayload) {
    return this.axiosInstance.post<{ data: IRequest[];meta: any }>(
      '/requests/list',
      payload,
    );
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/requests/${id}`);
  }
}
