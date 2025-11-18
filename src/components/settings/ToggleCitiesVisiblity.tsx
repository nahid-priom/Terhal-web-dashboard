'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import axiosInstance from '@/libs/axiosInstance';
import { useTranslations } from 'next-intl';
import { Spinner } from '../common/loading';
import { useDebounce } from '../hooks/common/use-debounce';
import {
    Command,
    CommandList,
    CommandGroup,
    CommandItem,
    CommandEmpty,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from '../common/popover';
import { CornerDownRight } from 'lucide-react';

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
    const [loadingUpdateVisible, setLoadingUpdateVisible] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [open, setOpen] = useState(false);

    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 300);

    const t = useTranslations('translations');

    /** =======================
     * Fetch Countries + Cities
     ======================= */
    const fetchVisibilityData = async () => {
        try {
            setLoading(true);

            const res = await axiosInstance.get(`/admin/location/visibility`);
            console.log({ res })
            setLoading(false);
            const formatted: ICountry[] = res.data?.data?.countries?.map((country: any) => {
                // 1. Define the source of the correct country metadata.
                // Use the nested country object if the cities array has items.
                // Use the main country object as a fallback if cities is empty.
                const countryData = country.cities && country.cities.length > 0
                    ? country.cities[0].country // Use the nested data
                    : country; // Fallback to the main object

                // 2. Build the final ICountry object.
                return {
                    // Spread the correct country metadata first
                    ...countryData,
                    // Explicitly set/override the primary properties (if needed)
                    id: countryData.id,
                    label: countryData.label,
                    labelAr: countryData.labelAr,
                    code: countryData.code,
                    isVisible: countryData.isVisible,

                    // Then, set the cities array from the original object
                    cities: (country.cities || []).map((city: any) => ({
                        id: city.id,
                        label: city.label,
                        labelAr: city.labelAr,
                        code: city.code,
                        isVisible: city.isVisible,
                    }))
                };
            });
            console.log({ formatted })
            setCountries(formatted);

        } catch (e) {
            console.error('Failed to fetch data:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVisibilityData();
    }, []);


    /** =======================
     * Toggle Country Visibility
     ======================= */
    const toggleCountry = async (country: ICountry) => {
        try {
            setUpdatingId(country.id);
            setLoadingUpdateVisible(true)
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
            setLoadingUpdateVisible(false)
            setUpdatingId(null);
        }
    };

    /** =======================
     * Toggle City Visibility
     ======================= */
    const toggleCity = async (countryId: string, city: ICity) => {
        try {
            setUpdatingId(city.id);
            setLoadingUpdateVisible(true)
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
                            )
                        }
                        : country
                )
            );

        } catch (err) {
            console.error(err);
        } finally {
            setLoadingUpdateVisible(false)
            setUpdatingId(null);
        }
    };


    /** Filter countries and cities */
    const filteredData = (countries || [])
        .map(country => ({
            ...country,
            cities: country.cities.filter(city =>
                (locale === "ar" ? city.labelAr : city.label)
                    .toLowerCase()
                    .includes(debouncedSearch.toLowerCase())
            )
        }))
        .filter(
            country =>
                country.cities.length > 0 ||
                country.label?.toLowerCase().includes(debouncedSearch.toLowerCase())
        )

    console.log({ filteredData })

    return (
        <div className="w-full space-y-5 my-5">
            <h2 className="text-xl font-semibold">Toggle Countries & Cities Visibility</h2>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <div
                        className="w-full border rounded-md h-14 px-3 flex items-center justify-between cursor-pointer"
                    >
                        <span className="text-gray-500">{t('common.buttons.select_country')}</span>
                    </div>
                </PopoverTrigger>

                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 max-h-96 overflow-y-auto">

                    <Command>
                        <CommandList>
                            {loading && (
                                <div className="flex justify-center py-4">
                                    <Spinner />
                                </div>
                            )}

                            {!loading && (
                                <>
                                    {filteredData.length === 0 && (
                                        <CommandEmpty>No data found.</CommandEmpty>
                                    )}

                                    {filteredData.map(country => (
                                        <CommandGroup
                                            key={country.id}

                                            className="px-3 capitalize text-lg focus:!outline-none !border-none"
                                        >
                                            {/* Country Switch */}
                                            <div className="flex justify-between items-center p-2 bg-primary-200/50 rounded-md">
                                                <div className="font-semibold w-full text-sm flex justify-between items-center px-3 py-2">
                                                    <span>{country.label}</span>
                                                    <span>{country.labelAr}</span>
                                                </div>

                                                <button
                                                    className={`
                                                        w-10 h-5 flex items-center rounded-full p-1 disabled:cursor-wait disabled:opacity-50 transition
                                                        ${country.isVisible ? 'bg-primary-400' : 'bg-gray-400'}
                                                    `}
                                                    onClick={() => toggleCountry(country)}
                                                    disabled={updatingId === country.id}
                                                >
                                                    <div
                                                        className={`
                                                            bg-white  w-4 h-4  rounded-full shadow-md transform transition
                                                            ${country.isVisible ? 'translate-x-4' : 'translate-x-0'}
                                                        `}
                                                    ></div>
                                                </button>
                                            </div>

                                            {/* Cities List */}
                                            {country.cities.map(city => (
                                                <CommandItem
                                                    key={city.id}
                                                    className="flex justify-between px-3 py-1"
                                                >
                                                    <div className="font-semibold w-full text-sm flex justify-between items-center px-3 py-2">
                                                        <div className='flex justify-start items-center gap-1'>
                                                            <CornerDownRight />
                                                            <span>{city.label}</span>
                                                        </div>
                                                        <span>{city.labelAr}</span>
                                                    </div>
                                                    <button
                                                        className={`
                                                            w-10 h-5 flex items-center rounded-full  disabled:cursor-wait disabled:opacity-50 p-1 transition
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
                                                                bg-white w-4 h-4 rounded-full transform transition
                                                                ${city.isVisible ? 'translate-x-4' : 'translate-x-0'}
                                                            `}
                                                        ></div>
                                                    </button>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    ))}
                                </>
                            )}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    );
}

export default ToggleCitiesVisibility;
