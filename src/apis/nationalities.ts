import type { AxiosInstance } from 'axios';

export interface INationality {
  id: string;
  nationality: string;
  code: string;
  name: string;
}

export default class Nationalities {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getNationalitiesList() {
    return this.axiosInstance.get<INationality[]>('/nationalities');
  }
} 