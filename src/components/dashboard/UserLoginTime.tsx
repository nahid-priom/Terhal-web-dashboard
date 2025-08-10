"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from 'next-intl';
import { useUserLoginTime } from "../hooks/statistics/useUserLoginTime";
import FloatingDatePicker from "../common/floatingDatePicker";
import { useUsers } from "../hooks/users/useUsers";
import SimpleSelectOption from "../common/simpleSelectOption";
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
import { Line } from "react-chartjs-2";
import { getTimezoneConsistentDateString } from "@/utils/dateUtils";
import { Spinner } from "../common/loading";
import { usePdfExportStore } from "@/store/pdfExportStore";

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

interface UserLoginData {
    userId: string;
    username: string;
    email: string;
    loginTime: string;
    duration: string;
    device: string;
    ipAddress: string;
}

interface ChartDataModel {
    chartData: {
        labels: string[];
        datasets: {
            label: string;
            data: number[];
            backgroundColor?: string;
            borderColor?: string;
            tension?: number;
        }[];
    };
    rawData: UserLoginData[];
}

interface User {
    id: string;
    userName?: string;
    agencyName?: string;
    firstName?: string;
    lastName?: string;
}

// Fallback data in case of error
const fallbackData: ChartDataModel = {
    chartData: {
        labels: [],
        datasets: [
            {
                label: "Login Count",
                data: [],
                backgroundColor: "rgba(99, 102, 241, 0.2)",
                borderColor: "rgb(99, 102, 241)",
                tension: 0.3
            }
        ]
    },
    rawData: []
};

export function UserLoginTime() {
    const t = useTranslations('translations');
    const { isPdfExportMode } = usePdfExportStore();
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // API requires string dates
    const [dateRange, setDateRange] = useState({
        startDate: getTimezoneConsistentDateString(firstDayOfMonth),
        endDate: getTimezoneConsistentDateString(lastDayOfMonth)
    });

    // Date objects for the date pickers
    const [startDateObj, setStartDateObj] = useState(firstDayOfMonth);
    const [endDateObj, setEndDateObj] = useState(lastDayOfMonth);
    const [selectedUserId, setSelectedUserId] = useState<string | undefined>(undefined);

    const { userLoginTime, loading, isError, getUserLoginTime } = useUserLoginTime({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        userId: selectedUserId
    });

    const { data: usersData, isLoading: usersLoading } = useUsers({
        page: 1,
        take: 50,
        all: true
    });

    // Use the actual data or fallback data if there's an error or data is not available
    const data = (userLoginTime && !isError) ? userLoginTime : fallbackData;

    // Transform the data for the chart if needed
    const chartData = data.chartData || fallbackData.chartData;

    const usersOptions: any[] = [
        { id: "all", agencyName: "" },
        ...(!usersLoading && usersData?.data ? usersData.data : [])
    ];

    const getSelectedUserLabel = () => {
        if (!selectedUserId) return t('components.table.fields.select_user');
        const user: any = usersOptions.find((u: any) => String(u.id) === String(selectedUserId));
        const label = (user?.agencyName || user?.userName || (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : '')) as string;
        return label || t('components.table.fields.select_user');
    };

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

    // Handle user change with SimpleSelectOption
    const handleUserChange = (value: string, selectedItem: any) => {
        console.log(value, selectedItem);
        setSelectedUserId(value === "all" ? undefined : value);
    };

    // Trigger API call when dates or user change
    useEffect(() => {
        getUserLoginTime();
    }, [dateRange.startDate, dateRange.endDate, selectedUserId, getUserLoginTime]);

    // Chart options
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
                title: {
                    display: true,
                    text: 'Login Count'
                },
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
                title: {
                    display: true,
                    text: 'Date'
                },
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

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-semibold">{t('pages.dashboard.user_login_activity')}</h2>
                    <p className="text-sm text-gray-500 mt-1">{t('components.table.fields.number_of_logins_per_day')}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <div className="flex flex-col sm:flex-row items-center gap-2">
                        <div className="w-full sm:w-auto">
                            {isPdfExportMode ? (
                                <div className="flex flex-col space-y-1.5">
                                    <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.select_user')}</label>
                                    <div className="flex rtl:flex-row-reverse h-14 w-full sm:w-44 items-center rounded-xl border border-input bg-background px-3 text-sm">
                                        {getSelectedUserLabel()}
                                    </div>
                                </div>
                            ) : (
                                <SimpleSelectOption
                                    name="userId"
                                    label={t('components.table.fields.select_user')}
                                    options={[{ id: "all", agencyName: "All Users" }, ...(!usersLoading && usersData?.data ? usersData.data : [])]}
                                    displayValue={(item: User) => item.agencyName || item.userName || (item.firstName && item.lastName ? `${item.firstName} ${item.lastName}` : "")}
                                    valueKey="id"
                                    value={selectedUserId || "all"}
                                    onChange={handleUserChange}
                                    searchable
                                    searchByDisplayValue
                                    className="w-full sm:w-[200px]"
                                />
                            )}
                        </div>

                        <div className="flex items-center gap-2 mt-3 sm:mt-0">
                            <div className="flex flex-col space-y-1.5">
                                <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.start_date')}</label>
                                <FloatingDatePicker
                                    name="startDate"
                                    date={startDateObj}
                                    setValue={handleStartDateChange}
                                />
                            </div>

                            <div className="flex flex-col space-y-1.5">
                                <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.end_date')}</label>
                                <FloatingDatePicker
                                    name="endDate"
                                    date={endDateObj}
                                    setValue={handleEndDateChange}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="h-[300px]">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-pulse text-gray-500">
                            <Spinner

                            />
                        </div>
                    </div>
                ) : chartData.labels.length > 0 ? (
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