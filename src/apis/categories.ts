// src/apis/categories.ts

import type { AxiosInstance } from 'axios';

export interface ICategory {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

// src/apis/categories.ts

export default class Categories {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  // Fetch a list of categories with optional pagination and filters
  async getCategoryList() {
    return this.axiosInstance.get<ICategory[]>('/categories');
  }
}
