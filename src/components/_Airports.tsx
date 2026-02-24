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
import { useAirports } from './hooks/airports';
import { IAirport } from '@/apis/airports';

interface AirportSelectProps {
    form: any;
    name: string;
    locale?: string;
    label: string;
    disabled?: boolean;
    onAirportSelect?: (airportLabel: string, iataCode?: string) => void;
    onAirportObject?: (airport: IAirport) => void;
}

export default function AirportSelect({
    form,
    name,
    locale,
    label,
    disabled = false,
    onAirportSelect,
    onAirportObject,
}: AirportSelectProps) {
    const tCommon = useTranslations('translations');

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const error = getNestedError(form.formState.errors, name);
    const currentCode: string = useWatch({ control: form.control, name }) || '';

    const { data: airportsData, isLoading } = useAirports({
        searchTerm: debouncedSearchTerm,
    });

    const airports = Array.isArray(airportsData) ? airportsData : [];

    const selectedAirport = useMemo(
        () => airports.find((a) => a.iataCode === currentCode) || null,
        [airports, currentCode]
    );

    const displayAirports = useMemo(() => {
        if (!selectedAirport) return airports;
        const rest = airports.filter((a) => a.code !== selectedAirport.code);
        return [selectedAirport, ...rest];
    }, [airports, selectedAirport]);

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

                                    const airport = airports.find((a) => a.iataCode === code) || null;

                                    if (airport) {
                                        if (onAirportSelect) {
                                            const airportLabel = locale === 'ar' ? airport.nameAr : airport.name;
                                            onAirportSelect(airportLabel ?? '', code);
                                        }
                                        if (onAirportObject) {
                                            onAirportObject(airport);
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
                                    <div className="p-2 sticky -top-4 z-10 bg-white">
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

                                    {currentCode && !selectedAirport && !error?.message && (
                                        <SelectItem value={currentCode} className="hidden">
                                            {currentCode}
                                        </SelectItem>
                                    )}

                                    {displayAirports.map((airport) => (
                                        <SelectItem
                                            key={airport.code}
                                            value={airport.iataCode ?? ''}
                                            className="capitalize"
                                        >
                                            {locale === 'ar'
                                                ? airport.nameAr
                                                : capitalizeWord(airport.name)}
                                            {airport.iataCode ? ` – ${airport.iataCode}` : ''}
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