import { useTranslations } from 'next-intl';
import React, { useMemo, useState } from 'react';
import { useWatch } from 'react-hook-form';

import { FormControl, FormField, FormItem } from '@/components/common/form';
import { Label } from '@/components/common/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/common/select';
import { useDebounce } from '@/components/hooks/common/use-debounce';
import getNestedError from '@/utils/getNestedError';
import { capitalizeWord } from '@/utils/Helpers';
import { Loader2 } from 'lucide-react';
import { useAirlines } from './hooks/airlines/useAirlines';
import { IAirline } from '@/apis/airlines';

interface AirlineSelectProps {
    form: any;
    name: string;
    locale?: string;
    label: string;
    disabled?: boolean;
    onAirlineSelect?: (airlineLabel: string, iataCode?: string) => void;
    onAirlineObject?: (airline: IAirline) => void;
}

export default function AirlineSelect({
    form,
    name,
    locale,
    label,
    disabled = false,
    onAirlineSelect,
    onAirlineObject,
}: AirlineSelectProps) {
    const tCommon = useTranslations('translations');

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const error = getNestedError(form.formState.errors, name);
    const currentCode: string = useWatch({ control: form.control, name }) || '';

    const { data: airlinesData, isLoading } = useAirlines({
        page: 1,
        take: 50,
        searchTerm: debouncedSearchTerm,
    });

    const airlines = airlinesData?.data ?? [];

    const selectedAirline = useMemo(
        () => airlines.find((a) => a.iataCode === currentCode) || null,
        [airlines, currentCode]
    );

    const displayAirlines = useMemo(() => {
        if (!selectedAirline) return airlines;
        const rest = airlines.filter((a) => a.id !== selectedAirline.id);
        return [selectedAirline, ...rest];
    }, [airlines, selectedAirline]);

    const selectKey = `${name}-${currentCode || 'empty'}`;

    return (
        <FormField
            name={name}
            control={form.control}
            render={({ field }) => {
                const value = currentCode || undefined;

                return (
                    <FormItem>
                        <Label className="ml-0 text-sm font-medium text-[#344054]">
                            {label}
                        </Label>

                        <FormControl>
                            <Select
                                key={selectKey}
                                disabled={disabled}
                                value={value}
                                onValueChange={(code) => {
                                    field.onChange(code);

                                    const airline = airlines.find((a) => a.iataCode === code) || null;

                                    if (airline) {
                                        if (onAirlineSelect) {
                                            const airlineLabel = locale === 'ar' ? airline.nameAr : airline.name;
                                            onAirlineSelect(airlineLabel ?? "", code);
                                        }
                                        if (onAirlineObject) {
                                            onAirlineObject(airline);
                                        }
                                    }

                                    setSearchTerm('');
                                }}
                                onOpenChange={(open) => {
                                    if (!open) setSearchTerm('');
                                }}
                            >
                                <SelectTrigger
                                    className={`relative h-14 capitalize ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
                                >
                                    <SelectValue placeholder={tCommon('common.buttons.search')} />
                                    {isLoading && (
                                        <span className="pointer-events-none absolute right-3 flex items-center">
                                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                        </span>
                                    )}
                                </SelectTrigger>

                                <SelectContent className="max-h-80 overflow-y-auto relative">
                                    <div className="p-2 sticky -top-4 z-10">
                                        <input
                                            type="text"
                                            placeholder={tCommon('common.buttons.search')}
                                            value={searchTerm}
                                            onChange={(e) => {
                                                setSearchTerm(e.target.value);
                                                e.stopPropagation();
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => e.stopPropagation()}
                                            className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                                        />
                                    </div>

                                    {currentCode && !selectedAirline && !error?.message && (
                                        <SelectItem value={currentCode} className="hidden">
                                            {currentCode}
                                        </SelectItem>
                                    )}

                                    {displayAirlines.map((airline) => (
                                        <SelectItem
                                            key={airline.id}
                                            value={airline.iataCode ?? ""}
                                            className="capitalize"
                                        >
                                            {airline.avatar && (
                                                <img
                                                    src={airline.avatar}
                                                    alt={airline.name}
                                                    className="inline-block h-4 w-4 mr-2 object-contain"
                                                />
                                            )}
                                            {locale === 'ar'
                                                ? airline.nameAr
                                                : capitalizeWord(airline.name)}
                                            {airline.iataCode ? ` – ${airline.iataCode}` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormControl>

                        {error && (
                            <p className="mt-1 text-start text-xs text-red-500">
                                {error.message}
                            </p>
                        )}
                    </FormItem>
                );
            }}
        />
    );
}