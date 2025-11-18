'use client';

import React, { useEffect, useMemo, useState } from 'react';
import axiosInstance from '@/libs/axiosInstance';
import { useTranslations } from 'next-intl';
import { Spinner } from '../common/loading';
import { useDebounce } from '../hooks/common/use-debounce';

import { Popover, PopoverContent, PopoverTrigger } from '../common/popover';
import { CornerDownRight } from 'lucide-react';
import { Select, SelectTrigger, SelectValue } from '../common/select';

interface ICountry {
    id: string;
    label: string;
    labelAr: string;
    code: string;
    isVisible: boolean;
    cities: ICity[];
}

interface ICity {
    id: string;
    label: string;
    labelAr: string;
    code: string;
    isVisible: boolean;
}

function ToggleCitiesVisibility({ locale }: { locale: string }) {

    const [countries, setCountries] = useState<ICountry[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [open, setOpen] = useState(false);

    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 300);

    const t = useTranslations('translations');

    /** ===========================
     * Prefetch Countries + Cities
     ============================ */
    const fetchVisibilityData = async () => {
        try {
            setLoading(true);

            const res = await axiosInstance.get(`/admin/location/visibility`);

            const formatted: ICountry[] = res.data?.data?.countries?.map((country: any) => {
                const countryData =
                    country.cities && country.cities.length > 0
                        ? country.cities[0].country
                        : country;

                return {
                    ...countryData,
                    id: countryData.id,
                    label: countryData.label,
                    labelAr: countryData.labelAr,
                    code: countryData.code,
                    isVisible: countryData.isVisible,
                    cities: (country.cities || []).map((city: any) => ({
                        id: city.id,
                        label: city.label,
                        labelAr: city.labelAr,
                        code: city.code,
                        isVisible: city.isVisible,
                    })),
                };
            });

            setCountries(formatted);
        } catch (e) {
            console.error('Failed to fetch data:', e);
        } finally {
            setLoading(false);
        }
    };

    // Prefetch before opening
    useEffect(() => {
        fetchVisibilityData();
    }, []);

    /** ===========================
     * Filtered Data — Fast Version
     ============================ */
    const filteredData = useMemo(() => {
        if (!open) return countries; // ❗ important — do not filter until dropdown is open

        return (countries || [])
            .map(country => ({
                ...country,
                cities: country.cities.filter(city =>
                    (locale === "ar" ? city.labelAr : city.label)
                        .toLowerCase()
                        .includes(debouncedSearch.toLowerCase())
                )
            }))
            .filter(country =>
                country.cities.length > 0 ||
                country.label?.toLowerCase().includes(debouncedSearch.toLowerCase())
            );
    }, [countries, debouncedSearch, locale, open]); // ❗ added `open`

    /** ===========================
     * Toggle Country
     ============================ */
    const toggleCountry = async (country: ICountry) => {
        try {
            setUpdatingId(country.id);

            await axiosInstance.put(
                `/admin/location/countries/${country.id}/visibility`,
                { isVisible: !country.isVisible }
            );

            setCountries(prev =>
                prev.map(c =>
                    c.id === country.id ? { ...c, isVisible: !c.isVisible } : c
                )
            );
        } catch (err) {
            console.error(err);
        } finally {
            setUpdatingId(null);
        }
    };

    /** ===========================
     * Toggle City
     ============================ */
    const toggleCity = async (countryId: string, city: ICity) => {
        try {
            setUpdatingId(city.id);

            await axiosInstance.put(
                `/admin/location/cities/${city.id}/visibility`,
                { isVisible: !city.isVisible }
            );

            setCountries(prev =>
                prev.map(country =>
                    country.id === countryId
                        ? {
                            ...country,
                            cities: country.cities.map(c =>
                                c.id === city.id ? { ...c, isVisible: !c.isVisible } : c
                            ),
                        }
                        : country
                )
            );
        } catch (err) {
            console.error(err);
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="w-full space-y-6 my-5">

            <h2 className="text-xl font-semibold">Toggle Countries & Cities Visibility</h2>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <div className="w-full border rounded-md h-14 px-3 flex items-center justify-between cursor-pointer">
                        <span className="text-gray-500">
                            {t('common.buttons.select_country')}
                        </span>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-gray-500"
                        >
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </div>
                </PopoverTrigger>

                <PopoverContent
                    side="bottom"
                    align="start"
                    avoidCollisions={false}
                    sideOffset={4}
                    className="w-[var(--radix-popover-trigger-width)] p-0 max-h-96 overflow-y-auto"
                >
                    {loading && (
                        <div className="flex justify-center py-4">
                            <Spinner />
                        </div>
                    )}

                    {!loading && (
                        <div className="space-y-2">

                            {filteredData?.length === 0 && (
                                <div className="p-4 text-center text-gray-500">
                                    No data found.
                                </div>
                            )}

                            {filteredData?.map(country => (
                                <div key={country.id} className="border-b pb-2">

                                    {/* ===== Country Row ===== */}
                                    <div className="flex justify-between items-center p-3 bg-primary-100 rounded-md">
                                        <div className="font-semibold w-full text-sm flex justify-between items-center px-2 capitalize">
                                            <span>{country.label}</span>
                                            <span>{country.labelAr}</span>
                                        </div>

                                        <button
                                            className={`
                                                w-10 h-5 flex items-center rounded-full p-1
                                                disabled:opacity-50 disabled:cursor-wait transition 
                                                ${country.isVisible ? 'bg-primary-400' : 'bg-gray-400'}
                                            `}
                                            onClick={() => toggleCountry(country)}
                                            disabled={updatingId === country.id}
                                        >
                                            <div
                                                className={`
                                                    bg-white w-4 h-4 rounded-full shadow-md transform transition
                                                    ${country.isVisible ? 'translate-x-4' : 'translate-x-0'}
                                                `}
                                            />
                                        </button>
                                    </div>

                                    {/* ===== Cities ===== */}
                                    <div className="pl-6 mt-1 space-y-1">
                                        {country.cities.map(city => (
                                            <div
                                                key={city.id}
                                                className="flex justify-between items-center px-2 py-1 capitalize"
                                            >
                                                <div className="flex items-center gap-1 text-sm font-medium">
                                                    <CornerDownRight size={16} />
                                                    <span>{city.label}</span>
                                                </div>

                                                <span className="text-sm">{city.labelAr}</span>

                                                <button
                                                    className={`
                                                        w-10 h-5 flex items-center rounded-full p-1 ml-2
                                                        disabled:opacity-50 disabled:cursor-wait transition 
                                                        ${city.isVisible ? 'bg-primary-400' : 'bg-gray-400'}
                                                    `}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleCity(country.id, city);
                                                    }}
                                                    disabled={updatingId === city.id}
                                                >
                                                    <div
                                                        className={`
                                                            bg-white w-4 h-4 rounded-full shadow-md transform transition
                                                            ${city.isVisible ? 'translate-x-4' : 'translate-x-0'}
                                                        `}
                                                    />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                </div>
                            ))}
                        </div>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}

export default ToggleCitiesVisibility;
