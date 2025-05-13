import type { AxiosInstance } from 'axios';


export interface BannerListDataSchema {
  id: string;
  nameAr: string;
  nameEn: string;
  url: string;
  visibility: boolean;
  image: string;
  createdAt: string;
}

export interface ICreateBanner {
  nameAr: string;
  nameEn: string;
  url: string;
  visibility: boolean;
  image: string;
  seen?: boolean;
}

export interface ICreateBannerResp {
  data: {
    id: string;
    nameAr: string;
    nameEn: string;
    url: string;
    visibility: boolean;
    image: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  message: string;
}

export interface IGetBannerListResp {
  data: BannerListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface IBannerSchema {
  id: string;
  nameAr: string;
  nameEn: string;
  url: string;
  visibility: boolean;
  image: string;
}


export interface IGetBannerById {
  data: IBannerSchema;
  message: string;
}


interface IGetBannerListProps {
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

export default class Banners {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }



  async createBanner(payload: ICreateBanner) {
    return this.axiosInstance.post<ICreateBannerResp>('/banners', payload);
  }

  async updateBanner(id: string, payload: Partial<ICreateBanner>) {
    return this.axiosInstance.patch(`/banners/${id}`, payload);
  }

  async getBannerById(id: string) {
    return this.axiosInstance.get<IGetBannerById>(`/banners/${id}`);
  }

  async getBannerList(payload: IGetBannerListProps) {
    return this.axiosInstance.post<IGetBannerListResp>('/banners/list', payload);
  }

  async removeBanner(id: string) {
    return this.axiosInstance.delete(`/banners/${id}`);
  }
}
