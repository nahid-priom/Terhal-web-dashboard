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
    isPhoneVerified?: boolean;
    preferredLang?: string;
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
      roundTrip: boolean;
    price: {
      id: string;
      adult: number;
      children: number;
      infant: number;
    };
    from: {
      id: string;
      label: string;
      labelAr: string;
      labelFr?: string;
      country: {
        id: string;
        label: string;
        labelAr: string;
        labelFr?: string;
        createdAt: string;
        updatedAt: string;
        __v: number;
        code: string;
      };
      createdAt: string;
      updatedAt: string;
      __v: number;
      code: string;
    };
    to: {
      id: string;
      label: string;
      labelAr: string;
      country: {
        id: string;
        label: string;
        labelAr: string;
        labelFr?: string;
        createdAt: string;
        updatedAt: string;
        __v: number;
        code: string;
      };
      code: string;
      createdAt: string;
      updatedAt: string;
      __v: number;
    };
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
    offerId?: string;
    request?: any;
    status: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    flags?: string[];
    categoryIconInfo?: IImage;
  };
  request: any | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  agency: IAgency;
  paymentMethod?: string;
  passports?: IPassport[];
  discountAmount?: number;
  finalAmount?: number;
  needsESim?: boolean;
  esimStatus?: string;
  gatewayInvoiceId?: string;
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
  nationality?: string | { name?: string; label?: string; nationality?: string; nationalityAr?: string };
  issueCountry?: string | { name?: string; label?: string };
}
export interface IAgency {
  avatar: any;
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
upaymentsPaymentMethod?: string;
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
  };
  passports: IPassport[];
  amount: number;
  paymentMethod: number;
  walletRail?: string;
 
  currency: string;
  status: string;
  gateway: string;
  gatewayInvoiceId?: string;
  discountAmount?: number;
  finalAmount?: number;
  travelers: {
    id: string;
    adult: number;
    children: number;
    infant: number;
  };
  offer: {
    id: string;
    name: string;
    nameAr?: string;
    price: {
      id: string;
      adult: number;
      children: number;
      infant: number;
    };
    from: {
      id: string;
      label: string;
      labelAr: string;
      labelFr?: string;
      country: {
        id: string;
        label: string;
        labelAr: string;
        labelFr?: string;
        createdAt: string;
        updatedAt: string;
        __v: number;
        code: string;
      };
      createdAt: string;
      updatedAt: string;
      __v: number;
      code: string;
    };
    to: {
      id: string;
      label: string;
      labelAr: string;
      country: {
        id: string;
        label: string;
        labelAr: string;
        labelFr?: string;
        createdAt: string;
        updatedAt: string;
        __v: number;
        code: string;
      };
      code: string;
      createdAt: string;
      updatedAt: string;
      __v: number;
    };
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
        room?: unknown;
        rooms?: unknown;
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
  tickets:IInvoiceTicket
}

export interface ITransaction {
  id: string;
  gatewayTransactionId: string;
  amount: number;
  status: string;
  invoice: {
    finalAmount: number;
  };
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

// ----- Tickets -----
export interface IInvoiceTicketFileMeta {
  id: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  filePath?: string;
}

export interface IInvoiceTicket {
  fileId: string;
  description: string;
  id?: string;
  file?: IInvoiceTicketFileMeta;
  createdAt?: string;
  updatedAt?: string;
   isSentWithWhatsapp?:boolean;
  isSentWithEmail?:boolean;
}

export type IInvoiceTicketInput = Pick<IInvoiceTicket, 'fileId' | 'description'>;

export default class Invoices {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async create(payload: ICreateInvoice) {
    return this.axiosInstance.post<ICreateInvoiceResp>('/invoices', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IInvoiceDetail>(`/invoices/v2/${id}`);
  }

  async getTransactions(id: string) {
    return this.axiosInstance.get<IGetInvoiceById>(`/invoices/${id}/transactions`);
  }

  async update(id: string, payload: Partial<ICreateInvoice>) {
    return this.axiosInstance.patch<ICreateInvoiceResp>(`/invoices/${id}`, payload);
  }

  async updateEsimStatus(id: string, payload: Partial<ICreateInvoice>) {
    return this.axiosInstance.put<ICreateInvoiceResp>(`/invoices/${id}/esim/status`, {status : payload});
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
  async getDeletedList(payload: IInvoiceListPayload) {
    return this.axiosInstance.post<{
      length: number;
      data: IInvoice[];
      meta: any;
    }>(
      '/invoices/deleted/list',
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
  async restoreDeleted(id: string) {
    return this.axiosInstance.patch(`/invoices/${id}/restore`);
  }

  async exportExcel(payload: IInvoiceListPayload) {
    return this.axiosInstance.post('/invoices/export/excel', payload, {
      headers: {
        accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
      responseType: 'blob',
    });
  }

  // ----- Tickets APIs -----
  async listTickets(invoiceId: string) {
    return this.axiosInstance.get<IInvoiceTicket[]>(`/invoices/${invoiceId}/tickets`);
  }

  // Append one or more tickets to an invoice
  async appendTickets(invoiceId: string, tickets: IInvoiceTicketInput[]) {
    // Backend expects a raw array payload
    return this.axiosInstance.put(`/invoices/${invoiceId}/tickets`, tickets);
  }

  // Replace all tickets for an invoice
  async setTickets(invoiceId: string, tickets: IInvoiceTicketInput[]) {
    // Backend expects a raw array payload
    return this.axiosInstance.put(`/invoices/${invoiceId}/tickets`, tickets);
  }

  // Edit a single ticket by fileId (update description or replace file via new fileId)
  async editTicket(invoiceId: string, fileId: string, payload: Partial<IInvoiceTicketInput> & { fileId?: string }) {
    return this.axiosInstance.patch(`/invoices/${invoiceId}/tickets/${fileId}`, payload);
  }

  // Delete a single ticket by fileId
  async removeTicket(invoiceId: string, fileId: string) {
    return this.axiosInstance.delete(`/invoices/${invoiceId}/tickets/${fileId}`);
  }
}
