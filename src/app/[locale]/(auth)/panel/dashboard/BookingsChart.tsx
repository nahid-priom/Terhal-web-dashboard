'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/card';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

type ChartItem = {
    day: string;
    clicks: number;
};

export function BookingsChart({ data }: { data: ChartItem[] }) {

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            tooltip: {
                mode: 'index' as const,
                intersect: false,
                backgroundColor: 'white',
                titleColor: '#111827',
                bodyColor: '#111827',
                borderColor: '#e5e7eb',
                borderWidth: 1,
                padding: 8,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    color: '#6b7280',
                },
            },
            x: {
                ticks: {
                    color: '#6b7280',
                    maxRotation: 45,
                    minRotation: 45,
                },
            },
        },
    };

    const chartData = {
        labels: data.map(item => item.day),
        datasets: [
            {
                label: 'Count',
                data: data.map(item => item.clicks),
                borderColor: '#0369a1',
                backgroundColor: '#38bdf8',
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#38bdf8',
                pointBorderColor: '#ffffff',
                pointHoverBackgroundColor: '#ffffff',
                pointHoverBorderColor: '#38bdf8',
                tension: 0.4,
            },
        ],
    };

    return (
        <Card className="mt-6 w-full">
            <CardHeader>
                <CardTitle className="text-lg">Bookings Over Time</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <Line data={chartData} options={options} />
            </CardContent>
        </Card>
    );
}
