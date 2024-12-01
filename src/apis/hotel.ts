import type { AxiosInstance } from 'axios';

export interface IHotel {
  id: string;
  nameAr: string;
  nameEn: string;
  name: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

// src/apis/hotel.ts

export default class Hotels {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  // Fetch a list of hotels with optional pagination and filters
  async getHotelsList() {
    return this.axiosInstance.get<IHotel[]>('/hotels');
  }
}
