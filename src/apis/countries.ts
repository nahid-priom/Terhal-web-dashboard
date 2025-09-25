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

  async getCountriesList(params?: { all?: boolean; page?: number; take?: number; search?: string }) {
    const query = new URLSearchParams();
    if (params?.all) query.set('all', 'true');
    if (params?.page) query.set('page', String(params.page));
    if (params?.take) query.set('take', String(params.take));
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    const url = qs ? `/location/countries?${qs}` : '/location/countries';
    return this.axiosInstance.get<ICountry[]>(url);
  }
}
