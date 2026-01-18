import axiosInstance from '@/libs/axiosInstance';
import { useQuery } from '@tanstack/react-query';


export type CreateBookingStats = {
    total: number;
    today: number;
    chart: {
        day: string;
        clicks: number;
    }[];
};

export async function fetchCreateBookingStats() {
    try {
        const res = await axiosInstance.get('/analytics/get-bookings-clicks');
        return res.data.data;
    } catch (error) {
        throw new Error('Failed to fetch booking click stats');
    }
}

export function useCreateBookingStats() {
    return useQuery<CreateBookingStats>({
        queryKey: ['dashboard', 'create-booking-clicks'],
        queryFn: fetchCreateBookingStats,
        refetchInterval: 30000,
    });
}
