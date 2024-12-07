// src/apis/categories.ts

import type { AxiosInstance } from 'axios';

export interface IAirport {
  id: string;
  nameAr: string;
  nameEn: string;
  name: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

// src/apis/airports.ts

export default class Airports {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  // Fetch a list of airlines with optional pagination and filters
  async getAirportsList(search?: any) {
    return this.axiosInstance.get<IAirport[]>(`/airports?${search}`);
  }
}
