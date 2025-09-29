import type { AxiosInstance } from 'axios';

export interface ICreateOffer {
  name: string;
  price: {
    adult: number;
    children: number;
    infant: number;
  };
  quantity?: number;
  from?: string;
  to: string;
  startDate: any;
  endDate: any;
  expireDuration: number;
  totalPrice: number;
  description: any;
  offerType: any;
  agency?: string;
  // categories is an array of category IDs
  categories?: string[];
  images: string[];
  status: 'active' | 'deactive' | 'soldOut';
  servicesIncluded: any;
  request: any;
}

export interface ICreateOfferResp {
  data: {
    name: string;
    price: {
      adult: number;
      children: number;
      infant: number;
    };
    quantity?: number;
    from: string;
    to: string;
    startDate: any;
    endDate: any;
    expireDuration: number;
    totalPrice: number;
    description: any;
    offerType: any;
    agency?: string;
    categories?: string[];
    images: string[];
    status: 'active' | 'deactive' | 'soldOut';
    servicesIncluded: any;
    request: any;
  };
  message: string;
}

export interface IOfferSchema {
  id: string;
  name: string;
  price: {
    id: string;
    adult: number;
    children: number;
    infant: number;
  };
  from: string;
  to: string;
  // Array of category IDs
  categories: string[];
  agency: string;
  startDate: string;
  endDate: string;
  images: string[];
  imagesId: string[];
  status: 'active' | 'deactive' | 'soldOut';
  createdAt: string;
}

export interface ICreateOfferResp extends IOfferSchema {
  agency: string;
}

export interface IOfferDetail {
  id: string;
  name?: string;
  nameAr?: string;
  description?: string;
  expireDuration?: number;
  totalPrice?: number;
  quantity?: number;
  flags?: string[];
  roundTrip?: boolean;
  price: {
    id: string;
    adult: number;
    children: number;
    infant: number;
  };
  from: {
    id: string;
    label: string;
    code: string;
    labelAr: string;
    isActive?: boolean;
    country: {
      id: string;
      label: string;
      labelAr: string;
    };
  };
  to: {
    id: string;
    label: string;
    code: string;
    labelAr: string;
    isActive?: boolean;
    country: {
      id: string;
      label: string;
      labelAr: string;
    };
  };
  startDate: Date;
  endDate: Date;
  images: string[];
  imagesId: string[];
  status: 'active' | 'deactive' | 'soldOut';
  createdAt: string;
  offerType: string;
  // agency and categories can either be objects with detailed information or just strings (IDs)
  agency: {
    id: string;
    username: string;
    email: string;
    agencyName: string;
    role: string;
    status: string;
    avatar: string;
    whatsappPhone: string;
    createdAt: string;
  };

  categories: Array<{
    id: string;
    nameAr: string;
    nameEn: string;
    icon: string;
    createdAt: string;
    updatedAt: string;
  }>;

  servicesIncluded: {
    flights: Array<{
      id: string;
      flightId: string;
      flightType: string;
      segments: Array<{
        segmentNumber: number;
        flightNumber: string;
        airline: {
          id: string;
          name: string;
          nameAr: string;
          iataCode: string;
          icaoCode: string;
          avatar: string;
          contactInfo: {
            phone: string;
            email: string;
            address: string;
          };
          createdAt: string;
        };
        luggageKG: number;
        from: {
          airport: {
            id: string;
            name: string;
            nameAr: string;
            city: string;
            country: string;
            iataCode: string;
            icaoCode: string;
            timeZone: string;
            coordinates: {
              latitude: number;
              longitude: number;
            };
            createdAt: string;
          };
          destination: string;
          date: string;
          hour: string;
          city: any;
        };
        to: {
          airport: {
            id: string;
            name: string;
            nameAr: string;
            city: string;
            country: string;
            iataCode: string;
            icaoCode: string;
            timeZone: string;
            coordinates: {
              latitude: number;
              longitude: number;
            };
            createdAt: string;
          };
          destination: string;
          date: string;
          hour: string;
          city: {
            id: string;
            label: string;
            code: string;
            labelAr: string;
            country: {
              id: string;
              label: string;
              labelAr: string;
            };
          };
        };
        durationMinutes: number;
        class: string;
        fareDetails: {
          price: number;
          currency: string;
          fareRules: string;
        };
      }>;
      carryOnIncluded: boolean;
      baggageIncluded: boolean;
      nonExchangeable: boolean;
      nonRefundable: boolean;
      class: string;
      fareDetails: {
        price: number;
        currency: string;
        fareRules: string;
      };
      isDeleted: boolean;
    }>;
    activities: Array<string>;
    hotel: {
      data: {
        id: string;
        name: string;
        address: {
          id: string;
          street: string;
          city: string;
          country: string;
          postalCode: string;
        };
        amenities: [
          {
            id: string;
            title: string;
            icon: string;
          },
        ];
        contactInfo: {
          id: string;
          phone: string;
          email: string;
        };
        createdAt: string;
        description: string;
        images: [string];
        starRating: number;
        roomType: string;
      };
      room: any;
    };
  };
}

export interface IGetOfferById {
  data: IOfferDetail;
  message: string;
}

interface IOfferListPayload {
  pagination?: {
    page: number;
    take: number;
  };
  filters?: [
    {
      field: string;
      operation: string;
      value: string;
    },
  ];
}

export default class Offers {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async create(payload: ICreateOffer) {
    return this.axiosInstance.post<ICreateOfferResp>('/offers', payload);
  }

  async getDetail(id: string) {
    return this.axiosInstance.get<IGetOfferById>(`/offers/${id}`);
  }

  async update(id: string, payload: Partial<ICreateOffer>) {
    return this.axiosInstance.put<ICreateOfferResp>(`/offers/${id}`, payload);
  }

   async updateFlag(id: string, payload: any) {
    return this.axiosInstance.patch<any>(`/offers/${id}/flag`, payload);
  }


  async getList(payload: IOfferListPayload) {
    return this.axiosInstance.post<{
      length: number;
      data: IOfferDetail[];
      meta: any;
    }>(
      '/offers/list',
      payload,
    );
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/offers/${id}`);
  }
}
