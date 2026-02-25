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
    useUpdateAdultAge,
    useUpdatePaymentFees,
    useUpdateSettings,
    type PaymentMethod,
} from '@/components/hooks/settings/useSettings';
import { toast } from '../hooks/common/use-toast';

interface SettingsContentProps {
    locale: string;
}

/* ─── Arabic / English copy ─────────────────────────────────── */
const copy = {
    en: {
        pageTitle: 'Settings',
        pageSubtitle: 'Manage your platform preferences and configurations',
        paymentSection: 'Payment & General Settings',
        paymentMethod: 'Payment Method',
        feeType: 'Fee Type',
        feeValue: 'Fee Value',
        feeHelper: 'App fees: applied per transaction',
        feeTypePercentage: 'Percentage (%)',
        feeTypeFixed: 'Fixed Amount',
        ccLabel: 'Credit Card',
        applePayLabel: 'Apple Pay',
        adultSection: 'Adult Age Settings',
        adultSectionSub: 'Set the minimum age considered as an adult for bookings and content access.',
        adultAgeLabel: 'Minimum Adult Age',
        adultAgeHelper: 'Users below this age will be treated as children (1–99 years).',
        save: 'Save Changes',
        saving: 'Saving…',
        savedOk: 'Settings saved successfully',
        savedErr: 'Error saving settings',
        providerSection: 'Provider Settings',
        hotelProvider: 'Hotel Provider',
        flightProvider: 'Flight Provider',
    },
    ar: {
        pageTitle: 'الإعدادات',
        pageSubtitle: 'إدارة تفضيلات المنصة وإعداداتها',
        paymentSection: 'إعدادات الدفع والعامة',
        paymentMethod: 'طريقة الدفع',
        feeType: 'نوع الرسوم',
        feeValue: 'قيمة الرسوم',
        feeHelper: 'رسوم التطبيق: تُطبَّق على كل معاملة',
        feeTypePercentage: 'نسبة مئوية (%)',
        feeTypeFixed: 'مبلغ ثابت',
        ccLabel: 'بطاقة ائتمان',
        applePayLabel: 'Apple Pay',
        adultSection: 'إعدادات سن البلوغ',
        adultSectionSub: 'حدد الحد الأدنى للسن الذي يُعتبر فيه المستخدم بالغًا للحجوزات والوصول إلى المحتوى.',
        adultAgeLabel: 'الحد الأدنى لسن البلوغ',
        adultAgeHelper: 'سيُعامَل المستخدمون الأصغر من هذا السن كأطفال (من 1 إلى 99 سنة).',
        save: 'حفظ التغييرات',
        saving: 'جارٍ الحفظ…',
        savedOk: 'تم حفظ الإعدادات بنجاح',
        savedErr: 'حدث خطأ أثناء حفظ الإعدادات',
        providerSection: 'إعدادات الموفر',
        hotelProvider: 'موفر الفنادق',
        flightProvider: 'موفر الرحلات',
    },
} as const;

