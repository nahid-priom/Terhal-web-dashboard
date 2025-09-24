import type { AxiosInstance } from 'axios';

export interface ICountry {
  id: string;
  label: string;
  labelAr: string;
  code: string;
}

export default class Countries {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getCountriesList() {
    return this.axiosInstance.get<ICountry[]>('/location/countries');
  }
}
