'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/card';

type Props = {
    total: number;
    today: number;
};

export function ClicksKPI({ total, today }: Props) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
                <CardHeader>
                    <CardTitle>Total Create Offer Clicks</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">{total}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Today</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">{today}</p>
                </CardContent>
            </Card>
        </div>
    );
}
