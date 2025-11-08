import type { AxiosInstance } from 'axios';


export interface NotificationListDataSchema {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data: any;
  status: string;
  createdAt: string;
}

export interface ICreateNotification {
  userId: string;
  type: string;
  title: string;
  message: string;
  data: any;
  status: string;
}

export interface ICreateNotificationResp {
  data: {
    id: string;
    userId: string;
    type: string;
    title: string;
    message: string;
    data: any;
    status: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  message: string;
}

export interface IGetNotificationListResp {
  data: NotificationListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface INotificationSchema {
  id: string;
  userId: string;
  type: string;
  title: string;
  createdAt?:string;
  message: string;
  data: any;
  status: string;
}


export interface IGetNotificationById {
  data: INotificationSchema;
  message: string;
}

export interface IGetUnseenCount {
  data: {
    count: number;
  };
  message: string;
}

interface IGetNotificationListProps {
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

export default class Notifications {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getNotificationsList(payload: IGetNotificationListProps) {
    return this.axiosInstance.post<IGetNotificationListResp>('/notifications/list', payload);
  }

  async markNotificationAsSeen(id: string) {
    return this.axiosInstance.post<IGetNotificationListResp>(`/notifications/${id}/mark-seen`);
  }

  async markAllNotificationsAsSeen() {
    return this.axiosInstance.post<IGetNotificationListResp>(`/notifications/mark-all-seen`);
  }

  async getUnseenCount() {
    return this.axiosInstance.get<IGetUnseenCount>(`/notifications/unseen-count`);
  }
 
}
