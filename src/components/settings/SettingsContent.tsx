"use client";

import { useQueryClient } from '@tanstack/react-query';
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
    const queryClient = useQueryClient();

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
    const [isActive, setIsActive] = useState<boolean>(true);

    /* =======================
       EFFECTS
    ======================= */

    const isKnetLike = paymentMethod === 'knet' || paymentMethod === 'applepay-knet';

    // Fee Value input display: for KNET fixed, never show app fee (0.001) in the input — show 0 instead.
    // For KNET percentage, show the actual feeValue so the user can set a percentage. For non-KNET, show feeValue as-is.
    const inputDisplayValue = useMemo(() => {
        if (!isKnetLike) return feeValue;
        if (feeType === 'percentage') return feeValue;
        // fixed: show 0 when effective value is 0 or app fee 0.001
        if (feeValue === 0 || Math.abs(feeValue - 0.001) < 1e-9) return 0;
        return feeValue;
    }, [isKnetLike, feeType, feeValue]);

    // App fees helper text: show computed app fee (0.001) when applicable; independent of input value.
    const showAppFeesHelper = isKnetLike && (
        (feeType === 'percentage' && feeValue === 0) ||
        (feeType === 'fixed' && (feeValue === 0 || Math.abs(Number(feeValue) - 0.001) < 1e-9))
    );
    const appFeesDisplayValue = 0.001;

    useEffect(() => {
        if (!paymentFees) return;

        setFeeType(paymentFees.feeType);
        const raw = Number(paymentFees.feeValue);
        // Store raw backend value; display is handled by inputDisplayValue (KNET fixed 0.001 → show 0 in UI).
        // For percentage, normalize stored value to 0 when backend sends 0 or 0.001 so save sends 0.
        const storedValue =
            isKnetLike &&
                paymentFees.feeType === 'percentage' &&
                (raw === 0 || Math.abs(raw - 0.001) < 1e-9)
                ? 0
                : raw;
        setFeeValue(storedValue);
        setIsActive(paymentFees.isActive ?? true);
    }, [paymentFees, paymentMethod, isKnetLike]);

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

    const paymentMethodOptions: { value: PaymentMethod; label: string }[] = [
        { value: 'knet', label: 'KNET' },
        { value: 'applepay', label: 'Apple Pay Credit Card' },
        { value: 'cc', label: 'Credit Card' },
        { value: 'applepay-knet', label: 'Apple Pay KNET' },
    ];

    /* =======================
       SAVE
    ======================= */

    const handleSaveAll = async () => {
        try {
            const settingsPromise =
                hotelProvider || flightProvider
                    ? updateSettings.mutateAsync({
                        ...(hotelProvider && {
                            default_hotel_provider: hotelProvider,
                        }),
                        ...(flightProvider && {
                            default_flight_provider: flightProvider,
                        }),
                    })
                    : Promise.resolve();

            const feesResult = await updatePaymentFees.mutateAsync({
                feeType,
                feeValue: Number(feeValue),
                isActive,
            });

            await settingsPromise;

            const updated = feesResult as { feeType?: string; feeValue?: number; isActive?: boolean } | null | undefined;
            if (updated && typeof updated === 'object' && 'feeType' in updated) {
                setFeeType(updated.feeType === 'fixed' ? 'fixed' : 'percentage');
                const raw = Number(updated.feeValue);
                const displayValue =
                    isKnetLike &&
                        updated.feeType === 'percentage' &&
                        (raw === 0 || Math.abs(raw - 0.001) < 1e-9)
                        ? 0
                        : raw;
                setFeeValue(displayValue);
                setIsActive(Boolean(updated.isActive));
            } else {
                await queryClient.refetchQueries({ queryKey: ['paymentFees', paymentMethod] });
            }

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
                            App fees: {appFeesDisplayValue}
                        </p>
                    )}
                </div>

                <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-500 mb-2">
                        Status (for selected payment method)
                    </span>
                    <div className="flex items-center gap-2 mt-2">
                        <input
                            type="checkbox"
                            id="isActive"
                            disabled={updateSettings.isPending || isPaymentFeesLoading}
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300"
                        />
                        <label htmlFor="isActive" className="text-sm font-medium text-gray-700 select-none">
                            Active / Inactive
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
