"use client";
import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useState } from 'react';

import type { FlightProvider, HotelProvider } from '@/apis/settings';
import { Button } from '@/components/common/button';
import SimpleSelectOption from '@/components/common/simpleSelectOption';
import { usePaymentFees, useSettings, useUpdateSettings } from '@/components/hooks/settings/useSettings';
import { useUpdatePaymentFees } from '@/components/hooks/settings/useSettings'; // ⬅️ NEW
import ToggleCitiesVisibility from './ToggleCitiesVisiblity';
import { toast } from '../hooks/common/use-toast';

interface SettingsContentProps { locale: string }

export default function SettingsContent(props: SettingsContentProps) {
    const t = useTranslations('translations');

    const { data: allSettings } = useSettings();
    // NEW: read fees from API
    const { data: paymentFees } = usePaymentFees();
    const updateSettings = useUpdateSettings();
    const updatePaymentFees = useUpdatePaymentFees();

    const [hotelProvider, setHotelProvider] = useState<HotelProvider | ''>('');
    const [flightProvider, setFlightProvider] = useState<FlightProvider | ''>('');

    // NEW states for fee
    const [feeType, setFeeType] = useState<'percentage' | 'fixed'>('percentage');
    const [feeValue, setFeeValue] = useState<number>(0);


    // Load fees into inputs when data arrives
    // Fill UI once cc fees arrive
    useEffect(() => {
        if (!paymentFees) return;

        console.log("CC FEES:", paymentFees);

        if (paymentFees.feeType) setFeeType(paymentFees.feeType);
        if (paymentFees.feeValue !== undefined) setFeeValue(Number(paymentFees.feeValue));

    }, [paymentFees]);

    useEffect(() => {
        if (allSettings?.data?.default_hotel_provider)
            setHotelProvider(allSettings.data.default_hotel_provider);
    }, [allSettings?.data?.default_hotel_provider]);

    useEffect(() => {
        if (allSettings?.data?.default_flight_provider)
            setFlightProvider(allSettings.data.default_flight_provider);
    }, [allSettings?.data?.default_flight_provider]);

    const hotelOptions = useMemo(() => (
        [
            { value: 'AGODA', label: 'Agoda' },
            { value: 'BOOKING', label: 'Booking' },
        ]
    ), []);

    const flightOptions = useMemo(() => (
        [
            { value: 'AMADEUS', label: 'Amadeus' },
            { value: 'AVIATION', label: 'Aviation' },
        ]
    ), []);

    const handleSaveAll = async () => {
        try {
            // Prevent double saving
            if (updateSettings.isPending || updatePaymentFees.isPending) return;

            const promises = [];

            // Save general settings
            if (hotelProvider || flightProvider) {
                promises.push(
                    updateSettings.mutateAsync({
                        ...(hotelProvider ? { default_hotel_provider: hotelProvider } : {}),
                        ...(flightProvider ? { default_flight_provider: flightProvider } : {}),
                    })
                );
            }

            // Save online payment fees
            promises.push(
                updatePaymentFees.mutateAsync({
                    feeType,
                    feeValue,
                })
            );

            await Promise.all(promises);

            toast({
                variant: "success",
                description: "Settings and fees saved successfully!",
            });

        } catch (err) {
            toast({
                variant: "error",
                description: "Error saving settings, please try again",
            });
        }
    };


    return (
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] p-6">
            <div className="mb-6 flex items-center justify-between border-b border-[#F2F4F7] pb-4">
                <div className="text-lg font-semibold">{t('common.sidebar.settings_label')}</div>
                <div className="flex gap-3">
                    <Button
                        onClick={handleSaveAll}
                        disabled={updateSettings.isPending || updatePaymentFees.isPending}
                    >
                        {(updateSettings.isPending || updatePaymentFees.isPending)
                            ? t("common.buttons.saving")
                            : t("common.buttons.save")}
                    </Button>

                </div>
            </div>

            <ToggleCitiesVisibility locale={props.locale} />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {/* Hotel Provider */}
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

                {/* Flight Provider */}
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

                {/* FEE TYPE */}
                <SimpleSelectOption
                    label="Online Payment Fee Type"
                    options={[
                        { value: "percentage", label: "Percentage (%)" },
                        { value: "fixed", label: "Fixed Amount" }
                    ]}
                    displayValue={(o) => o.label}
                    valueKey="value"
                    value={feeType}
                    onChange={(v) => setFeeType(v as any)}
                />


                {/* FEE VALUE */}
                <div className="space-y-3">
                    <label className="text-sm font-medium text-gray-500">Fee Value</label>
                    <input
                        type="number"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                        value={feeValue}
                        onChange={(e) => setFeeValue(Number(e.target.value))}
                        placeholder={feeType === "percentage" ? "e.g. 2.5%" : "e.g. 50 KWD"}
                    />
                </div>


            </div>
        </div>
    );
}
