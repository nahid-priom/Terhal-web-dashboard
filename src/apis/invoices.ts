import type { AxiosInstance } from 'axios';

export interface ICreateInvoice {
  name: string;
}

export interface ICreateInvoiceResp {
  data: {
    name: string;
  };
  message: string;
}

export interface IInvoiceSchema {
  id: string;
  name: string;
}

export interface ICreateInvoiceResp extends IInvoiceSchema {
  name: string;
}

export interface IInvoiceDetail {
  id: string;
  name?: string;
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
  paymentId: string;
  gateway: string;
}

export interface IInvoiceGetStatus {
  paymentId: string;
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
    return this.axiosInstance.get<IGetInvoiceById>(`/invoices/${id}`);
  }

  async update(id: string, payload: Partial<ICreateInvoice>) {
    return this.axiosInstance.patch<ICreateInvoiceResp>(`/invoices/${id}`, payload);
  }

  async getList(payload: IInvoiceListPayload) {
    return this.axiosInstance.post<{
      length: number;
      data: IInvoiceDetail[];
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
