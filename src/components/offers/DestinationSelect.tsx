import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useRef, useState } from 'react';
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

interface DestinationSelectProps {
  form: any;
  cities?: ICity[];
  name: string;
  locale?: string;
  getCities?: (search: string) => Promise<void>;
  getHotelsByCity?: (cityCode: string) => Promise<void>;
  label: string;
  disabled?: boolean;
  idFieldName?: string;
  loading?: boolean;
  onCitySelect?: (cityLabel: string, countryLabel?: string, cityCode?: string) => void;
  onCityObject?: (city: ICity) => void;
}

function getIdField(name: string, idFieldName?: string): string {
  return idFieldName ?? (name === 'toCode' ? 'to' : 'from');
}

export default function DestinationSelect({
  form,
  cities = [],
  name,
  locale,
  getCities,
  getHotelsByCity,
  label,
  disabled = false,
  idFieldName,
  loading = false,
  onCitySelect,
  onCityObject,
}: DestinationSelectProps) {
  const tCommon = useTranslations('translations');
  const idField = getIdField(name, idFieldName);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastSearchTerm = useRef<string>('');
  const didRestoreForCode = useRef<string>('');

  const error = getNestedError(form.formState.errors, name);
  const currentCode: string = useWatch({ control: form.control, name }) || '';
  const isStaticList = !getCities;

  const selectedCity = useMemo(() => {
    if (!currentCode) return null;
    return cities.find((c) => c.code === currentCode) || null;
  }, [cities, currentCode]);

  const displayCities: ICity[] = useMemo(() => {
    if (!selectedCity) return cities;
    const rest = cities.filter((c) => c.id !== selectedCity.id);
    return [selectedCity, ...rest];
  }, [cities, selectedCity]);

  useEffect(() => {
    if (!isStaticList) return;
    if (!currentCode) return;
    if (!cities.length) return;

    const exists = cities.some((c) => c.code === currentCode);
    if (exists) return;

    form.setValue(name, '', { shouldDirty: true, shouldTouch: true, shouldValidate: true });
    form.setValue(idField, '', { shouldDirty: true, shouldTouch: true, shouldValidate: true });

    try {
      sessionStorage.removeItem(`${name.split('Code')[0]}_city`);
    } catch { }
  }, [isStaticList, currentCode, cities, form, name, idField]);

  useEffect(() => {
    if (!getCities) return;
    if (!currentCode) return;
    if (debouncedSearchTerm?.trim()) return;

    const exists = cities.some((c) => c.code === currentCode);
    if (exists) return;

    if (didRestoreForCode.current === currentCode) return;
    didRestoreForCode.current = currentCode;

    getCities('');
  }, [currentCode, cities, getCities, debouncedSearchTerm]);

  useEffect(() => {
    if (!getCities) return;
    if (debouncedSearchTerm === lastSearchTerm.current) return;

    getCities(debouncedSearchTerm);
    lastSearchTerm.current = debouncedSearchTerm;
  }, [debouncedSearchTerm, getCities]);

  const fallbackLabel = useMemo(() => {
    if (!currentCode) return '';
    if (isStaticList) return '';
    if (selectedCity) return '';

    try {
      const saved = sessionStorage.getItem(`${name.split('Code')[0]}_city`);
      return saved?.trim() || currentCode;
    } catch {
      return currentCode;
    }
  }, [currentCode, isStaticList, selectedCity, name]);

  return (
    <FormField
      name={name}
      control={form.control}
      render={({ field }) => {
        const value = currentCode || undefined;
        const selectKey = `${name}-${isStaticList ? 'static' : 'dynamic'}-${value || 'empty'}`;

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

                  const city = cities.find((c) => c.code === code) || null;

                  form.setValue(idField, city?.id ?? '', {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  });

                  if (city) {
                    if (onCitySelect) {
                      const cityLabel = locale === 'ar' ? city.labelAr : city.label;
                      const countryLabel = locale === 'ar' ? city.country?.labelAr : city.country?.label;

                      try {
                        sessionStorage.setItem(
                          `${name.split('Code')[0]}_city`,
                          `${city.label} ${city.country?.label || ''}`.trim()
                        );
                      } catch { }

                      onCitySelect(`${cityLabel} ${countryLabel || ''}`.trim(), city.country?.label ?? undefined, code);
                    }

                    if (onCityObject) {
                      onCityObject(city);
                    }
                  }

                  if (getHotelsByCity && name === 'toCode' && code) {
                    getHotelsByCity(code);
                  }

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
                  <SelectValue placeholder={tCommon('common.buttons.search')} />
                  {loading && (
                    <span className="pointer-events-none absolute right-3 flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </span>
                  )}
                </SelectTrigger>

                <SelectContent className="max-h-80 overflow-y-auto relative">
                  <div className="p-2 sticky -top-4 z-10">
                    <input
                      ref={searchInputRef}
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

                  {!isStaticList && currentCode && !selectedCity && !error?.message && (
                    <SelectItem value={currentCode} className="hidden">
                      {fallbackLabel}
                    </SelectItem>
                  )}

                  {displayCities.map((city) => (
                    <SelectItem key={city.id} value={city.code} className="capitalize">
                      {locale === 'ar' ? city.labelAr : capitalizeWord(city.label)}
                      {' – '}
                      {locale === 'ar' ? city.country.labelAr : capitalizeWord(city.country.label)}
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