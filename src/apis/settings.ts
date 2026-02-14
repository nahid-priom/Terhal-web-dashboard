import type { AxiosInstance } from 'axios';

export type HotelProvider = 'AGODA' | 'BOOKING';
export type FlightProvider = 'AMADEUS' | 'AVIATION';

export interface ISettingsData {
  default_hotel_provider: HotelProvider;
  default_flight_provider: FlightProvider;
  /** Terhal app fee as percentage (0–100). Editable from dashboard. */
  app_fee_percentage?: number;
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

  async updateAllSettings(payload: Partial<ISettingsData>) {
    return this.axiosInstance.put<ISettingsResponse>('/settings', payload);
  }
}


