import type { AxiosInstance } from 'axios';

export interface IPaymentSchema {
  id: string;
  status: any;
}

export interface IGetPaymentById {
  data: IPaymentSchema;
  message: string;
}

export interface IGetPaymentSchema {
  data: IPaymentSchema[];
  meta: any;
}

interface IGetPaymentListProps {
  pagination?: {
    page: number;
    take: number;
  };
  filters?: [
    {
      field: string;
      operation: string;
      value: any;
    },
  ];
}

export default class Payments {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getPaymentList(payload: IGetPaymentListProps) {
    return this.axiosInstance.post<IGetPaymentSchema>('/payments/list', payload);
  }
}
