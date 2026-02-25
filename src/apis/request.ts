import type { AxiosInstance } from 'axios';

import type { ICreateOffer, ICreateOfferResp } from '@/apis/offers';

export interface IRequest {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface IRequestDetail {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface IGetRequestById {
  data: IRequestSchema;
  message: string;
}

export interface LocationDetails {
  id: string;
  label: string;
  labelAr: string;
  code: string;
  country: CountryDetails;
}

export interface CountryDetails {
  id: string;
  label: string;
  labelAr: string;
  code: string;
}

/** Supports v2 API: childrenAges for age of each child */
export interface Travelers {
  id: string;
  adult: number;
  children: number;
  infant: number;
  childrenAges?: number[];
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatar: { filePath?: string } | null;
  email: string;
  phone: string;
  status: string;
  nationality: {
    nationality: string;
    nationalityAr: string;
  };
}

/** v2: accommodationType can be array (Hotel, Resort, Apartment) */
export interface AccommodationPreferences {
  hotelStar?: string;
  accommodationType?: string | string[];
  roomPreferences?: string[];
  locationPreferences?: string[];
  hotelRating?: string;
}

/** v2 API flight preferences */
export interface FlightPreferences {
  flightTypes?: string[];
  departureTimes?: string[];
  ticketClass?: string[];
}

export interface IRequestSchema {
  id: string;
  requestId?: string;
  from: LocationDetails;
  to: LocationDetails;
  roundTrip: boolean;
  offerType: string;
  dateOption: string;
  month: any;
  year?: number;
  durationInDays: any;
  startDate: string;
  endDate: string;
  endBudget?: number;
  startBudget?: number;
  travelers: Travelers;
  description: string;
  status: string;
  user: User;
  accommodationPreferences?: AccommodationPreferences | null;
  flightPreferences?: FlightPreferences | null;
  createdAt: string;
  updatedAt?: string;
  latestResponseUpdatedAt?: string;
  expireDate: string;
  responseCount: number;
  latestResponseExpireDuration?: string;
  needsESim: boolean;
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
    return this.axiosInstance.get<IGetRequestById>(`/requests/${id}`);
  }

  /** v2 API: rich request with accommodationPreferences & flightPreferences */
  async getDetailV2(id: string) {
    return this.axiosInstance.get<IGetRequestById>(`/v2/requests/${id}`);
  }

  async getResponses(id: string) {
    return this.axiosInstance.get<{ data: [] }>(`/requests/${id}/response`);
  }

  async update(id: string, payload: Partial<ICreateOffer>) {
    return this.axiosInstance.patch<IRequest>(`/requests/${id}`, payload);
  }

  async getList(payload: IRequestListPayload) {
    return this.axiosInstance.post<{ data: []; meta: any }>(
      '/requests/list',
      payload,
    );
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/requests/${id}`);
  }

  async getESimList(payload: IRequestListPayload) {
    return this.axiosInstance.post<{ data: []; meta: any }>(
      '/requests/esim/list',
      payload,
    );
  }
}
