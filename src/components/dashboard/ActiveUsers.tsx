"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from 'next-intl';
import { Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { useActiveUsers } from "../hooks/statistics/useActiveUsers";
import FloatingDatePicker from "../common/floatingDatePicker";
import { getTimezoneConsistentDateString } from "@/utils/dateUtils";
import { Spinner } from "../common/loading";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

interface RawDataPoint {
    date: string;
    value: number;
}

interface ActiveUsersData {
    totalActive: number;
    rawData: RawDataPoint[];
}

// Fallback data in case of error
const fallbackData: ActiveUsersData = {
    totalActive: 0,
    rawData: []
};

export function ActiveUsers() {
    const t = useTranslations('translations');
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    console.log('firstDayOfMonth', firstDayOfMonth);
    console.log('lastDayOfMonth', lastDayOfMonth);

    // API requires string dates
    const [dateRange, setDateRange] = useState({
        startDate: getTimezoneConsistentDateString(firstDayOfMonth),
        endDate: getTimezoneConsistentDateString(lastDayOfMonth)
    });

    // Date objects for the date pickers
    const [startDateObj, setStartDateObj] = useState(firstDayOfMonth);
    const [endDateObj, setEndDateObj] = useState(lastDayOfMonth);

    console.log('startDate', dateRange.startDate);
    console.log('endDate', dateRange.endDate);

    const { activeUsers, loading, isError, getActiveUsers } = useActiveUsers({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
    });



    // Use the actual data or fallback data if there's an error or data is not available
    const data = (activeUsers && !isError) ? activeUsers : fallbackData;

    // Handle date change for start date
    const handleStartDateChange = (name: string, date?: Date) => {
        console.log(name, date);
        if (date) {
            const formattedDate = getTimezoneConsistentDateString(date);
            setDateRange(prev => ({ ...prev, startDate: formattedDate }));
            setStartDateObj(date);
        }
    };

    // Handle date change for end date
    const handleEndDateChange = (name: string, date?: Date) => {
        console.log(name, date);
        if (date) {
            const formattedDate = getTimezoneConsistentDateString(date);
            setDateRange(prev => ({ ...prev, endDate: formattedDate }));
            setEndDateObj(date);
        }
    };

    // Trigger API call when dates change
    useEffect(() => {
        getActiveUsers();
    }, [dateRange.startDate, dateRange.endDate, getActiveUsers]);

    const chartData = {
        labels: data.rawData?.map((item: RawDataPoint) => {
            const date = new Date(item.date);
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
        }) || [],
        datasets: [
            {
                label: "Active Users",
                data: data.rawData?.map((item: RawDataPoint) => item.value) || [],
                borderColor: "rgb(99, 102, 241)",
                backgroundColor: "rgba(99, 102, 241, 0.1)",
                tension: 0.4,
                fill: true,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                mode: "index" as const,
                intersect: false,
                backgroundColor: "white",
                titleColor: "#111827",
                bodyColor: "#111827",
                borderColor: "#e5e7eb",
                borderWidth: 1,
                padding: 8,
                boxPadding: 4,
                usePointStyle: true,
            },
        },
        interaction: {
            mode: "index" as const,
            intersect: false,
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    display: true,
                    color: "rgba(0, 0, 0, 0.05)",
                },
                border: {
                    display: false,
                },
                ticks: {
                    color: "#6b7280",
                },
            },
            x: {
                grid: {
                    display: false,
                },
                border: {
                    display: false,
                },
                ticks: {
                    color: "#6b7280",
                },
            },
        },
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-semibold">{t('pages.dashboard.active_users')}</h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <div className="flex items-center gap-2">

                        <div className="flex flex-col space-y-1.5">
                            <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.start_date')}</label>
                            <FloatingDatePicker
                                date={startDateObj}
                                setValue={handleStartDateChange}
                                name="startDate"
                                maxDate={endDateObj}
                            />
                        </div>
                        <div className="flex flex-col space-y-1.5">
                            <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.end_date')}</label>
                            <FloatingDatePicker
                                date={endDateObj}
                                setValue={handleEndDateChange}
                                name="endDate"
                                minDate={startDateObj}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div className="h-[300px]">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-pulse text-gray-500">
                            <Spinner />
                        </div>
                    </div>
                ) : data.rawData?.length > 0 ? (
                    <Line data={chartData} options={options} />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-gray-500">{t('components.table.fields.no_data_available')}</div>
                    </div>
                )}
            </div>
        </div>
    );
} 