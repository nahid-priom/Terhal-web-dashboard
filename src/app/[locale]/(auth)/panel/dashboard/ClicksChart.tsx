'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/card';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';


type ChartItem = {
    day: string;
    clicks: number;
};

export function ClicksChart({ data }: { data: ChartItem[] }) {
    const clicksData = [{ "day": "2026-01-12", "clicks": 24 },
    { "day": "2026-01-13", "clicks": 51 }, { "day": "2026-01-14", "clicks": 24 },
    { "day": "2026-01-15", "clicks": 51 }, { "day": "2026-01-16", "clicks": 24 },
    { "day": "2026-01-17", "clicks": 51 }]
    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>Clicks Over Time</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={clicksData}>
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Line dataKey="clicks" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
