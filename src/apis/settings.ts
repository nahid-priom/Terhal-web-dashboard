import type { AxiosInstance } from 'axios';

export type HotelProvider = 'AGODA' | 'BOOKING';
export type FlightProvider = 'AMADEUS' | 'AVIATION';

export interface ISettingsData {
  default_hotel_provider: HotelProvider;
  default_flight_provider: FlightProvider;
}

export interface ISettingsResponse {
  meta?: { timestamp?: number };
  data: ISettingsData;
  message: string;
}

export default class SettingsApi {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getAllSettings() {
    return this.axiosInstance.get<ISettingsResponse>('/settings');
  }

  async getAdultAge() {
    return this.axiosInstance.get<ISettingsResponse>('/allowed-child-age');
  }

  async updateAllSettings(payload: Partial<ISettingsData>) {
    return this.axiosInstance.put<ISettingsResponse>('/settings', payload);
  }
}


