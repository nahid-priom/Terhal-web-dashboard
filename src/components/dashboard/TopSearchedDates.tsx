"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from 'next-intl';

import { useTopSearchedDates } from "../hooks/statistics/useTopSearchedDates";
import FloatingDatePicker from "../common/floatingDatePicker";
import { Spinner } from "../common/loading";

interface DateDataPoint {
    fromDate: string;
    toDate: string;
    searchCount: number;
}

interface TopSearchedDatesData {
    startDates: DateDataPoint[];
    endDates: DateDataPoint[];
}

export function TopSearchedDates() {
    const t = useTranslations('translations');
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // API requires string dates
    const [dateRange, setDateRange] = useState({
        startDate: formatDateForAPI(firstDayOfMonth),
        endDate: formatDateForAPI(lastDayOfMonth)
    });

    // Date objects for the date pickers
    const [startDateObj, setStartDateObj] = useState(firstDayOfMonth);
    const [endDateObj, setEndDateObj] = useState(lastDayOfMonth);

    // Helper function to format dates in a timezone-safe way
    function formatDateForAPI(date: Date): string {
        // Create date string in YYYY-MM-DD format using local timezone values
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    const { data, loading, getTopSearchedDates } = useTopSearchedDates({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
    });

    // Handle date change for start date
    const handleStartDateChange = (name: string, date?: Date) => {
        console.log("name", name);
        if (date) {
            const formattedDate = formatDateForAPI(date);
            setDateRange(prev => ({ ...prev, startDate: formattedDate }));
            setStartDateObj(date);
        }
    };

    // Handle date change for end date
    const handleEndDateChange = (name: string, date?: Date) => {
        console.log("name", name);
        if (date) {
            const formattedDate = formatDateForAPI(date);
            setDateRange(prev => ({ ...prev, endDate: formattedDate }));
            setEndDateObj(date);
        }
    };

    // Trigger API call when dates change
    useEffect(() => {
        getTopSearchedDates();
    }, [dateRange.startDate, dateRange.endDate, getTopSearchedDates]);

    // Format date nicely for display
    const formatDateRange = (fromDate: string, toDate: string) => {
        const from = new Date(fromDate);
        const to = new Date(toDate);

        // Format: "Apr 29 - Apr 30, 2025"
        return `${from.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${to.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    };

    // Process data
    const processData = () => {
        if (!data) return { startDates: null, endDates: null };

        const typedData = data as TopSearchedDatesData;
        return {
            startDates: typedData.startDates,
            endDates: typedData.endDates
        };
    };

    const { startDates, endDates } = processData();

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC] h-full">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                <h2 className="text-xl font-semibold">{t('pages.dashboard.top_searched_dates')}</h2>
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
            <div className="space-y-8 mt-8">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-pulse text-gray-500">
                            <Spinner
                            />
                        </div>
                    </div>
                ) : (
                    <>
                        {Array.isArray(startDates) && startDates.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-medium text-gray-800">{t('components.table.fields.top_start_dates')}</h3>
                                {startDates.map((item: DateDataPoint, index: number) => (
                                    <div key={index} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-700 font-medium">
                                                {formatDateRange(item.fromDate, item.toDate)}
                                            </span>
                                            <span className="font-semibold text-gray-900">
                                                {item.searchCount}
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                style={{
                                                    width: `${(item.searchCount / Math.max(...startDates.map(date => date.searchCount))) * 100}%`,
                                                    transition: 'width 0.8s',
                                                }}
                                                className="h-full bg-blue-500 rounded-full"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {Array.isArray(endDates) && endDates.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-medium text-gray-800">{t('components.table.fields.top_end_dates')}</h3>
                                {endDates.map((item: DateDataPoint, index: number) => (
                                    <div key={index} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-700 font-medium">
                                                {formatDateRange(item.fromDate, item.toDate)}
                                            </span>
                                            <span className="font-semibold text-gray-900">
                                                {item.searchCount}
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                style={{
                                                    width: `${(item.searchCount / Math.max(...endDates.map(date => date.searchCount))) * 100}%`,
                                                    transition: 'width 0.8s',
                                                }}
                                                className="h-full bg-indigo-500 rounded-full"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {(!Array.isArray(startDates) || startDates.length === 0) &&
                            (!Array.isArray(endDates) || endDates.length === 0) && (
                                <div className="flex items-center justify-center h-full">
                                    <div className="text-gray-500">{t('components.table.fields.no_data_available')}</div>
                                </div>
                            )}
                    </>
                )}
            </div>
        </div>
    );
} 