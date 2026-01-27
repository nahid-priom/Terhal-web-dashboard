import axiosInstance from '@/libs/axiosInstance';
import { useQuery } from '@tanstack/react-query';


export type CreateOfferStats = {
    total: number;
    today: number;
    chart: {
        day: string;
        clicks: number;
    }[];
};
export async function fetchCreateOfferStats() {
    try {
        const res = await axiosInstance.get('/analytics/get-offers-clicks');
        return res.data.data;
    } catch (error) {
        throw new Error('Failed to fetch offer click stats');
    }
}
export function useCreateOfferStats() {
    return useQuery<CreateOfferStats>({
        queryKey: ['dashboard', 'create-offer-clicks'],
        queryFn: fetchCreateOfferStats,
        refetchInterval: 30000,
    });
}
