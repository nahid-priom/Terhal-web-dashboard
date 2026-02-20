import type { AxiosInstance } from 'axios';

import type { IOfferDetail } from '@/apis/offers';

export interface IHotel {
  id: string;
  nameAr: string;
  nameEn: string;
  name: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export default class Hotels {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getHotelsList() {
    return this.axiosInstance.get<IHotel[]>('/hotels');
  }

  async getHotelByCity(cityCode: string) {
    return this.axiosInstance.get<any>(`/hotels/by-city/${cityCode}`);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IOfferDetail>(`/hotels/${id}`);
  }

  async getReviewsDetail(id: string, page: number, limit: number) {
    return this.axiosInstance.get<any>(`/hotels/reviews/${id}?page=${page}&limit=${limit}`);
  }

  async getReviewScores(id: string) {
    return this.axiosInstance.get<any>(`/hotels/review-scores/${id}`);
  }

  async searchBooking(data: any) {
    return this.axiosInstance.post('/hotels/search-booking', data,{timeout:30000});
  }

  async getRoomList(id: string, checkInDate: string, checkOutDate: string) {
    let url = `/v3/hotels/room-list/${id}`;
    
    if (checkInDate && checkOutDate) {
      url += `?checkInDate=${checkInDate}&checkOutDate=${checkOutDate}`;
    }
    
    return this.axiosInstance.get(url);
  }
  
}
