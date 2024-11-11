import type { AxiosInstance } from 'axios';

export interface ICreateOffer {
  name: string;
  price: {
    adult: number;
    children: number;
    infant: number;
  };
  from: string;
  to: string;
  startDate: Date;
  endDate: Date;
  agency?: string;
  images: string[];
  status: 'active' | 'deactive';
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
  category: string;
  startDate: string;
  endDate: string;
  images: string[];
  imagesId: string[];
  status: 'active' | 'deactive';
  createdAt: string;
}

export interface ICreateOfferResp extends IOfferSchema {
  agency: string;
}

export interface IOfferDetail extends IOfferSchema {
  agency: {
    id: string;
    username: string;
    email: string;
    agencyName: string;
    role: string;
    status: string;
    avatar: string;
    createdAt: string;
  };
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
    return this.axiosInstance.get<IOfferDetail>(`/offers/${id}`);
  }

  async update(id: string, payload: Partial<ICreateOffer>) {
    return this.axiosInstance.patch<ICreateOfferResp>(`/offers/${id}`, payload);
  }

  async getList(payload: IOfferListPayload) {
    return this.axiosInstance.post<{ data: IOfferDetail[];meta: any }>(
      '/offers/list',
      payload,
    );
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/offers/${id}`);
  }
}
