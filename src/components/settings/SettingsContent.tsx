"use client";

import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';

import type { FlightProvider, HotelProvider } from '@/apis/settings';
import { Button } from '@/components/common/button';
import { Checkbox } from '@/components/common/checkbox';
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
    const [isActive, setIsActive] = useState<boolean>(true);

    const isKnetLike = paymentMethod === 'knet' || paymentMethod === 'applepay-knet';

    /* =======================
       EFFECTS
    ======================= */

    useEffect(() => {
        if (!paymentFees) return;

        setFeeType(paymentFees.feeType);
        setFeeValue(Number(paymentFees.feeValue));
        setIsActive(paymentFees.isActive ?? true);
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

    const paymentMethodOptions: { value: PaymentMethod; label: string }[] = [
        { value: 'cc', label: 'Credit Card' },
        { value: 'knet', label: 'KNET' },
        { value: 'applepay', label: 'Apple Pay' },
        { value: 'applepay-knet', label: 'Apple Pay KNET' },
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
                    isActive, // always in payload; from checkbox state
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
                        value={feeValue}
                        onChange={(e) => setFeeValue(Number(e.target.value) || 0)}
                    />
                    {/* App fees helper: only for KNET fixed with value 0 */}
                    {feeType === 'fixed' && isKnetLike && feeValue === 0 && (
                        <p className="mt-1 text-xs text-gray-500">App fees: 0.001</p>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <Checkbox
                        id="payment-fee-active"
                        checked={isActive}
                        onCheckedChange={(checked) => setIsActive(checked === true)}
                        disabled={updateSettings.isPending || isPaymentFeesLoading}
                    />
                    <label
                        htmlFor="payment-fee-active"
                        className="text-sm font-medium text-gray-700 cursor-pointer select-none"
                    >
                        {isActive ? t('common.buttons.active') : t('common.buttons.deactive')}
                    </label>
                </div>
            </div>
        </div>
    );
}
