import type { AxiosInstance } from 'axios';
import { DashboardStatistics } from '../types/statistics';


export default class Statistics {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getActiveUsers(startDate?: string, endDate?: string) {
    return this.axiosInstance.get<any>(`/statistics/active-users`, {
      params: {
        startDate,
        endDate
      }
    });
  }

  async getAgencyResponseTime() {
    return this.axiosInstance.get<any>(`/statistics/agency-response-time`);
  }

  async getDashboard() {
    return this.axiosInstance.get<DashboardStatistics>(`/statistics/dashboard`);
  }

  async getOfferClicks() {
    return this.axiosInstance.get<any>(`/statistics/offer-clicks`);
  }

  async getOfferByStatus() {
    return this.axiosInstance.get<any>(`/statistics/offers-by-status`);
  }

  async getOffersCount() {
    return this.axiosInstance.get<any>(`/statistics/offers-count`);
  }

  async getTopViewedOffers() {
    return this.axiosInstance.get<any>(`/statistics/top-viewed-offers`);
  }
  
  async getUserLogins() {
    return this.axiosInstance.get<any>(`/statistics/user-logins`);
  }

  async getUser(id: string) {
    return this.axiosInstance.get<any>(`/statistics/user`, { params: { userId: id } });
  }
}
