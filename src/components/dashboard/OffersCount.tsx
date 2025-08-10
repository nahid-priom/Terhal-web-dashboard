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
import { useOffersCount } from "../hooks/statistics/useOffersCount";
import FloatingDatePicker from "../common/floatingDatePicker";
import SimpleSelectOption from "../common/simpleSelectOption";
import { formatDateToLocalISOString } from "@/utils/dateUtils";
import { usePdfExportStore } from "@/store/pdfExportStore";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

// Fallback data in case of error
const fallbackData = {
    chartData: {
        labels: [],
        datasets: [
            {
                label: "Offers",
                data: []
            }
        ]
    },
    rawData: [],
    totalOffers: 0,
    averagePerTimeframe: 0
};

export function OffersCount({ pdfMode: pdfModeProp = false }: { pdfMode?: boolean }) {
    const t = useTranslations('translations');
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // API requires string dates
    const [dateRange, setDateRange] = useState({
        startDate: formatDateToLocalISOString(firstDayOfMonth),
        endDate: formatDateToLocalISOString(lastDayOfMonth)
    });

    // Date objects for the date pickers
    const [startDateObj, setStartDateObj] = useState(firstDayOfMonth);
    const [endDateObj, setEndDateObj] = useState(lastDayOfMonth);

    // Selected timeframe
    const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">("daily");

    const { isPdfExportMode } = usePdfExportStore();
    const pdfMode = pdfModeProp || isPdfExportMode;

    const {
        offersData,
        loading,
        isError,
        getOffersCount
    } = useOffersCount({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        timeframe: timeframe
    });

    // Use the actual data or fallback data if there's an error or data is not available
    const data = (offersData && !isError) ? offersData : fallbackData;

    // Handle date change for start date
    const handleStartDateChange = (name: string, date?: Date) => {
        console.log(name, date);
        if (date) {
            const formattedDate = formatDateToLocalISOString(date);
            setDateRange(prev => ({ ...prev, startDate: formattedDate }));
            setStartDateObj(date);
        }
    };

    // Handle date change for end date
    const handleEndDateChange = (name: string, date?: Date) => {
        console.log(name, date);
        if (date) {
            const formattedDate = formatDateToLocalISOString(date);
            setDateRange(prev => ({ ...prev, endDate: formattedDate }));
            setEndDateObj(date);
        }
    };

    // Handle timeframe change
    const handleTimeframeChange = (value: "daily" | "weekly" | "monthly") => {
        setTimeframe(value);
    };

    // Trigger API call when dates or selections change
    useEffect(() => {
        getOffersCount();
    }, [dateRange.startDate, dateRange.endDate, timeframe, getOffersCount]);

    const chartData = {
        labels: data.chartData?.labels || [],
        datasets: [
            {
                label: "Number of Offers",
                data: data.chartData?.datasets[0]?.data || [],
                backgroundColor: "rgba(99, 102, 241, 0.4)",
                borderColor: "rgb(99, 102, 241)",
                borderWidth: 2,
                pointBackgroundColor: "rgb(99, 102, 241)",
                pointBorderColor: "#fff",
                pointHoverBackgroundColor: "#fff",
                pointHoverBorderColor: "rgb(99, 102, 241)",
                tension: 0.4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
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
                    maxRotation: 45,
                    minRotation: 45,
                },
            },
        },
    };

    const timeframeOptions = [
        { value: "daily", label: t('components.table.fields.daily') },
        { value: "weekly", label: t('components.table.fields.weekly') },
        { value: "monthly", label: t('components.table.fields.monthly') }
    ];

    // Get the display label for the current timeframe
    const getTimeframeLabel = (value: string) => {
        const option = timeframeOptions.find(option => option.value === value);
        return option ? option.label : value;
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold">{t('pages.dashboard.number_of_offers')}</h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                        <div className="w-full sm:w-auto">
                            <div className="flex flex-col space-y-1.5">
                                <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.start_date')}</label>
                                <FloatingDatePicker
                                    date={startDateObj}
                                    setValue={handleStartDateChange}
                                    name="startDate"
                                    maxDate={endDateObj}
                                />
                            </div>
                        </div>
                        <div className="w-full sm:w-auto">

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
                        <div className="w-full sm:w-auto">
                            <div className="flex flex-col space-y-1.5">
                                <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.timeframe')}</label>

                                {pdfMode ? (
                                    <div className="flex rtl:flex-row-reverse h-14 w-full sm:w-44 items-center  rounded-xl border border-input bg-background px-3  text-sm">
                                        {getTimeframeLabel(timeframe)}
                                    </div>
                                ) : (
                                    <SimpleSelectOption
                                        name="timeframe"
                                        value={timeframe}
                                        onChange={(value) => handleTimeframeChange(value as "daily" | "weekly" | "monthly")}
                                        options={timeframeOptions}
                                        displayValue={(option) => option.label}
                                        valueKey="value"
                                        className="w-full sm:w-44"
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">

                <div className="h-[400px] relative">
                    {loading ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        data.chartData?.labels?.length === 0 ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-gray-500">{t('components.table.fields.no_data_available')}</p>
                            </div>
                        ) : (
                            <Line data={chartData} options={options} />
                        )
                    )}
                </div>
            </div>
        </div>
    );
} 