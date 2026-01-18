'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/card';

type Props = {
    total: number;
    today: number;
};

export function BookingsKPI({ total, today }: Props) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
                <CardHeader>
                    <CardTitle className='text-lg'>Total Create Booking Bookings</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-lg font-bold">{total}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className='text-lg'>Today</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-lg font-bold">{today}</p>
                </CardContent>
            </Card>
        </div>
    );
}
