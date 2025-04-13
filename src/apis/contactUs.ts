import type { AxiosInstance } from 'axios';



export interface ICreateContactUs {
  name: string;
  email: string;
  message: string;
}

export interface ICreateContactUsResp {
  data: {
    id: string;
    name: string;
    email: string;
    message: string;
    isRead: boolean;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  message: string;
}

export interface IGetContactUsListResp {
  data: ContactUsListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface IContactUsSchema {
 id: string;
    name: string;
    email: string;
    message: string;
    isRead: boolean;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ContactUsListDataSchema {
  id: string;
    name: string;
    email: string;
    message: string;
    isRead: boolean;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface IAgencySchema extends IContactUsSchema {
  offerCount: number;
}

export interface IGetContactUsById {
  data: IContactUsSchema;
  message: string;
}

export interface IGetAgencySchema {
  data: IAgencySchema[];
  meta: any;
}

interface IGetContactUsListProps {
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

export default class ContactUs {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  
  async createContactUs(payload: ICreateContactUs) {
    return this.axiosInstance.post<ICreateContactUsResp>('/contact-us', payload);
  }

  
  async getContactUsById(id: string) {
    return this.axiosInstance.get<IGetContactUsById>(`/contact-us/${id}`);
  }

 
  async getContactUsList(payload: IGetContactUsListProps) {
    return this.axiosInstance.post<IGetAgencySchema>('/contact-us/list', payload);
  }

  
  async removeContactUs(id: string) {
    return this.axiosInstance.delete(`/contact-us/${id}`);
  }

}
