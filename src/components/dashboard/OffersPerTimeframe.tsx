"use client";

import React, { useState, useEffect } from "react";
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
import { useOffersPerTimeframe } from "../hooks/statistics/useOffersPerTimeframe";
import { useAgencies } from "../hooks/agencies/useAgencies";
import FloatingDatePicker from "../common/floatingDatePicker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../common/floatingSelect";
import { FileText } from "lucide-react";
import { formatDateToLocalISOString } from "@/utils/dateUtils";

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
    averageOffersPerTimeframe: 0
};

export function OffersPerTimeframe() {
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

    // Selected timeframe and agency ID
    const [timeframe, setTimeframe] = useState<"hour" | "day" | "week" | "month">("day");
    const [selectedAgencyId, setSelectedAgencyId] = useState<string>("");

    // Get agencies for dropdown
    const { data: agenciesData } = useAgencies({
        all: true
    });

    const {
        offersData,
        loading,
        isError,
        getOffersPerTimeframe
    } = useOffersPerTimeframe({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        timeframe: timeframe,
        agencyId: selectedAgencyId || undefined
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
    const handleTimeframeChange = (value: "hour" | "day" | "week" | "month") => {
        setTimeframe(value);
    };

    // Handle agency change
    const handleAgencyChange = (value: string) => {
        setSelectedAgencyId(value);
    };

    // Trigger API call when dates or selections change
    useEffect(() => {
        getOffersPerTimeframe();
    }, [dateRange.startDate, dateRange.endDate, timeframe, selectedAgencyId, getOffersPerTimeframe]);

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
        { value: "hour", label: "Hourly" },
        { value: "day", label: "Daily" },
        { value: "week", label: "Weekly" },
        { value: "month", label: "Monthly" }
    ];

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-semibold">Offers Per Timeframe</h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                        <div className="w-full sm:w-auto">
                            <FloatingDatePicker
                                date={startDateObj}
                                setValue={handleStartDateChange}
                                name="startDate"
                                maxDate={endDateObj}
                            />
                        </div>
                        <div className="w-full sm:w-auto">
                            <FloatingDatePicker
                                date={endDateObj}
                                setValue={handleEndDateChange}
                                name="endDate"
                                minDate={startDateObj}
                            />
                        </div>
                        <div className="w-full sm:w-auto">
                            <div className="flex flex-col space-y-1.5">
                                <label className="text-sm font-medium text-[#344054]">Timeframe</label>
                                <Select
                                    value={timeframe}
                                    onValueChange={(value) => handleTimeframeChange(value as "hour" | "day" | "week" | "month")}
                                >
                                    <SelectTrigger className="h-12 w-full sm:w-44">
                                        <SelectValue placeholder="Select Timeframe" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {timeframeOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="w-full sm:w-auto">
                            <div className="flex flex-col space-y-1.5">
                                <label className="text-sm font-medium text-[#344054]">Select Agency</label>
                                <Select
                                    value={selectedAgencyId}
                                    onValueChange={handleAgencyChange}
                                >
                                    <SelectTrigger className="h-12 w-full sm:w-64">
                                        <SelectValue placeholder="Select Agency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">
                                            All Agencies
                                        </SelectItem>
                                        {agenciesData?.data?.map((agency: any) => (
                                            <SelectItem key={agency.id} value={agency.id}>
                                                <div className="flex items-center gap-2">
                                                    {agency?.avatar?.filePath && (
                                                        <img
                                                            src={agency.avatar.filePath}
                                                            alt=""
                                                            className="size-8 rounded-full border"
                                                        />
                                                    )}
                                                    <div>
                                                        <p className="font-medium">{agency.username}</p>
                                                        <p className="text-sm text-gray-500">{agency.email}</p>
                                                    </div>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500">Total Offers</p>
                        <p className="text-2xl font-semibold">{data.totalOffers || 0}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500">
                            {timeframe === "hour" && "Average Offers per Hour"}
                            {timeframe === "day" && "Average Offers per Day"}
                            {timeframe === "week" && "Average Offers per Week"}
                            {timeframe === "month" && "Average Offers per Month"}
                        </p>
                        <p className="text-2xl font-semibold">{data.averageOffersPerTimeframe?.toFixed(2) || 0}</p>
                    </div>
                </div>

                <div className="h-[400px] relative">
                    {loading ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        data.chartData?.labels?.length === 0 ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-gray-500">No data available</p>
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