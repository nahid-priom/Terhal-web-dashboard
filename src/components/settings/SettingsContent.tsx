"use client";

import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';

import type { FlightProvider, HotelProvider } from '@/apis/settings';
import { Button } from '@/components/common/button';
import SimpleSelectOption from '@/components/common/simpleSelectOption';
import {
    usePaymentFees,
    useSettings,
    useUpdatePaymentFees,
    useUpdateSettings,
    type PaymentMethod,
} from '@/components/hooks/settings/useSettings';
import { toast } from '../hooks/common/use-toast';

interface SettingsContentProps {
    locale: string;
}

export default function SettingsContent({ locale }: SettingsContentProps) {
    const t = useTranslations('translations');

    const { data: allSettings } = useSettings();

    /* =======================
       PAYMENT METHOD
    ======================= */

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>('cc');

    const { data: paymentFees, isLoading: isPaymentFeesLoading } = usePaymentFees(paymentMethod);
    const updatePaymentFees = useUpdatePaymentFees(paymentMethod);

    /* =======================
       SETTINGS STATES
    ======================= */

    const updateSettings = useUpdateSettings();

    const [hotelProvider, setHotelProvider] =
        useState<HotelProvider | ''>('');
    const [flightProvider, setFlightProvider] =
        useState<FlightProvider | ''>('');

    const [feeType, setFeeType] =
        useState<'percentage' | 'fixed'>('percentage');
    const [feeValue, setFeeValue] = useState<number>(0);

    const isKnetLike = paymentMethod === 'knet';

    // Fee Value display: for Percentage always show the stored % value. For KNET Fixed, show 0 when backend uses 0.001 (app fee); never merge percentage with 0.001.
    const inputDisplayValue = useMemo(() => {
        if (feeType === 'percentage') return feeValue;
        if (!isKnetLike) return feeValue;
        if (feeValue === 0 || Math.abs(feeValue - 0.001) < 1e-9) return 0;
        return feeValue;
    }, [isKnetLike, feeType, feeValue]);

    // App fees 0.001: only for Fixed, never for Percentage.
    const showAppFeesHelper =
        isKnetLike &&
        feeType === 'fixed' &&
        (feeValue === 0 || Math.abs(Number(feeValue) - 0.001) < 1e-9);

    /* =======================
       EFFECTS
    ======================= */

    useEffect(() => {
        if (!paymentFees) return;

        setFeeType(paymentFees.feeType);
        // Store as-is: percentage = % value only; fixed may be 0.001 from backend. Never merge.
        setFeeValue(Number(paymentFees.feeValue));
    }, [paymentFees]);

    useEffect(() => {
        if (allSettings?.data?.default_hotel_provider) {
            setHotelProvider(allSettings.data.default_hotel_provider);
        }
        if (allSettings?.data?.default_flight_provider) {
            setFlightProvider(allSettings.data.default_flight_provider);
        }
    }, [allSettings]);

    /* =======================
       OPTIONS
    ======================= */

    const hotelOptions = useMemo(
        () => [
            { value: 'AGODA', label: 'Agoda' },
            { value: 'BOOKING', label: 'Booking' },
        ],
        []
    );

    const flightOptions = useMemo(
        () => [
            { value: 'AMADEUS', label: 'Amadeus' },
            { value: 'AVIATION', label: 'Aviation' },
        ],
        []
    );

    const paymentMethodOptions = [
        { value: 'cc', label: 'Credit Card' },
        { value: 'knet', label: 'KNET' },
        { value: 'applepay', label: 'Apple Pay' },
    ];

    /* =======================
       SAVE
    ======================= */

    const handleSaveAll = async () => {
        try {
            const promises: Promise<any>[] = [];

            if (hotelProvider || flightProvider) {
                promises.push(
                    updateSettings.mutateAsync({
                        ...(hotelProvider && {
                            default_hotel_provider: hotelProvider,
                        }),
                        ...(flightProvider && {
                            default_flight_provider: flightProvider,
                        }),
                    })
                );
            }

            promises.push(
                updatePaymentFees.mutateAsync({
                    feeType,
                    feeValue,
                })
            );

            await Promise.all(promises);

            toast({
                variant: 'success',
                description: 'Settings saved successfully',
            });
        } catch {
            toast({
                variant: 'error',
                description: 'Error saving settings',
            });
        }
    };

    /* =======================
       UI
    ======================= */

    return (
        <div className="rounded-2xl border bg-white p-6">
            <div className="mb-6 flex items-center justify-between border-b pb-4">
                <div className="text-lg font-semibold">
                    {t('common.sidebar.settings_label')}
                </div>
                <Button
                    onClick={handleSaveAll}
                    disabled={
                        updateSettings.isPending || updatePaymentFees.isPending
                    }
                >
                    {t('common.buttons.save')}
                </Button>
            </div>


            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <SimpleSelectOption
                    disabled={updateSettings.isPending || isPaymentFeesLoading}
                    label="Payment Method"
                    options={paymentMethodOptions}
                    displayValue={(o) => o.label}
                    valueKey="value"
                    value={paymentMethod}
                    onChange={(v) => setPaymentMethod(v as PaymentMethod)}
                />

                <SimpleSelectOption
                    disabled={updateSettings.isPending || isPaymentFeesLoading}
                    label="Fee Type"
                    options={[
                        { value: 'percentage', label: 'Percentage (%)' },
                        { value: 'fixed', label: 'Fixed Amount' },
                    ]}
                    displayValue={(o) => o.label}
                    valueKey="value"
                    value={feeType}
                    onChange={(v) => setFeeType(v as any)}
                />

                <div>
                    <label className="text-sm font-medium text-gray-500">
                        Fee Value
                    </label>
                    <input
                        type="number"
                        disabled={updateSettings.isPending || isPaymentFeesLoading}
                        className="mt-2 w-full rounded-lg border px-3 py-2 disabled:opacity-45"
                        value={inputDisplayValue}
                        onChange={(e) => {
                            const next = e.target.value === '' ? 0 : Number(e.target.value);
                            setFeeValue(Number.isNaN(next) ? 0 : next);
                        }}
                    />
                    {showAppFeesHelper && (
                        <p className="mt-1.5 text-sm text-gray-500">
                            App fees: 0.001
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