export default function SettingsContent({ locale }: SettingsContentProps) {
    const t = useTranslations('translations');
    const [isActive, setIsActive] = useState(false)

    const isRTL = locale === 'ar';
    const c = isRTL ? copy.ar : copy.en;

    const isRTL = locale === 'ar';
    const c = isRTL ? copy.ar : copy.en;

    const { data: allSettings } = useSettings();

    /* =======================
       PAYMENT METHOD
    ======================= */
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cc');

    const { data: paymentFees, isLoading: isPaymentFeesLoading } = usePaymentFees(paymentMethod);
    const updatePaymentFees = useUpdatePaymentFees(paymentMethod);

    /* =======================
       SETTINGS STATES
    ======================= */
    const updateSettings = useUpdateSettings();
    const updateAdultAge = useUpdateAdultAge();

    const [hotelProvider, setHotelProvider] = useState<HotelProvider | ''>('');
    const [flightProvider, setFlightProvider] = useState<FlightProvider | ''>('');

    const [feeType, setFeeType] = useState<'percentage' | 'fixed'>('percentage');
    const [feeValue, setFeeValue] = useState<number>(0);
    const [adultAge, setAdultAge] = useState<number>(18);

    const isKnetLike = paymentMethod === 'knet' || paymentMethod === 'applepay-knet';
    const displayFeeValue = feeType === 'percentage' && isKnetLike ? 0 : feeValue;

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
        if (allSettings?.data?.default_hotel_provider)
            setHotelProvider(allSettings.data.default_hotel_provider);
        if (allSettings?.data?.default_flight_provider)
            setFlightProvider(allSettings.data.default_flight_provider);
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
        { value: 'cc', label: c.ccLabel },
        { value: 'applepay', label: c.applePayLabel },
    ];

    const feeTypeOptions = [
        { value: 'percentage', label: c.feeTypePercentage },
        { value: 'fixed', label: c.feeTypeFixed },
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
                        ...(hotelProvider && { default_hotel_provider: hotelProvider }),
                        ...(flightProvider && { default_flight_provider: flightProvider }),
                    })
                );
            }

            promises.push(
                updatePaymentFees.mutateAsync({
                    feeType,
                    feeValue,
                    isActive: paymentFees?.isActive ?? true,
                })
            );

            await Promise.all(promises);
            toast({ variant: 'success', description: c.savedOk });
        } catch {
            toast({ variant: 'error', description: c.savedErr });
        }
    };

    const handleSaveAdultAge = async () => {
        await updateAdultAge.mutateAsync({ value: adultAge });
    };

    const isSavingAll = updateSettings.isPending || updatePaymentFees.isPending;

    /* =======================
       UI
    ======================= */
    return (
        <div
            dir={isRTL ? 'rtl' : 'ltr'}
            className="flex flex-col gap-8 font-[Tajawal,sans-serif]"
        >
            {/* ── Page Header ── */}
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold text-gray-900">{c.pageTitle}</h1>
                <p className="text-sm text-gray-500">{c.pageSubtitle}</p>
            </div>

            {/* ── Payment & Provider Settings Card ── */}
            <SectionCard
                title={c.paymentSection}
                onSave={handleSaveAll}
                saveLabel={isSavingAll ? c.saving : c.save}
                disabled={isSavingAll}
                isRTL={isRTL}
            >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Payment Method */}
                    <FieldWrapper label={c.paymentMethod}>
                        <SimpleSelectOption
                            disabled={isSavingAll || isPaymentFeesLoading}
                            label={""}
                            options={paymentMethodOptions}
                            displayValue={(o) => o.label}
                            valueKey="value"
                            value={paymentMethod}
                            onChange={(v) => setPaymentMethod(v as PaymentMethod)}
                        />
                    </FieldWrapper>

                    {/* Fee Type */}
                    <FieldWrapper label={c.feeType}>
                        <SimpleSelectOption
                            disabled={isSavingAll || isPaymentFeesLoading}
                            label={""}
                            options={feeTypeOptions}
                            displayValue={(o) => o.label}
                            valueKey="value"
                            value={feeType}
                            onChange={(v) => setFeeType(v as any)}
                        />
                    </FieldWrapper>

                    {/* Fee Value */}
                    <FieldWrapper
                        label={c.feeValue}
                        hint={feeType === 'fixed' ? c.feeHelper : undefined}
                    >
                        <input
                            type="number"
                            disabled={isSavingAll || isPaymentFeesLoading}
                            readOnly={feeType === 'percentage' && isKnetLike}
                            className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 shadow-sm transition focus:border-primary-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100 disabled:opacity-50"
                            value={displayFeeValue}
                            onChange={(e) => {
                                if (feeType === 'percentage' && isKnetLike) return;
                                setFeeValue(Number(e.target.value));
                            }}
                        />
                    </FieldWrapper>
                </div>

                {/* Divider */}
                {/* <div className="my-6 border-t border-dashed border-gray-200" /> */}
                {/* Provider sub-section */}
                {/* <p className="mb-4 text-sm font-semibold text-gray-700">{c.providerSection}</p>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <FieldWrapper label={c.hotelProvider}>
                        <SimpleSelectOption
                            disabled={isSavingAll}
                            label={c.hotelProvider}
                            options={hotelOptions}
                            displayValue={(o) => o.label}
                            valueKey="value"
                            value={hotelProvider}
                            onChange={(v) => setHotelProvider(v as HotelProvider)}
                        />
                    </FieldWrapper>

                    <FieldWrapper label={c.flightProvider}>
                        <SimpleSelectOption
                            disabled={isSavingAll}
                            label={c.flightProvider}
                            options={flightOptions}
                            displayValue={(o) => o.label}
                            valueKey="value"
                            value={flightProvider}
                            onChange={(v) => setFlightProvider(v as FlightProvider)}
                        />
                    </FieldWrapper>
                </div> */}
            </SectionCard>

            {/* ── Adult Age Settings Card ── */}
            <SectionCard
                title={c.adultSection}
                subtitle={c.adultSectionSub}
                onSave={handleSaveAdultAge}
                saveLabel={updateAdultAge.isPending ? c.saving : c.save}
                disabled={updateAdultAge.isPending}
                isRTL={isRTL}
            >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <FieldWrapper label={c.adultAgeLabel} hint={c.adultAgeHelper}>
                        <div className="relative mt-1">
                            <input
                                type="number"
                                min={1}
                                max={99}
                                disabled={updateAdultAge.isPending}
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 shadow-sm transition focus:border-primary-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-50 disabled:opacity-50"
                                value={adultAge}
                                onChange={(e) => {
                                    const val = Number(e.target.value);
                                    if (val >= 1 && val <= 99) setAdultAge(val);
                                }}
                            />
                            {/* Age badge */}
                            <span className="pointer-events-none absolute inset-y-0 end-8 flex items-center text-xs font-medium text-pimborder-primary-400">
                                {isRTL ? 'سنة' : 'yrs'}
                            </span>
                        </div>
                    </FieldWrapper>

                    {/* Visual age indicator */}
                    <div className="flex items-center gap-3 rounded-xl border border-primring-primary-100 bg-primary-50 px-5 py-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-300 text-lg font-bold text-white shadow">
                            {adultAge}
                        </div>
                        <p className="text-sm text-primabg-primary-400">
                            {isRTL
                                ? `المستخدمون من عمر ${adultAge} سنة فأكثر يُعتبرون بالغين`
                                : `Users aged ${adultAge}+ are considered adults`}
                        </p>
                    </div>
                </div>
            </SectionCard>
        </div>
    );
}

/* ─── Sub-components ─────────────────────────────────────────── */

interface SectionCardProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    onSave: () => void;
    saveLabel: string;
    disabled: boolean;
    isRTL: boolean;
}

function SectionCard({ title, subtitle, children, onSave, saveLabel, disabled, isRTL }: SectionCardProps) {
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {/* Card header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/60 px-6 py-4">
                <div>
                    <h2 className="text-base font-semibold text-gray-900">{title}</h2>
                    {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
                </div>
                <button
                    onClick={onSave}
                    disabled={disabled}
                    className="flex items-center gap-2 rounded-xl bg-primary-300 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary-400 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {disabled && (
                        <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                    )}
                    {saveLabel}
                </button>
            </div>

            {/* Card body */}
            <div className="px-6 py-6">{children}</div>
        </div>
    );
}

interface FieldWrapperProps {
    label: string;
    hint?: string;
    children: React.ReactNode;
}

function FieldWrapper({ label, hint, children }: FieldWrapperProps) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {label}
            </label>
            {children}
            {hint && <p className="text-xs text-gray-400">{hint}</p>}
        </div>
    );
}