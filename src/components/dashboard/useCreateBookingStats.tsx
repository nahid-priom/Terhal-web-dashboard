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
    const res = await fetch('/api/dashboard/create-booking-clicks');

    if (!res.ok) {
        throw new Error('Failed to fetch stats');
    }

    return res.json();
}

export function useCreateBookingStats() {
    return useQuery<CreateBookingStats>({
        queryKey: ['dashboard', 'create-booking-clicks'],
        queryFn: fetchCreateBookingStats,
        refetchInterval: 30000,
    });
}
