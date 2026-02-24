import AirportsApi from "@/apis/airports";
import axiosInstance from "@/libs/axiosInstance";
import { useQuery } from "@tanstack/react-query";

const airports = new AirportsApi(axiosInstance);

export function useAirports(params: {
    searchTerm?: string;
}) {
    const { searchTerm = '' } = params || {};

    return useQuery({
        queryKey: ['airports', searchTerm] as const,
        queryFn: async () => {
            const payload: any = {
                search: searchTerm || undefined,
            };

            const resp = await airports.getList(payload);
            return resp;
        },
        staleTime: 0,
        retry: 3,
    });
}