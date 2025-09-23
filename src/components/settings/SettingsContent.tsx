"use client";
import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useState } from 'react';

import type { FlightProvider, HotelProvider } from '@/apis/settings';
import { Button } from '@/components/common/button';
import SimpleSelectOption from '@/components/common/simpleSelectOption';
import { useSettings, useUpdateSettings } from '@/components/hooks/settings/useSettings';

interface SettingsContentProps { locale: string }

export default function SettingsContent(_: SettingsContentProps) {
    const t = useTranslations('translations');

    const { data: allSettings } = useSettings();
    const updateSettings = useUpdateSettings();

    const [hotelProvider, setHotelProvider] = useState<HotelProvider | ''>('');
    const [flightProvider, setFlightProvider] = useState<FlightProvider | ''>('');

    useEffect(() => {
        if (allSettings?.data?.default_hotel_provider) setHotelProvider(allSettings.data.default_hotel_provider);
    }, [allSettings?.data?.default_hotel_provider]);

    useEffect(() => {
        if (allSettings?.data?.default_flight_provider) setFlightProvider(allSettings.data.default_flight_provider);
    }, [allSettings?.data?.default_flight_provider]);

    const hotelOptions = useMemo(() => (
        [
            { value: 'AGODA', label: 'Agoda' },
            { value: 'BOOKING', label: 'Booking' },
        ] as { value: HotelProvider; label: string }[]
    ), []);

    const flightOptions = useMemo(() => (
        [
            { value: 'AMADEUS', label: 'Amadeus' },
            { value: 'AVIATION', label: 'Aviation' },
        ] as { value: FlightProvider; label: string }[]
    ), []);

    const handleSaveAll = async () => {
        if (!hotelProvider && !flightProvider) return;
        await updateSettings.mutateAsync({
            ...(hotelProvider ? { default_hotel_provider: hotelProvider as HotelProvider } : {}),
            ...(flightProvider ? { default_flight_provider: flightProvider as FlightProvider } : {}),
        });
    };

    return (
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] p-6">
            <div className="mb-6 flex items-center justify-between border-b border-[#F2F4F7] pb-4">
                <div className="text-lg font-semibold">{t('common.sidebar.settings_label')}</div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => {
                        setHotelProvider((allSettings?.data?.default_hotel_provider || '') as HotelProvider | '');
                        setFlightProvider((allSettings?.data?.default_flight_provider || '') as FlightProvider | '');
                    }}>
                        {t('common.buttons.cancel')}
                    </Button>
                    <Button onClick={handleSaveAll} disabled={updateSettings.isPending}>
                        {updateSettings.isPending ? t('common.buttons.saving') : t('common.buttons.save')}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-3">
                    <SimpleSelectOption
                        label={t('components.table.fields.default_hotel_provider')}
                        options={hotelOptions}
                        displayValue={(o) => o.label}
                        valueKey={'value'}
                        value={hotelProvider || ''}
                        onChange={(v) => setHotelProvider(v as HotelProvider)}
                    />
                </div>

                <div className="space-y-3">
                    <SimpleSelectOption
                        label={t('components.table.fields.default_flight_provider')}
                        options={flightOptions}
                        displayValue={(o) => o.label}
                        valueKey={'value'}
                        value={flightProvider || ''}
                        onChange={(v) => setFlightProvider(v as FlightProvider)}
                    />
                </div>
            </div>
        </div>
    );
}


