// src/apis/categories.ts

import type { AxiosInstance } from 'axios';

export interface IAirline {
  id: string;
  nameAr: string;
  nameEn: string;
  name: string;
  icon: string;
  iataCode: string;
  createdAt: string;
  updatedAt: string;
}

// src/apis/airlines.ts
export default class Airlines {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  // Fetch a list of airlines with optional pagination and filters
  async getAirlinesList(search?: any) {
    return this.axiosInstance.get<IAirline[]>(`/airlines?${search}`);
  }
}
