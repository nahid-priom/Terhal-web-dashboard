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

  async getFlightsList(params?: any, options?: { timeout?: number }) {
    const config = options?.timeout ? { timeout: options.timeout } : {};
    return this.axiosInstance.get<IFlight[]>(`/v2/flights?${params}`, config);
  }

  async updateFlight(id: string, payload: Partial<any>) {
    return this.axiosInstance.put(`/flights/${id}`, payload);
  }

  async addFlight(payload: Partial<any>) {
    return this.axiosInstance.post(`/flights`, payload);
  }
}
