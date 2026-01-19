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
import { useAgencyResponseTime } from "../hooks/statistics/useAgencyResponseTime";
import { useAgencies } from "../hooks/agencies/useAgencies";
import { useRequests } from "../hooks/requests/useRequests";
import FloatingDatePicker from "../common/floatingDatePicker";
import SimpleSelectOption from "../common/simpleSelectOption";
import { formatDateToLocalISOString } from "@/utils/dateUtils";
import { Spinner } from "../common/loading";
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
                label: "Count",
                data: []
            }
        ]
    },
    rawData: [],
    averageResponseTime: 0,
    averageResponseTimeInSeconds: 0,
    totalResponses: 0
};

export function AgencyResponseTime() {
    const t = useTranslations('translations');
    const { isPdfExportMode } = usePdfExportStore();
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

    // Selected agency and request IDs
    const [selectedAgencyId, setSelectedAgencyId] = useState<string | undefined>(undefined);
    const [selectedRequestId, setSelectedRequestId] = useState<string | undefined>(undefined);

    // Get agencies for dropdown
    const { data: agenciesData } = useAgencies({
        all: true
    });

    // Get requests for dropdown
    const { data: requestsData } = useRequests({
        take: 50
    });

    const {
        responseTimeData,
        loading,
        isError,
        getResponseTimeData
    } = useAgencyResponseTime({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        agencyId: selectedAgencyId || undefined,
        request: selectedRequestId || undefined
    });

    // Use the actual data or fallback data if there's an error or data is not available
    const data = (responseTimeData && !isError) ? responseTimeData : fallbackData;

    // Add 'All' option to agencies and requests data
    const agenciesOptions = [{ id: 'all', agencyName: '', email: '', avatar: { filePath: '' } }, ...(agenciesData?.data || [])];
    const requestsOptions = [{ id: 'all', createdAt: new Date().toISOString() }, ...(requestsData?.data || [])];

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
    const localEndDate = new Date(
        endDateObj.getFullYear(),
        endDateObj.getMonth(),
        endDateObj.getDate()
    );
    const handleEndDateChange = (name: string, date?: Date) => {
        if (!date) return;

        // Create a local-only date without time
        const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        // Update state
        setEndDateObj(localDate);

        // Format as YYYY-MM-DD string (local)
        setDateRange(prev => ({
            ...prev,
            endDate: formatDateToLocalISOString(localDate)
        }));
    };






    // Handle agency change
    const handleAgencyChange = (value: string) => {
        setSelectedAgencyId(value === 'all' ? undefined : value);
    };

    // Handle request change
    const handleRequestChange = (value: string) => {
        setSelectedRequestId(value === 'all' ? undefined : value);
    };

    // Trigger API call when dates or selections change
    useEffect(() => {
        getResponseTimeData();
    }, [dateRange.startDate, dateRange.endDate, selectedAgencyId, selectedRequestId, getResponseTimeData]);

    const getSelectedAgencyLabel = () => {
        if (!selectedAgencyId) return t('components.table.fields.select_agency');
        const agency: any = agenciesOptions.find((a: any) => String(a.id) === String(selectedAgencyId));
        return agency?.agencyName || t('components.table.fields.select_agency');
    };

    const getSelectedRequestLabel = () => {
        if (!selectedRequestId) return t('components.table.fields.select_request');
        const request: any = requestsOptions.find((r: any) => String(r.id) === String(selectedRequestId));
        return request?.requestId;
    };

    const chartData = {
        labels: data.chartData?.labels || [],
        datasets: [
            {
                label: "Count",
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



    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-semibold">{t('pages.dashboard.agency_response_time')}</h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                        <div className="w-full sm:w-auto">
                            {isPdfExportMode ? (
                                <div className="flex flex-col space-y-1.5">
                                    <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.select_agency')}</label>
                                    <div className="flex rtl:flex-row-reverse h-14 w-full sm:w-44 items-center  rounded-xl border border-input bg-background px-3  text-sm">
                                        {getSelectedAgencyLabel()}
                                    </div>
                                </div>
                            ) : (
                                <SimpleSelectOption
                                    name="agency"
                                    label={t('components.table.fields.select_agency')}
                                    options={agenciesOptions}
                                    displayValue={(agency) => (
                                        <div className="flex items-center gap-2">
                                            {agency?.avatar?.filePath && (
                                                <img
                                                    src={agency.avatar.filePath}
                                                    alt=""
                                                    className="size-8 rounded-full border"
                                                />
                                            )}
                                            <div>
                                                <p className="font-medium">{(agency as { agencyName: string })?.agencyName || ''}</p>
                                            </div>
                                        </div>
                                    )}
                                    valueKey="id"
                                    value={selectedAgencyId || ''}
                                    onChange={(value) => handleAgencyChange(value)}
                                    className="w-full sm:w-64"
                                />
                            )}
                        </div>
                        <div className="w-full sm:w-auto">
                            {isPdfExportMode ? (
                                <div className="flex flex-col space-y-1.5">
                                    <label className="text-sm font-medium text-[#344054]">{t('components.table.fields.select_request')}</label>
                                    <div className="flex rtl:flex-row-reverse h-14 w-full sm:w-44 items-center  rounded-xl border border-input bg-background px-3  text-sm">
                                        {getSelectedRequestLabel()}
                                    </div>
                                </div>
                            ) : (
                                <SimpleSelectOption
                                    name="request"
                                    label={t('components.table.fields.select_request')}
                                    options={requestsOptions}
                                    displayValue={(request) => (
                                        <div className="flex flex-col">
                                            <p className="font-medium">Request #{(request as unknown as { requestId: string }).requestId}</p>
                                            <p className="text-sm text-gray-500">
                                                {(request as any)?.user?.firstName || ''}
                                                {(request as any)?.user?.lastName || ''}
                                            </p>
                                        </div>
                                    )}
                                    valueKey="id"
                                    value={selectedRequestId || ''}
                                    onChange={(value) => handleRequestChange(value)}
                                    className="w-full sm:w-64"
                                />
                            )}
                        </div>
                        <div className="flex items-center gap-2">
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
                                    date={localEndDate}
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
                            <Spinner />
                        </div>
                    </div>
                ) : data.chartData.labels.length > 0 ? (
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