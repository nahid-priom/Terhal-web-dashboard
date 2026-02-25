import type { AxiosInstance } from 'axios';
import { IImage } from './invoices';

export interface ICreateOffer {
  name: string;
  price: {
    adult: number;
    children: number;
    infant: number;
  };
  quantity?: number;
  from?: string;
  to: string;
  startDate: any;
  endDate: any;
  expireDuration: number;
  totalPrice: number;
  description: any;
  offerType: any;
  agency?: string;
  isRefundable?: boolean;
  category?: string[];
  images: string[];
  status: 'active' | 'deactive' | 'soldOut';
  servicesIncluded: any;
  request: any;

}

export interface ICreateOfferResp {
  data: {
    name: string;
    price: {
      adult: number;
      children: number;
      infant: number;
    };
    quantity?: number;
    from: string;
    to: string;
    startDate: any;
    endDate: any;
    expireDuration: number;
    totalPrice: number;
    description: any;
    offerType: any;
    agency?: string;
    categories?: string[];
    images: string[];
    status: 'active' | 'deactive' | 'soldOut';
    servicesIncluded: any;
    request: any;

    /**  New optional keys */
    availableRoomTypes?: string[];
    roomAvailability?: Record<string, number>;
  };
  message: string;
}

export interface IOfferSchema {
  id: string;
  name: string;
  price: {
    id: string;
    adult: number;
    children: number;
    infant: number;
  };
  from: string;
  to: string;
  categories: string[];
  agency: string;
  startDate: string;
  endDate: string;
  images: string[];
  imagesId: string[];
  status: 'active' | 'deactive' | 'soldOut';
  createdAt: string;

  /**  New optional keys */
  availableRoomTypes?: string[];
  roomAvailability?: Record<string, number>;
}

export interface ICreateOfferResp extends IOfferSchema {
  agency: string;

  /**  New optional keys */
  availableRoomTypes?: string[];
  roomAvailability?: Record<string, number>;
}

export interface IOfferDetail {
  id: string;
  offerId?: string;
  name?: string;
  request?: string;
  nameAr?: string;
  description?: string;
  expireDuration?: number;
  totalPrice?: number;
  quantity?: number;
  flags?: string[];
  roundTrip?: boolean;
  price: {
    id: string;
    adult: number;
    children: number;
    infant: number;
  };
  note?:string,
  notes?:string,
  notesAr?:string,
  from: {
    id: string;
    label: string;
    code: string;
    labelAr: string;
    isActive?: boolean;
    country: {
      id: string;
      label: string;
      labelAr: string;
    };
  };
  to: {
    id: string;
    label: string;
    code: string;
    labelAr: string;
    isActive?: boolean;
    country: {
      id: string;
      label: string;
      labelAr: string;
    };
  };
  /** Hotel city: id string or full object from v2 (for hotelOnly / fullPackage). */
  hotelCity?: string | {
    id: string;
    label?: string;
    labelAr?: string;
    code?: string;
    country?: { id: string; label?: string; labelAr?: string; code?: string };
  };
  /** Hotel city display label from backend (e.g. "City, Country"). */
  hotelCityLabel?: string;
  personsCount?: number;
  startDate: Date;
  expiredDate?: Date;
  endDate: Date;
  images: string[];
  videos: string[];
  imagesId: string[];
  status: 'active' | 'deactive' | 'soldOut'|'pending'|'expired';
  createdAt: string;
  offerType: string;
  agency: {
    id: string;
    username: string;
    email: string;
    agencyName: string;
    role: string;
    status: string;
    avatar: string;
    whatsappPhone: string;
    createdAt: string;
  };

  category: Array<{
    id: string;
    nameAr: string;
    nameEn: string;
    icon: string;
    createdAt: string;
    updatedAt: string;
  }>;

  servicesIncluded: {
    flights: Array<any>;
    activities: Array<string>;
    hotel: {
      data: any;
      rooms?: any[];
      room?: any[];
    availableRoomTypes?: string[];
    roomAvailability?: Record<string, number>;
    };
  };
}

export interface IGetOfferById {
  data: IOfferDetail;
  message: string;

  /**  New optional keys */
  availableRoomTypes?: string[];
  roomAvailability?: Record<string, number>;
}

interface IOfferListPayload {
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

  /**  New optional keys */
  availableRoomTypes?: string[];
  roomAvailability?: Record<string, number>;
}

export default class Offers {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async create(payload: ICreateOffer) {
    return this.axiosInstance.post<ICreateOfferResp>('/offers', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IGetOfferById>(`/offers/${id}`);
  }

  /** GET /v2/offers/:id — use for panel offer detail and edit (returns hotelCity, etc.). */
  async getDetailV2(id: string) {
    return this.axiosInstance.get<IGetOfferById>(`/v2/offers/${id}`);
  }

  async update(id: string, payload: Partial<ICreateOffer>) {
    return this.axiosInstance.put<ICreateOfferResp>(`/offers/${id}`, payload);
  }

  /** PUT /v2/offers/:id — use for panel offer edit. Payload: ids only (from, to, hotelCity, images, videos, category, agency, servicesIncluded.hotel.data). */
  async updateV2(id: string, payload: Record<string, unknown>) {
    return this.axiosInstance.put<{ data: IOfferDetail }>(`/v2/offers/${id}`, payload);
  }
  async updateStatus(id: string, payload: Partial<ICreateOffer>) {
    return this.axiosInstance.patch<ICreateOfferResp>(`/offers/${id}/status`, payload);
  }

  async updateFlag(id: string, payload: any) {
    return this.axiosInstance.patch<any>(`/offers/${id}/flag`, payload);
  }

  async getList(payload: IOfferListPayload) {
    return this.axiosInstance.post<{
      length: number;
      data: IOfferDetail[];
      meta: any;
    }>('/offers/list', payload);
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/offers/${id}`);
  }
}
