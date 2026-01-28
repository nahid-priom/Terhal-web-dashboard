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

interface DestinationSelectProps {
  form: any;
  cities?: ICity[];
  name: string;
  locale?: string;
  getCities?: (search: string) => Promise<void>;
  getHotelsByCity?: (cityCode: string) => Promise<void>;
  label: string;
  disabled?: boolean;
  onCitySelect?: (cityLabel: string) => void;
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
  onCitySelect,
}: DestinationSelectProps) {
  const tCommon = useTranslations('translations');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState<ICity | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastSearchTerm = useRef<string>('');
  const didRestoreForCode = useRef<string>(''); // prevents repeated restore fetch

  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const error = getNestedError(form.formState.errors, name);

  /**  Watch ONLY this field (no global watch) */
  const currentCode: string = useWatch({ control: form.control, name }) || '';

  const makeValue = (c: ICity) => `${c.id}:${c.code}`;
  const pickCode = (v: string) => v.split(':')[1] || '';

  // -----------------------------
  // Keep selectedCity in sync
  // -----------------------------
  useEffect(() => {
    if (!currentCode) {
      if (selectedCity) setSelectedCity(null);
      return;
    }

    const found = cities.find((c) => c.code === currentCode);

    if (found) {
      if (!selectedCity || selectedCity.code !== found.code) {
        setSelectedCity(found);
      }
      return;
    }

    //  IMPORTANT: if currentCode isn't in the provided cities list,
    // clear selectedCity so Select doesn't stay stuck on an old city (Umrah switch case)
    if (selectedCity && selectedCity.code !== currentCode) {
      setSelectedCity(null);
    }
  }, [currentCode, cities]);


  // -----------------------------
  // Restore: if currentCode exists but not in cities yet, fetch once
  // IMPORTANT: don't call getCities(currentCode) unless your API expects code search
  // -----------------------------
  useEffect(() => {
    if (!getCities) return;
    if (!currentCode) return;

    //  NEW: do NOT restore while searching (prevents getCities('') after search results arrive)
    if (debouncedSearchTerm?.trim()) return;

    const exists = cities.some((c) => c.code === currentCode);
    if (exists) return;

    if (didRestoreForCode.current === currentCode) return;
    didRestoreForCode.current = currentCode;

    // Fetch a default list that should contain the code (or broaden results)
    getCities('');
  }, [currentCode, cities, getCities, debouncedSearchTerm]);

  // -----------------------------
  // Debounced search
  // -----------------------------
  useEffect(() => {
    if (!getCities) return;

    if (debouncedSearchTerm === lastSearchTerm.current) return;

    getCities(debouncedSearchTerm);
    lastSearchTerm.current = debouncedSearchTerm;
  }, [debouncedSearchTerm, getCities]);

  // -----------------------------
  // Display cities: selectedCity first (unchanged)
  // -----------------------------
  const displayCities: ICity[] = useMemo(() => {
    const filteredCities = selectedCity
      ? cities.filter((c) => c.id !== selectedCity.id)
      : cities;

    return selectedCity ? [selectedCity, ...filteredCities] : filteredCities;
  }, [cities, selectedCity]);

  // -----------------------------
  // Fallback option if currentCode exists but not in cities yet
  // This prevents Select from "not having" the value and glitching.
  // -----------------------------
  const fallbackValue = useMemo(() => {
    if (!currentCode) return null;

    const found = cities.find((c) => c.code === currentCode);
    if (found) return null;

    // Try session storage label if available (so UI doesn't look broken)
    const saved = sessionStorage.getItem(`${name.split('Code')[0]}_city`);
    const labelText =
      saved?.includes(currentCode) ? saved.trim() : currentCode;


    return {
      id: `__fallback__${currentCode}`,
      code: currentCode,
      label: labelText,
      labelAr: labelText,
      country: { label: '', labelAr: '' } as any,
    } as any as ICity;
  }, [currentCode, cities, name]);

  return (
    <FormField
      name={name}
      control={form.control}
      render={({ field }) => {
        // Prefer selectedCity for value, otherwise use a stable id-less value
        //  Make sure Select.value ALWAYS matches a SelectItem.value
        const ctrlValue = selectedCity
          ? makeValue(selectedCity)
          : fallbackValue
            ? makeValue(fallbackValue)
            : currentCode
              ? makeValue({
                id: `__fallback__${currentCode}`,
                code: currentCode,
              } as any)
              : '';


        return (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {label}
            </Label>

            <FormControl>
              <Select
                disabled={disabled}
                value={ctrlValue}
                onValueChange={(val) => {
                  const [id] = val.split(':');
                  const city =
                    displayCities.find((c) => c.id.toString() === id) ||
                    (fallbackValue && id === fallbackValue.id ? fallbackValue : null);

                  const code = pickCode(val);

                  //  Always set the code in the form (never force empty)
                  field.onChange(code);

                  if (city) {
                    setSelectedCity(city);

                    if (onCitySelect) {
                      const cityLabel = locale === 'ar' ? city.labelAr : city.label;
                      const countryLabel =
                        locale === 'ar'
                          ? city.country?.labelAr
                          : city.country?.label;

                      // store EN labels (your original behavior)
                      sessionStorage.setItem(
                        `${name.split('Code')[0]}_city`,
                        `${city.label} ${city.country?.label || ''}`.trim()
                      );

                      onCitySelect(`${cityLabel} ${countryLabel || ''}`.trim());
                    }

                    //  only set to/from when we have an id
                    if (city.id) {
                      form.setValue(name === 'toCode' ? 'to' : 'from', city.id);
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
                  className={`h-14 capitalize ${error ? 'border-red-500 focus:ring-red-500' : ''
                    }`}
                >
                  <SelectValue placeholder={tCommon('common.buttons.search')} />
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

                  {/*  Hidden fallback option (so Select always has a matching value) */}
                  {/*  Always provide a matching item when currentCode exists but not in list */}
                  {(fallbackValue || currentCode) && (
                    <SelectItem
                      value={makeValue(
                        fallbackValue ||
                        ({
                          id: `__fallback__${currentCode}`,
                          code: currentCode,
                          label: currentCode,
                          labelAr: currentCode,
                        } as any)
                      )}
                      className="hidden"
                    >
                      {(fallbackValue?.label || currentCode) ?? ''}
                    </SelectItem>
                  )}


                  {displayCities.map((city) => (
                    <SelectItem
                      key={city.id}
                      value={makeValue(city)}
                      className="capitalize"
                    >
                      {locale === 'ar'
                        ? city.labelAr
                        : capitalizeWord(city.label)}
                      {' – '}
                      {locale === 'ar'
                        ? city.country.labelAr
                        : capitalizeWord(city.country.label)}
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
