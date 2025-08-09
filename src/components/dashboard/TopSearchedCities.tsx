"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from 'next-intl';

import { useTopSearchedCities } from "../hooks/statistics/useTopSearchedCities";
import FloatingDatePicker from "../common/floatingDatePicker";
import { formatDateToLocalISOString } from "@/utils/dateUtils";
import { Spinner } from "../common/loading";

interface CityDataPoint {
    cityId: string;
    cityName: string;
    searchCount: number;
}

interface TopSearchedCitiesData {
    from: CityDataPoint[];
    to: CityDataPoint[];
}

export function TopSearchedCities() {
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

    const { data, loading, getTopSearchedCities } = useTopSearchedCities({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
    });

    // Handle date change for start date
    const handleStartDateChange = (name: string, date?: Date) => {
        console.log("name", name);
        if (date) {
            const formattedDate = formatDateToLocalISOString(date);
            setDateRange(prev => ({ ...prev, startDate: formattedDate }));
            setStartDateObj(date);
        }
    };

    // Handle date change for end date
    const handleEndDateChange = (name: string, date?: Date) => {
        console.log("name", name);
        if (date) {
            const formattedDate = formatDateToLocalISOString(date);
            setDateRange(prev => ({ ...prev, endDate: formattedDate }));
            setEndDateObj(date);
        }
    };

    // Trigger API call when dates change
    useEffect(() => {
        getTopSearchedCities();
    }, [dateRange.startDate, dateRange.endDate, getTopSearchedCities]);

    // Process data to extract from and to destinations
    const processData = () => {
        if (!data) return { fromCity: null, toCity: null };

        const typedData = data as TopSearchedCitiesData;
        return {
            fromCity: typedData.from,
            toCity: typedData.to
        };
    };

    const { fromCity, toCity } = processData();

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC] h-full">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                <h2 className="text-xl font-semibold">{t('pages.dashboard.top_searched_cities')}</h2>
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
                        {Array.isArray(fromCity) && fromCity.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-medium text-gray-800">{t('components.table.fields.from_cities')}</h3>
                                {fromCity.map((item: CityDataPoint, index: number) => (
                                    <div key={item.cityId || index} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-700 font-medium capitalize">
                                                {item.cityName}
                                            </span>
                                            <span className="font-semibold text-gray-900">
                                                {item.searchCount}
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                style={{
                                                    width: `${(item.searchCount / Math.max(...fromCity.map(city => city.searchCount))) * 100}%`,
                                                    transition: 'width 0.8s',
                                                }}
                                                className="h-full bg-teal-500 rounded-full"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {Array.isArray(toCity) && toCity.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-medium text-gray-800">{t('components.table.fields.to_cities')}</h3>
                                {toCity.map((item: CityDataPoint, index: number) => (
                                    <div key={item.cityId || index} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-700 font-medium capitalize">
                                                {item.cityName}
                                            </span>
                                            <span className="font-semibold text-gray-900">
                                                {item.searchCount}
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                style={{
                                                    width: `${(item.searchCount / Math.max(...toCity.map(city => city.searchCount))) * 100}%`,
                                                    transition: 'width 0.8s',
                                                }}
                                                className="h-full bg-teal-500 rounded-full"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {(!Array.isArray(fromCity) || fromCity.length === 0) &&
                            (!Array.isArray(toCity) || toCity.length === 0) && (
                                <div className="flex items-center justify-center h-full">
                                    <div className="text-gray-500">{t('components.table.fields.no_data_available')}</div>
                                </div>
                            )}
                    </>
                )}
            </div>
        </div >
    );
} 