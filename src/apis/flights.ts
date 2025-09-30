import type { AxiosInstance } from 'axios';

export interface IFlight {
  id: string;
  nameAr: string;
  nameEn: string;
  name: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export default class Flights {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getFlightsList(params?: any) {
    return this.axiosInstance.get<IFlight[]>(`/flights?${params}`, { timeout: 300000 });
  }

  async updateFlight(id: string, payload: Partial<any>) {
    return this.axiosInstance.put(`/flights/${id}`, payload);
  }

  async addFlight(payload: Partial<any>) {
    return this.axiosInstance.post(`/flights`, payload);
  }
}
