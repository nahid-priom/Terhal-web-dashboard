'use client';

import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { useWatch } from 'react-hook-form';

import type { ICity } from '@/apis/cities';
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

interface HotelCitySelectProps {
  form: UseFormReturn<Record<string, unknown>>;
  cities: ICity[];
  getCities: (search: string) => Promise<void>;
  label: string;
  disabled?: boolean;
  loading?: boolean;
  locale?: string;
  onCitySelect?: () => void;
  /** Called when hotel city value changes (newCityId). Call before form update so handler can read previous value. */
  onCityChange?: (newCityId: string) => void;
  /** When form has a value not in `cities` (e.g. after load), show this so the select is not empty. */
  selectedCityLabel?: string;
}

/**
 * Hotel City select: value = city.id, label = city.name + country only.
 * Never shows IATA code in UI.
 */
export default function HotelCitySelect({
  form,
  cities = [],
  getCities,
  label,
  disabled = false,
  loading = false,
  locale,
  onCitySelect,
  onCityChange,
  selectedCityLabel,
}: HotelCitySelectProps) {
  const tCommon = useTranslations('translations');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const lastSearchTerm = useRef<string>('');

  const error = getNestedError(form.formState.errors, 'hotelCity');
  const watched = useWatch({ control: form.control, name: 'hotelCity' });
  const currentId: string | undefined =
    typeof watched === 'string' && watched.trim() ? watched.trim() : undefined;

  const selectedCity = useMemo(() => {
    if (!currentId) return null;
    const found = cities.find((c) => c.id === currentId);
    if (found) return found;
    return {
      id: currentId,
      label: selectedCityLabel ?? '',
      labelAr: selectedCityLabel ?? '',
      code: '',
      country: { id: '', label: '', labelAr: '' },
    } as ICity;
  }, [cities, currentId, selectedCityLabel]);

  const hasValueButNoLabel = Boolean(currentId && !cities.some((c) => c.id === currentId) && !selectedCityLabel);
  const showSpinnerOnly = loading || hasValueButNoLabel;

  const displayCities: ICity[] = useMemo(() => {
    if (!currentId) return cities;
    const inList = cities.some((c) => c.id === currentId);
    if (inList) {
      const selected = cities.find((c) => c.id === currentId)!;
      const rest = cities.filter((c) => c.id !== currentId);
      return [selected, ...rest];
    }
    return [selectedCity!, ...cities];
  }, [cities, currentId, selectedCity]);

  useEffect(() => {
    if (debouncedSearchTerm === lastSearchTerm.current) return;
    getCities(debouncedSearchTerm);
    lastSearchTerm.current = debouncedSearchTerm;
  }, [debouncedSearchTerm, getCities]);

  return (
    <FormField
      name="hotelCity"
      control={form.control}
      render={({ field }) => {
        const value = currentId || undefined;
        const selectKey = `hotelCity-id-${value ?? 'empty'}`;

        return (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{label}</Label>
            <FormControl>
              <Select
                key={selectKey}
                disabled={disabled}
                value={value}
                onValueChange={(id) => {
                  onCityChange?.(id);
                  field.onChange(id);
                  const city = cities.find((c) => c.id === id) ?? null;
                  form.setValue('hotelCityCode', city?.code ?? '', { shouldDirty: true });
                  onCitySelect?.();
                  setSearchTerm('');
                  lastSearchTerm.current = '';
                }}
                onOpenChange={(open) => {
                  if (!open) setSearchTerm('');
                }}
              >
                <SelectTrigger
                  className={`relative h-14 capitalize ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
                >
                  <SelectValue placeholder={tCommon('common.buttons.search')}>
                    {selectedCity && !showSpinnerOnly
                      ? (() => {
                        const cityPart = locale === 'ar' ? selectedCity.labelAr : capitalizeWord(selectedCity.label);
                        const countryPart = locale === 'ar' ? selectedCity.country?.labelAr : capitalizeWord(selectedCity.country?.label ?? '');
                        const text = [cityPart, countryPart].filter(Boolean).join(', ');
                        return text || null;
                      })()
                      : null}
                  </SelectValue>
                  {showSpinnerOnly && (
                    <span className="pointer-events-none absolute right-3 flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </span>
                  )}
                </SelectTrigger>
                <SelectContent className="relative max-h-80 overflow-y-auto">
                  <div className="sticky -top-4 z-10 p-2">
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
                  {displayCities.map((city) => (
                    <SelectItem key={city.id} value={city.id} className="capitalize">
                      {locale === 'ar' ? city.labelAr : capitalizeWord(city.label)}
                      , {locale === 'ar' ? city.country?.labelAr : capitalizeWord(city.country?.label ?? '')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            {error && (
              <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>
            )}
          </FormItem>
        );
      }}
    />
  );
}
