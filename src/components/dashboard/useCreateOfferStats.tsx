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
    const res = await fetch('/api/dashboard/create-offer-clicks');

    if (!res.ok) {
        throw new Error('Failed to fetch stats');
    }

    return res.json();
}

export function useCreateOfferStats() {
    return useQuery<CreateOfferStats>({
        queryKey: ['dashboard', 'create-offer-clicks'],
        queryFn: fetchCreateOfferStats,
        refetchInterval: 30000,
    });
}
