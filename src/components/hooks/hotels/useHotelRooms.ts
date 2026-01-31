import { useQuery } from '@tanstack/react-query';

import Hotels from '@/apis/hotel';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

const hotel = new Hotels(axiosInstance);

export interface IBedType {
  name: string;
  count: number;
}

export interface IFacility {
  name: string;
  type: string;
}

export interface IHighlight {
  name: string;
  translatedName: string;
}

export interface IPhoto {
  url: string;
  urlMax: string;
  urlOriginal: string;
}

export interface IPrice {
  currency: string;
  amount: number;
  amountFormatted: string;
}

export interface IHotelRoom {
  index: number;
  roomId: string;
  id?: string;
  roomName: string;
  description: string;
  maxOccupancy: number;
  maxChildren: number;
  roomSize: string;
  bedTypes: IBedType[];
  facilities: IFacility[];
  highlights: IHighlight[];
  photos: IPhoto[];
  price: IPrice;
  isRefundable: boolean;
  isBestDeal: boolean;
  uniqueNum?:number
}

export interface IHotelRoomListResponse {
  hotelId: string;
  lastUpdated: string;
  checkInDate: string;
  checkOutDate: string;
  rooms: IHotelRoom[];
}

export function useHotelRooms(hotelId: string, checkInDate: string, checkOutDate: string, isEnabled: boolean = true) {
  const query = useQuery({
    queryKey: ['hotelRooms', hotelId, checkInDate, checkOutDate],
    queryFn: async () => {
      const response = await hotel.getRoomList(hotelId, checkInDate, checkOutDate);
      return extractData<IHotelRoomListResponse>(response);
    },
    enabled: !!hotelId && isEnabled,
  });

  return query;
}
