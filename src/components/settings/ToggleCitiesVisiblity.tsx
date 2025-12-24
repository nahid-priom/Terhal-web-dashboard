'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axiosInstance from '@/libs/axiosInstance';
import { Spinner } from '../common/loading';
import { CornerDownLeft, CornerDownRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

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
    const t = useTranslations('translations');

    const [countries, setCountries] = useState<ICountry[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [open, setOpen] = useState(false);

    /* =========================
       CACHE
    ========================= */

    const loadCached = () => {
        try {
            const cached = sessionStorage.getItem('visibility-cache');
            return cached ? JSON.parse(cached) : null;
        } catch {
            return null;
        }
    };

    const saveCache = (data: ICountry[]) => {
        sessionStorage.setItem('visibility-cache', JSON.stringify(data));
    };

    /* =========================
       FETCH
    ========================= */

    const fetchVisibilityData = async (showLoader = false) => {
        try {
            if (showLoader) setLoading(true);

            const res = await axiosInstance.get('/admin/location/visibility');

            const formatted: ICountry[] =
                res.data?.data?.countries?.map((country: any) => {
                    const countryData =
                        country.cities?.length > 0
                            ? country.cities[0].country
                            : country;

                    return {
                        ...countryData,
                        cities: (country.cities || []).map((city: any) => ({
                            id: city.id,
                            label: city.label,
                            labelAr: city.labelAr,
                            code: city.code,
                            isVisible: city.isVisible,
                        })),
                    };
                }) || [];

            setCountries(formatted);
            saveCache(formatted);
        } catch (e) {
            console.error('Failed:', e);
        } finally {
            setLoading(false);
        }
    };

    /* =========================
       INITIAL LOAD
    ========================= */

    useEffect(() => {
        const cached = loadCached();

        if (cached) {
            setCountries(cached);
            setLoading(false);
            fetchVisibilityData(false); // background refresh
        } else {
            fetchVisibilityData(true);
        }
    }, []);

    /* =========================
       MEMOIZED FILTER
    ========================= */

    const filteredData = useMemo(() => {
        return countries.filter(country => country.cities.length > 0);
    }, [countries]);

    /* =========================
       TOGGLES (OPTIMISTIC)
    ========================= */

    const toggleCountry = useCallback(async (country: ICountry) => {
        setUpdatingId(country.id);

        // Optimistic update
        setCountries(prev =>
            prev.map(c =>
                c.id === country.id ? { ...c, isVisible: !c.isVisible } : c
            )
        );

        try {
            await axiosInstance.put(
                `/admin/location/countries/${country.id}/visibility`,
                { isVisible: !country.isVisible }
            );
        } finally {
            setUpdatingId(null);
        }
    }, []);

    const toggleCity = useCallback(
        async (countryId: string, city: ICity) => {
            setUpdatingId(city.id);

            // Optimistic update
            setCountries(prev =>
                prev.map(country =>
                    country.id === countryId
                        ? {
                            ...country,
                            cities: country.cities.map(c =>
                                c.id === city.id
                                    ? { ...c, isVisible: !c.isVisible }
                                    : c
                            ),
                        }
                        : country
                )
            );

            try {
                await axiosInstance.put(
                    `/admin/location/cities/${city.id}/visibility`,
                    { isVisible: !city.isVisible }
                );
            } finally {
                setUpdatingId(null);
            }
        },
        []
    );

    /* =========================
       UI
    ========================= */

    return (
        <div className="w-full space-y-6 my-5">
            <h2 className="text-xl font-semibold">
                {t('components.table.fields.toggle_cities_coutries')}
            </h2>

            <div className="relative">
                <div
                    onClick={() => setOpen(o => !o)}
                    className="w-full border rounded-md h-14 px-3 flex items-center justify-between cursor-pointer"
                >
                    <span className="text-gray-500">
                        {t('common.buttons.select_country')}
                    </span>
                    <svg
                        width="18"
                        height="18"
                        className={`transition-transform ${open ? 'rotate-180' : ''
                            }`}
                    >
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </div>

                {open && (
                    <div className="absolute left-0 mt-2 w-full bg-white border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                        {loading ? (
                            <div className="flex justify-center py-6">
                                <Spinner />
                            </div>
                        ) : (
                            filteredData.map(country => (
                                <div key={country.id} className="border-b p-3">
                                    {/* Country */}
                                    <div className="flex justify-start gap-3 items-center bg-primary-100 rounded-md px-3 py-2">
                                        <div className="text-sm font-semibold flex justify-between w-full">
                                            <span>{country.label}</span>
                                            <span>{country.labelAr}</span>
                                        </div>

                                        <button
                                            disabled={updatingId === country.id}
                                            onClick={() => toggleCountry(country)}
                                            className={`w-10 h-5 rounded-full transition ${country.isVisible
                                                ? 'bg-primary-400'
                                                : 'bg-gray-400'
                                                }`}
                                        >
                                            <div
                                                className={`bg-white w-4 h-4 rounded-full transition ${country.isVisible
                                                    ? 'ltr:translate-x-5 rtl:-translate-x-5'
                                                    : 'ltr:translate-x-1 rtl:-translate-x-1'
                                                    }`}
                                            />
                                        </button>
                                    </div>

                                    {/* Cities */}
                                    <div className="pl-6 mt-2 space-y-1">
                                        {country.cities.map(city => (
                                            <div
                                                key={city.id}
                                                className="flex justify-between items-center text-sm"
                                            >
                                                <div className="flex items-center gap-1">
                                                    {locale === 'en' ? (
                                                        <CornerDownRight size={14} />
                                                    ) : (
                                                        <CornerDownLeft size={14} />
                                                    )}
                                                    <span>{city.label}</span>
                                                </div>

                                                <span>{city.labelAr}</span>

                                                <button
                                                    disabled={updatingId === city.id}
                                                    onClick={() =>
                                                        toggleCity(country.id, city)
                                                    }
                                                    className={`w-10 h-5 rounded-full transition ${city.isVisible
                                                        ? 'bg-primary-400'
                                                        : 'bg-gray-400'
                                                        }`}
                                                >
                                                    <div
                                                        className={`bg-white w-4 h-4 rounded-full transition ${city.isVisible
                                                            ? 'ltr:translate-x-5 rtl:-translate-x-5'
                                                            : 'ltr:translate-x-1 rtl:-translate-x-1'
                                                            }`}
                                                    />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default ToggleCitiesVisibility;
