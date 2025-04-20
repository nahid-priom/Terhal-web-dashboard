import type { AxiosInstance } from 'axios';

export interface IDiscount {
  code: string;
  type: 'percentage' | 'fixed_amount';
  percentageValue: number;
  fixedAmount: number;
  usageCount: number;
  minimumPurchaseAmount: number;
  maximumDiscountAmount: number;
  expiresAt: string;
  maxUsage: number;
  isActive: boolean;
  status: string;
}

export interface ICreateDiscount {
  code: string;
  type: 'percentage' | 'fixed_amount';
  percentageValue: number;
  fixedAmount: number;
  usageCount: number;
  minimumPurchaseAmount: number;
  maximumDiscountAmount: number;
  expiresAt: string;
  maxUsage: number;
  isActive: boolean;
  status: string;
}

export interface ICreateDiscountResp {
  data: IDiscount;
  message: string;
}

export interface IDiscountSchema extends IDiscount {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface IValidateDiscountResp {
  data: {
    isValid: boolean;
    discount?: IDiscountSchema;
    message?: string;
  };
  message: string;
}

interface IDiscountListPayload {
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

export default class Discounts {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async create(payload: ICreateDiscount) {
    return this.axiosInstance.post<ICreateDiscountResp>('/discounts', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<{ data: IDiscountSchema; message: string }>(`/discounts/${id}`);
  }

  async update(id: string, payload: Partial<ICreateDiscount>) {
    return this.axiosInstance.put<ICreateDiscountResp>(`/discounts/${id}`, payload);
  }

  async getList(payload: IDiscountListPayload) {
    return this.axiosInstance.post<{
      length: number;
      data: IDiscountSchema[];
      meta: any;
    }>('/discounts/list', payload);
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/discounts/${id}`);
  }

  async validate(code: string) {
    return this.axiosInstance.post<IValidateDiscountResp>(`/discounts/validate/${code}`);
  }
}
