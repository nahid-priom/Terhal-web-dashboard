'use client';

import React, { useEffect, useMemo, useState } from 'react';
import axiosInstance from '@/libs/axiosInstance';
import { Spinner } from '../common/loading';
import { CornerDownLeft, CornerDownRight } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../common/popover';
import { useTranslations } from 'next-intl';
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"; // shadcn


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
    const t = useTranslations('translations');

    const [search, setSearch] = useState('');


    /** ==================================================
     *  1) LOAD FROM CACHE FIRST (SUPER FAST)
     ================================================== */
    const loadCached = () => {
        const cached = sessionStorage.getItem("visibility-cache");
        if (!cached) return null;

        try {
            const parsed = JSON.parse(cached);
            return parsed;
        } catch {
            return null;
        }
    };

    /** ==================================================
     *  2) SAVE TO CACHE
     ================================================== */
    const saveCache = (data: any) => {
        sessionStorage.setItem("visibility-cache", JSON.stringify(data));
    };

    /** ==================================================
     *  3) API CALL ONLY IF no cache exists
     ================================================== */
    const fetchVisibilityData = async () => {
        try {
            setLoading(true);

            const res = await axiosInstance.get(`/admin/location/visibility`);

            const formatted: ICountry[] = res.data?.data?.countries?.map((country: any) => {
                const countryData =
                    country.cities?.length > 0 ? country.cities[0].country : country;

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
            });

            setCountries(formatted);
            saveCache(formatted);
        } catch (e) {
            console.error("Failed:", e);
        } finally {
            setLoading(false);
        }
    };

    /** ==================================================
     *  FIRST LOAD: load cache OR fetch API
     ================================================== */
    useEffect(() => {
        const cached = loadCached();

        if (cached) {
            setCountries(cached);
            setLoading(false);

            // Background refresh (without UI freeze)
            fetchVisibilityData();
        } else {
            fetchVisibilityData();
        }
    }, []);

    /** ==================================================
     *  Filter ONLY by search (not by open)
     ================================================== */
    const filteredData = countries
        .map(country => ({
            ...country,
            cities: country.cities.filter(city =>
                (locale === "ar" ? city.labelAr : city.label)
                    .toLowerCase()

            )
        }))
        .filter(country =>
            country.cities.length > 0 ||
            country.label
        );



    /** ==================================================
     *  Update Toggle Country and Save to Cache
     ================================================== */
    const toggleCountry = async (country: ICountry) => {
        try {
            setUpdatingId(country.id);

            await axiosInstance.put(
                `/admin/location/countries/${country.id}/visibility`,
                { isVisible: !country.isVisible }
            );

            setCountries(prev => {
                const updated = prev.map(c =>
                    c.id === country.id ? { ...c, isVisible: !c.isVisible } : c
                );
                saveCache(updated);
                return updated;
            });
        } finally {
            setUpdatingId(null);
        }
    };

    /** ==================================================
     *  Update Toggle City and Save to Cache
     ================================================== */
    const toggleCity = async (countryId: string, city: ICity) => {
        try {
            setUpdatingId(city.id);

            await axiosInstance.put(
                `/admin/location/cities/${city.id}/visibility`,
                { isVisible: !city.isVisible }
            );

            setCountries(prev => {
                const updated = prev.map(country =>
                    country.id === countryId
                        ? {
                            ...country,
                            cities: country.cities.map(c =>
                                c.id === city.id ? { ...c, isVisible: !c.isVisible } : c
                            ),
                        }
                        : country
                );

                saveCache(updated);
                return updated;
            });
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="w-full space-y-6 my-5">

            <h2 className="text-xl font-semibold">{t("components.table.fields.toggle_cities_coutries")}</h2>

            {/* === Trigger === */}
            <div className="relative">
                <div
                    onClick={() => setOpen(!open)}
                    className="w-full border rounded-md h-14 px-3 flex items-center justify-between cursor-pointer"
                >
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
                        className={`text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
                    >
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </div>

                {/* === DROPDOWN === */}
                {open && (
                    <div
                        className="
                    absolute left-0 mt-2 
                    w-full bg-white border rounded-lg shadow-lg z-50 
                    max-h-96 overflow-y-auto p-0
                "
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
                                                className={`w-10 h-5 flex items-center rounded-full p-1 disabled:opacity-50 disabled:cursor-wait transition 
                                            ${country.isVisible ? 'bg-primary-400' : 'bg-gray-400'}`}
                                                onClick={() => toggleCountry(country)}
                                                disabled={updatingId === country.id}
                                            >
                                                <div
                                                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition 
                                                ${country.isVisible ? 'ltr:translate-x-4 rtl:-translate-x-4' : 'translate-x-0'}`}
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
                                                        {locale == 'en' ? <CornerDownRight size={16} /> : <CornerDownLeft size={16} />}
                                                        <span>{city.label}</span>
                                                    </div>

                                                    <span className="text-sm">{city.labelAr}</span>

                                                    <button
                                                        className={`w-10 h-5 flex items-center rounded-full p-1 ml-2 disabled:opacity-50 disabled:cursor-wait transition
                                                    ${city.isVisible ? 'bg-primary-400' : 'bg-gray-400'}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggleCity(country.id, city);
                                                        }}
                                                        disabled={updatingId === city.id}
                                                    >
                                                        <div
                                                            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition
                                                        ${city.isVisible ? 'ltr:translate-x-4 rtl:-translate-x-4' : 'translate-x-0'}`}
                                                        />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>

    );
}

export default ToggleCitiesVisibility;
