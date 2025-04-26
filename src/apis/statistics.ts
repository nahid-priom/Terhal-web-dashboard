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

  async getAgencyResponseTime(startDate?: string, endDate?: string,agencyId?:string,requestId?:string) {
    return this.axiosInstance.get<any>(`/statistics/agency-response-time`, {
      params: {
        startDate,
        endDate,
        agencyId,
        requestId
      }
    });
  }
 
  async getOfferClicks(startDate?: string, endDate?: string,offerId?:string) {
    return this.axiosInstance.get<any>(`/statistics/offer-clicks`, {
      params: {
        startDate,
        endDate,
        offerId
      }
    });
  }
 
  async getOffersCount(timeframe: string, startDate?: string, endDate?: string) {
    return this.axiosInstance.get<any>(`/statistics/offers-count`, {
      params: {
        startDate,
        endDate,
        timeframe
      }
    });
  }

   async getUserLogins(userId?: string, startDate?: string, endDate?: string) {
    return this.axiosInstance.get<any>(`/statistics/user-logins`, {
      params: {
        startDate,
        endDate,
        userId
      }
    });
  }

  async getTopSearchedCities(startDate?: string, endDate?: string) {
    return this.axiosInstance.get<any>(`/statistics/top-searched-cities`, {
      params: {
        startDate,
        endDate
      }
    });
  }

  async getTopDestinationCities(startDate?: string, endDate?: string) {
    return this.axiosInstance.get<any>(`/statistics/top-destination-cities`, {
      params: {
        startDate,
        endDate
      }
    });
  }

  async getTopSearchedDates(startDate?: string, endDate?: string) {
    return this.axiosInstance.get<any>(`/statistics/top-searched-dates`, {
      params: {
        startDate,
        endDate
      }
    });
  } 

  async getDashboard() {
    return this.axiosInstance.get<DashboardStatistics>(`/statistics/dashboard`);
  }

  async getOfferByStatus() {
    return this.axiosInstance.get<any>(`/statistics/offers-by-status`);
  }

  async getTopViewedOffers() {
    return this.axiosInstance.get<any>(`/statistics/top-viewed-offers`);
  }

  async getCompletedResponses(range: string) {
    return this.axiosInstance.get<any>(`/statistics/completed-responses`, {
      params: {
        dateRange: 
        range
      }
    });
  }

  async getUser(id: string) {
    return this.axiosInstance.get<any>(`/statistics/user`, { params: { userId: id } });
  }

  async getOffersPerTimeframe(startDate?: string, endDate?: string, timeframe?: string, agencyId?: string) {
    return this.axiosInstance.get<any>(`/statistics/offers-per-timeframe`, {
      params: {
        startDate,
        endDate,
        timeframe,
        agencyId
      }
    });
  }
}
