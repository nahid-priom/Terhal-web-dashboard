// src/apis/categories.ts

import type { AxiosInstance } from 'axios';

export interface ICategory {
  id: string;
  nameAr: string;
  nameEn: string;
  isVisible?: boolean;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

interface IGetCategoryListProps {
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
export interface CategoryListDataSchema {
  id: string;
  nameAr: string;
  nameEn: string;
  isVisible?: boolean;
  icon: string;
  createdAt: string;
}

export interface IGetCategoryListResp {
  data: CategoryListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface ICreateCategory {
  nameAr: string;
  nameEn: string;
  icon: string;
}

export interface ICreateCategoryResp {
  data: ICategory;
  message: string;
}

export interface IUpdateCategory {
  id: string;
  nameAr?: string;
  nameEn?: string;
  icon?: string;
}

export interface IUpdateCategoryResp {
  data: ICategory;
  message: string;
}

export interface IDeleteCategoryResp {
  message: string;
}

export interface IGetCategoryResp {
  data: ICategory;
  message: string;
}

export default class Categories {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  // Fetch a list of categories with optional pagination and filters
  async getCategoryList() {
    return this.axiosInstance.get<ICategory[]>('/categories');
  }

   async getCategoriesList(payload: IGetCategoryListProps) {
    return this.axiosInstance.post<IGetCategoryListResp>('/categories/list', payload);
  }

  async createCategory(payload: ICreateCategory) {
    return this.axiosInstance.post<ICreateCategoryResp>('/categories', payload);
  }

  async updateCategory(id: string, payload: any) {
    return this.axiosInstance.patch<IUpdateCategoryResp>(`/categories/${id}`, payload);
  }

  async deleteCategory(id: string) {
    return this.axiosInstance.delete<IDeleteCategoryResp>(`/categories/${id}`);
  }

  async getCategoryById(id: string) {
    return this.axiosInstance.get<IGetCategoryResp>(`/categories/${id}`);
  }

}
