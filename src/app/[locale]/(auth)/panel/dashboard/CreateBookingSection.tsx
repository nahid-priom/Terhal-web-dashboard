'use client';

import { ClicksKPI } from './ClicksKPI';
import { ClicksChart } from './ClicksChart';
import { useCreateBookingStats } from '@/components/dashboard/useCreateBookingStats';
import { BookingsKPI } from './BookingsKPI';
import { BookingsChart } from './BookingsChart';


export function CreateBookingSection() {
    // const { data, isLoading, error } = useCreateBookingStats();
    const data = {
        "total": 1240,
        "today": 43,
    }
    // if (isLoading) {
    //     return (
    //         <section className="p-6">
    //             <h2 className="text-lg font-semibold mb-4">Create Booking Analytics</h2>
    //             <p className="text-muted-foreground">Loading…</p>
    //         </section>
    //     );
    // }

    // if (error || !data) {
    //     return (
    //         <section className="p-6">
    //             <h2 className="text-lg font-semibold mb-4">Create Booking Analytics</h2>
    //             <p className="text-red-500">Failed to load create offer stats</p>
    //         </section>
    //     );
    // }

    return (
        <section className="p-3 space-y-6">
            <h2 className="text-lg font-semibold">Create Booking Analytics</h2>

            <BookingsKPI total={data.total} today={data.today} />

            <BookingsChart data={[]} />
        </section>
    );
}
