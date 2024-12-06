// src/apis/categories.ts

import type { AxiosInstance } from 'axios';

export interface ICity {
  id: string;
  label: string;
  labelAr: string;
  labelFr: string;
  country: {
    id: string;
    label: string;
    labelAr: string;
  };
}

// src/apis/categories.ts

export default class Cities {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  // Fetch a list of categories with optional pagination and filters
  async getCityList(search?: any) {
    return this.axiosInstance.get<ICity[]>(`/location/cities?${search}`);
  }
}
