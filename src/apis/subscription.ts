import type { AxiosInstance } from 'axios';

export interface IGetSubscriptionResp {
  data: {
    id: string;
    user: {
      id: string;
      username: string;
      email: string;
    };
    startDate: string;
    endDate: string;
    price: number;
    status: 'PENDING' | 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
    notes?: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  message: string;
}

export interface ICreateSubscription {
  id: string;
  user: {
    id: string;
    username: string;
    email: string;
  };
  startDate: string;
  endDate: string;
  price: number;
  status: 'PENDING' | 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
  notes?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateSubscriptionResp {
  data: {
    id: string;
    user: {
      id: string;
      username: string;
      email: string;
    };
    startDate: string;
    endDate: string;
    price: number;
    status: 'PENDING' | 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
    notes?: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  message: string;
}

export interface SubscriptionListDataSchema {
  startDate: string;
  endDate: string;
  price: number;
  notes?: string;
}

export interface IGetSubscriptionListResp {
  data: SubscriptionListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface ISubscriptionSchema {
  id: string;
  user: {
    id: string;
    username: string;
    email: string;
  };
  startDate: string;
  endDate: string;
  agencyName?: string;
  price: number;
  status: 'PENDING' | 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'PAID';
  notes?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IGetSubscriptionSchema {
  data: ISubscriptionSchema[];
  meta: any;
}

interface IGetSubscriptionListProps {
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

export default class Subscriptions {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getSubscriptionList(payload: IGetSubscriptionListProps) {
    return this.axiosInstance.post<IGetSubscriptionSchema>('/subscriptions/list', payload);
  }

  async getAgencySubscriptionList(payload: IGetSubscriptionListProps, userId: string) {
    return this.axiosInstance.post<IGetSubscriptionSchema>(`/subscriptions/${userId}/history`, payload);
  }

  async createSubscription(payload: ICreateSubscription, userId: string) {
    return this.axiosInstance.post<ICreateSubscriptionResp>(`/subscriptions/${userId}`, payload);
  }

  async getSubscription(userId: string) {
    return this.axiosInstance.get<IGetSubscriptionSchema>(`/subscriptions/${userId}`);
  }

  async getActiveSubscription(userId: string) {
    return this.axiosInstance.get<IGetSubscriptionSchema>(`/subscriptions/${userId}/active`);
  }

   async getCurrentSubscription(userId: string) {
    return this.axiosInstance.get<ICreateSubscriptionResp>(`/subscriptions/${userId}`);
  }

  async getCurrentAgencyActiveSubscription() {
    return this.axiosInstance.get<IGetSubscriptionSchema>(`/subscriptions/active`);
  }

  async getHistorySubscription(payload: IGetSubscriptionListProps) {
    return this.axiosInstance.post<IGetSubscriptionSchema>(`/subscriptions/history`, payload);
  }

  async updatePendingSubscription(id: string) {
    return this.axiosInstance.put<any>(`/subscriptions/${id}/pay`);
  }

  async updatePaidSubscription(id: string) {
    return this.axiosInstance.put<any>(`/subscriptions/${id}/approve`);
  }

   

   async updateCurrentSubscription(id: string, payload: ICreateSubscription) {
    return this.axiosInstance.put<any>(`/subscriptions/${id}`, payload);
  }

   async getCurrentAgencyPermissions(userId: string, subscriptionId?: string) {
    return this.axiosInstance.get<any>(`/subscriptions/permissions`, {
      params: {
        userId,
        subscriptionId
      }
    });
  }
}
