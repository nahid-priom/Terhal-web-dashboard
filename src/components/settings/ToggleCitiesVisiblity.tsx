'use client';

import React, { useEffect, useState } from 'react';
import axiosInstance from '@/libs/axiosInstance';
import { ICity } from '@/apis/cities';
import { useTranslations } from 'next-intl';
import { Spinner } from '../common/loading';
import { useDebounce } from '../hooks/common/use-debounce';
import {
    Command,
    CommandInput,
    CommandGroup,
    CommandItem,
    CommandList,
    CommandEmpty,
} from "@/components/ui/command";

import { Popover, PopoverContent, PopoverTrigger } from '../common/popover';


function ToggleCitiesVisibility({ locale }: { locale: string }) {
    const [cities, setCities] = useState<ICity[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [open, setOpen] = useState(false);

    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 300);

    const t = useTranslations('translations');

    /** =======================
     * Fetch Cities
     ======================= */
    const fetchCities = async (searchTerm?: string) => {
        try {
            setLoading(true);
            const res = await axiosInstance.get(`/admin/location/visibility${searchTerm ? '?search=' + searchTerm : ""}`);
            setCities(res.data);
        } catch (e) {
            console.error('Failed to fetch cities:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCities(search);
    }, [search]);

    /** =======================
     * Toggle Visibility
     ======================= */
    const handleToggle = async (city: ICity) => {
        try {
            setUpdatingId(city.id);

            await axiosInstance.patch(
                `/admin/location/cities/${city.id}/visibility`,
                { isVisible: !city.isVisible }
            );

            setCities(prev =>
                prev.map(c =>
                    c.id === city.id ? { ...c, isVisible: !c.isVisible } : c
                )
            );

        } catch (error) {
            console.error('Error toggling city:', error);
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="w-full px-7 space-y-5 my-5">

            <h2 className="text-xl font-semibold">
                Toggle Cities Visibility
            </h2>

            {/* ================= POPUP DROPDOWN ================= */}
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger className="w-full border rounded-md h-14 px-4 flex items-center justify-between"
                    onClick={() => {
                        if (!open) {
                            fetchCities()
                        }
                    }}


                >
                    <span className="text-gray-500">
                        {t('common.buttons.search')}
                    </span>
                </PopoverTrigger>

                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 max-h-96">
                    <Command className='w-full'>
                        <CommandInput
                            placeholder="Search city..."
                            value={search}
                            className='w-full'
                            onValueChange={setSearch}
                        />

                        <CommandList>
                            {loading && (
                                <div className="flex justify-center py-4">
                                    <Spinner />
                                </div>
                            )}

                            {!loading && (
                                <>
                                    <CommandEmpty>No cities found.</CommandEmpty>

                                    <CommandGroup>
                                        {(cities || [])
                                            .filter(city =>
                                                (locale === "ar"
                                                    ? city.labelAr
                                                    : city.label
                                                )
                                                    .toLowerCase()
                                                    .includes(debouncedSearch.toLowerCase())
                                            )
                                            .map(city => (
                                                <CommandItem
                                                    key={city.id}
                                                    className="flex justify-between items-center py-2 cursor-default"
                                                >
                                                    {/* City label */}
                                                    <div className="capitalize text-sm">
                                                        {locale === 'ar' ? city.labelAr : city.label}
                                                        {' — '}
                                                        {locale === 'ar'
                                                            ? city.country.labelAr
                                                            : city.country.label}
                                                    </div>

                                                    {/* Toggle button */}
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleToggle(city);
                                                        }}
                                                        disabled={updatingId === city.id}
                                                        className={`
                              w-11 h-6 flex items-center rounded-full p-1 transition
                              ${city.isVisible ? 'bg-green-500' : 'bg-gray-400'}
                              ${updatingId === city.id ? 'opacity-50 cursor-not-allowed' : ''}
                            `}
                                                    >
                                                        <div
                                                            className={`
                                bg-white w-5 h-5 rounded-full shadow-md transform transition
                                ${city.isVisible ? 'translate-x-5' : 'translate-x-0'}
                              `}
                                                        ></div>
                                                    </button>

                                                </CommandItem>
                                            ))}
                                    </CommandGroup>
                                </>
                            )}

                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div >
    );
}

export default ToggleCitiesVisibility;
