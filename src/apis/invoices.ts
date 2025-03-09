import type { AxiosInstance } from 'axios';

export interface IInvoiceSchema {
  id: string;
  amount: number;
  currency: string;
  status: string;
  gatewayInvoiceId: string;
  paymentUrl: string;
}

export interface IInvoice {
  id: string;
  user: {
    id: string;
    username: string;
    email: string;
    agencyName: string;
    role: string;
    password: string;
    status: string;
    avatar: IImage;
    banner: IImage;
    description: string;
    firstName: string;
    lastName: string;
    phone: string;
    isOnline: boolean;
    isConnected: boolean;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    passport: IPassport;
  };
  amount: number;
  invoiceId: any;
  currency: string;
  status: string;
  gateway: string;
  travelers: {
    id: string;
    adult: number;
    children: number;
    infant: number;
  };
  offer: {
    id: string;
    name: string;
    price: {
      id: string;
      adult: number;
      children: number;
      infant: number;
    };
    from: IImage;
    to: IImage;
    category: IImage;
    startDate: string;
    endDate: string;
    images: IImage[];
    imagesId: string[];
    agency: IAgency;
    servicesIncluded: {
      id: string;
      flights: any[];
      activities: any[];
      hotel: {
        data: IImage;
        roomType: string;
      };
    };
    offerType: string;
    status: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  request: any | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  agency: IAgency;
}

export interface IImage {
  id: string;
  buffer: Record<string, number>;
}

export interface IPassport {
  birthDate: string;
  expirationDate: string;
  fullName: string;
  passportNumber: string;
}
export interface IAgency {
  agencyName: string;
}
export interface ICreateInvoice {
  id: string;
  amount: number;
  currency: string;
  status: string;
  gatewayInvoiceId: string;
  paymentUrl: string;
}

export interface ICreateInvoiceResp {
  data: {
    name: string;
  };
  message: string;
}

export interface IInvoiceSchema {
  id: string;
  amount: number;
  currency: string;
  status: string;
  gatewayInvoiceId: string;
  paymentUrl: string;
}

export interface ICreateInvoiceResp extends IInvoiceSchema {
  name: string;
}

export interface IInvoiceDetail {
  id: string;
  invoiceId: string;
  user: {
    id: string;
    username: string;
    fullname: string;
    email: string;
    agencyName: string;
    role: string;
    password: string;
    status: string;
    avatar: IImage;
    banner: IImage;
    description: string;
    firstName: string;
    lastName: string;
    phone: string;
    isOnline: boolean;
    isConnected: boolean;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    passport: IPassport;
  };
  amount: number;
  paymentMethod: number;
  currency: string;
  status: string;
  gateway: string;
  travelers: {
    id: string;
    adult: number;
    children: number;
    infant: number;
  };
  offer: {
    id: string;
    name: string;
    price: {
      id: string;
      adult: number;
      children: number;
      infant: number;
    };
    from: IImage;
    to: IImage;
    category: IImage;
    startDate: string;
    endDate: string;
    images: IImage[];
    imagesId: string[];
    agency: IImage;
    servicesIncluded: {
      id: string;
      flights: any[];
      activities: any[];
      hotel: {
        data: IImage;
        roomType: string;
      };
    };
    offerType: string;
    status: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  request: any | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  agency: IAgency;
}

export interface IGetInvoiceById {
  data: IInvoiceDetail;
  message: string;
}

interface IInvoiceListPayload {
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

interface IInvoiceStatus {
  invoiceId: string;
  gateway: string;
}

export interface IInvoiceGetStatus {
  invoiceId: string;
  gateway: string;
}

export default class Invoices {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async create(payload: ICreateInvoice) {
    return this.axiosInstance.post<ICreateInvoiceResp>('/invoices', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IInvoiceDetail>(`/invoices/${id}`);
  }

  async update(id: string, payload: Partial<ICreateInvoice>) {
    return this.axiosInstance.patch<ICreateInvoiceResp>(`/invoices/${id}`, payload);
  }

  async getList(payload: IInvoiceListPayload) {
    return this.axiosInstance.post<{
      length: number;
      data: IInvoice[];
      meta: any;
    }>(
      '/invoices/list',
      payload,
    );
  }

  async getStatusList(payload: IInvoiceStatus) {
    return this.axiosInstance.post(
      '/invoices/get-status',
      payload,
    );
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/invoices/${id}`);
  }
}
