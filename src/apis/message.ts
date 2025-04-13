import type { AxiosInstance } from 'axios';

export interface ICreateMessage {
  content: string;
  mediaUrl?: string;
  agency?: string;
  group: string;
  mediaFiles?: any[];
}

export interface ICreateMessageResp {
  data: {
    id: string;
    content: string;
    mediaUrl?: string;
    agency?: string;
    group: string;
  };
  message: string;
}

export interface IMessageSchema {
  id: string;
  content: string;
  mediaUrl: string;
  agency: string;
  group: string;
}

export interface IAgencySchema extends IMessageSchema {
  offerCount: number;
}

export interface IGetMessageById {
  data: IMessageSchema;
  message: string;
}

export interface IGetAgencySchema {
  data: IAgencySchema[];
  meta: any;
}

export interface IGetMessageListProps {
  pagination: {
    page: number;
    take: number;
  };
  searchTerm?: string;
  sort?: {
    sortBy: string;
    order: 'ASC' | 'DESC';
  };
  filters?: Array<{
    field: string;
    operation: string;
    value: any;
  }>;
}

export interface IMessageDetail {
  id: string;
  createdAt: string;
  lastMessage: any;
  members: any;
  content: any;
  name: any;
  updatedAt: any;
  user: any;
}

export default class Messages {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async createMessage(payload: ICreateMessage) {
    return this.axiosInstance.post<ICreateMessageResp>('/message', payload);
  }

  async getMessageList(payload: IGetMessageListProps, status?: string, userId?: string) {
    const queryParams = new URLSearchParams();
    if (status) queryParams.append('status', status);
    if (userId) queryParams.append('userId', userId);
    
    const queryString = queryParams.toString();
    const url = `/message/list${queryString ? `?${queryString}` : ''}`;

    return this.axiosInstance.post<{
      length: number;
      data: IMessageDetail[];
      meta: { total: number; page: number; take: number };
    }>(
      url,
      payload,
    );
  }

  async getMessageListByGroupId(groupId: string, payload: IGetMessageListProps, userId?: string) {
    const queryParams = new URLSearchParams();
    if (userId) queryParams.append('userId', userId);
    
    const queryString = queryParams.toString();
    const url = `/message/${groupId}${queryString ? `?${queryString}` : ''}`;

    return this.axiosInstance.post<{
      length: number;
      data: IMessageDetail[];
      meta: { total: number; page: number; take: number };
    }>(
      url,
      payload,
    );
  }

  async getMessage() {
    return this.axiosInstance.get('/message/stats');
  }

  async removeGroup(id: string) {
    return this.axiosInstance.delete(`/message/group/${id}`);
  }

  async removeGroupMessage(id: string) {
    return this.axiosInstance.delete(`/message/${id}`);
  }
}
