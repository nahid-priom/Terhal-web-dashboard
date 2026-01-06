'use client';

import React, { useCallback, useState } from 'react';
import {
    ChevronDown,
    ChevronUp,
    CornerDownLeft,
    CornerDownRight,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Spinner } from '../common/loading';
import { useCitiesVisibility } from '../hooks/cities';
import { ICity } from '@/apis/cities';

function ToggleCitiesVisibility({ locale }: { locale: string }) {
    const t = useTranslations('translations');
    const [open, setOpen] = useState(false);

    const {
        countries,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        toggleCountry,
        toggleCity, refetch,
    } = useCitiesVisibility(); //  fetch only when open

    /* =========================
       SCROLL HANDLER
    ========================= */

    const handleScroll = useCallback(
        (e: React.UIEvent<HTMLDivElement>) => {
            const target = e.currentTarget;

            if (
                target.scrollTop + target.clientHeight >=
                target.scrollHeight - 20
            ) {
                if (hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            }
        },
        [fetchNextPage, hasNextPage, isFetchingNextPage]
    );

    return (
        <div className="w-full space-y-6 my-5 px-5">
            <h2 className="text-xl font-semibold">
                {t('components.table.fields.toggle_cities_coutries')}
            </h2>

            <div className="relative">
                {/* Select box */}
                <div
                    onClick={() => {
                        setOpen(prev => {
                            const next = !prev;
                            if (next) {
                                refetch(); // GUARANTEED API CALL
                            }
                            return next;
                        });
                    }}
                    className="w-full border rounded-md h-14 px-3 flex items-center justify-between cursor-pointer"
                >
                    <span className="text-gray-500">
                        {t('common.buttons.select_country')}
                    </span>
                    {open ? <ChevronUp /> : <ChevronDown />}
                </div>

                {/* Dropdown */}
                {open && (
                    <div
                        onScroll={handleScroll}
                        className="absolute left-0 mt-2 w-full bg-white border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
                    >
                        {isLoading ? (
                            <div className="flex justify-center py-6">
                                <Spinner />
                            </div>
                        ) : (
                            <>
                                {countries.map(country => (
                                    <div key={country.id} className="border-b p-3">
                                        {/* Country */}
                                        <div className="flex gap-3 items-center bg-primary-100 rounded-md px-3 py-2">
                                            <div className="text-sm font-semibold flex justify-between w-full">
                                                <span>{country.label}</span>
                                                <span>{country.labelAr}</span>
                                            </div>

                                            <button
                                                disabled={toggleCountry.isPending}
                                                onClick={() =>
                                                    toggleCountry.mutate({
                                                        id: country.id,
                                                        isVisible: !country.isVisible,
                                                    })
                                                }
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
                                            {country.cities.map((city: ICity) => (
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
                                                        disabled={toggleCity.isPending}
                                                        onClick={() =>
                                                            toggleCity.mutate({
                                                                id: city.id,
                                                                isVisible: !city.isVisible,
                                                            })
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
                                ))}

                                {isFetchingNextPage && (
                                    <div className="flex justify-center py-4">
                                        <Spinner />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default ToggleCitiesVisibility;
