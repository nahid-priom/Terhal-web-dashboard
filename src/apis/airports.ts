import type { AxiosInstance } from 'axios';

interface ICoordinates {
    latitude: number;
    longitude: number;
}

export interface IAirport {
    code: string;
    name: string;
    nameAr: string;
    cityCode: string;
    countryCode: string;
    iataCode: string;
    timeZone: string;
    coordinates: ICoordinates;
    createdAt: string;
}

export interface IAirportListResponse {
    data: {
        length: number;
        data: IAirport[];
        meta: {
            page: number;
            take?: number;
            itemCount?: number;
            pageCount: number;
            hasPreviousPage: boolean;
            hasNextPage: boolean;
        };
    }
}

export default class AirportsApi {
    private axiosInstance: AxiosInstance;

    constructor(axiosInstance: AxiosInstance) {
        this.axiosInstance = axiosInstance;
    }

    async getList(payload: any) {
        return this.axiosInstance.get<IAirportListResponse>('/airports', {
            params: payload
        }).then(res => {
            return res?.data?.data;
        });
    }
}


