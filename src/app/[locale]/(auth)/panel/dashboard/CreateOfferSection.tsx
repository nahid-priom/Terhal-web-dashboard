'use client';

import { ClicksKPI } from './ClicksKPI';
import { ClicksChart } from './ClicksChart';
import { useCreateOfferStats } from '@/components/dashboard/useCreateOfferStats';


export function CreateOfferSection() {
    // const { data, isLoading, error } = useCreateOfferStats();
    const data = {
        "total": 1240,
        "today": 43,
    }
    // if (isLoading) {
    //     return (
    //         <section className="p-6">
    //             <h2 className="text-lg font-semibold mb-4">Create Offer Analytics</h2>
    //             <p className="text-muted-foreground">Loading…</p>
    //         </section>
    //     );
    // }

    // if (error || !data) {
    //     return (
    //         <section className="p-6">
    //             <h2 className="text-lg font-semibold mb-4">Create Offer Analytics</h2>
    //             <p className="text-red-500">Failed to load create offer stats</p>
    //         </section>
    //     );
    // }

    return (
        <section className="p-3 space-y-6">
            <h2 className="text-lg font-semibold">Create Offer Analytics</h2>

            <ClicksKPI total={data.total} today={data.today} />

            <ClicksChart data={[]} />
        </section>
    );
}
