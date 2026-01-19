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

export function ClicksChart({ data }: { data: ChartItem[] }) {
    const clicksData = [{ "day": "2026-01-12", "clicks": 24 },
    { "day": "2026-01-13", "clicks": 41 }, { "day": "2026-01-14", "clicks": 21 },
    { "day": "2026-01-15", "clicks": 51 }, { "day": "2026-01-16", "clicks": 11 },
    { "day": "2026-01-17", "clicks": 67 }]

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
        labels: clicksData.map(item => item.day),
        datasets: [
            {
                label: 'Count',
                data: clicksData.map(item => item.clicks),
                borderColor: '#0d9488',
                backgroundColor: '#2dd4bf',
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#2dd4bf',
                pointBorderColor: '#ffffff',
                pointHoverBackgroundColor: '#ffffff',
                pointHoverBorderColor: '#2dd4bf',
                tension: 0.4,
            },
        ],
    };

    return (
        <Card className="mt-6 w-full">
            <CardHeader>
                <CardTitle className="text-lg">Clicks Over Time</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <Line data={chartData} options={options} />
            </CardContent>
        </Card>
    );
}
