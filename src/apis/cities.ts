import type { AxiosInstance } from 'axios';

export interface ICity {
  id: string;
  label: string;
  labelAr: string;
  labelFr: string;
  code: string;
  country: {
    id: string;
    label: string;
    labelAr: string;
  };
}
export default class Cities {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getCityList(search?: any) {
    return this.axiosInstance.get<ICity[]>(`/location/cities?${search}`);
  }
}
