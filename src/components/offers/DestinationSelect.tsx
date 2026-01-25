import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';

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
  const lastFetchedCode = useRef<string>('');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const error = getNestedError(form.formState.errors, name);

  /**  watch ONLY this field */
  const currentCode = form.watch(name);

  // -----------------------------
  // Restore selected city
  // -----------------------------
  useEffect(() => {
    if (!currentCode) {
      return;
    }

    if (!cities.length) return;

    const found = cities.find(c => c.code === currentCode);

    if (found) {
      setSelectedCity(found);
    }
  }, [currentCode, cities]);

  // -----------------------------
  // Restore from session storage
  // -----------------------------
  useEffect(() => {
    if (!currentCode || !getCities) return;

    if (lastFetchedCode.current === currentCode) return;

    const savedCityLabel =
      (sessionStorage.getItem(`${name.split('Code')[0]}_city`) || '')?.split(' ')[0]?.trim();

    getCities(currentCode);

    lastFetchedCode.current = currentCode;
  }, [currentCode, getCities, name]);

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
  // Display cities (unchanged)
  // -----------------------------
  const displayCities: ICity[] = React.useMemo(() => {
    const filteredCities = selectedCity
      ? cities.filter(c => c.id !== selectedCity.id)
      : cities;

    return selectedCity
      ? [selectedCity, ...filteredCities]
      : filteredCities;
  }, [cities, selectedCity]);

  const makeValue = (c: ICity) => `${c.id}:${c.code}`;
  const pickCode = (v: string) => v.split(':')[1] || '';

  return (
    <FormField
      name={name}
      control={form.control}
      render={({ field }) => {
        const ctrlValue =
          selectedCity
            ? makeValue(selectedCity)
            : currentCode
              ? `:${currentCode}`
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
                  const city = displayCities.find(
                    c => c.id.toString() === id
                  );

                  if (city) {
                    setSelectedCity(city);

                    if (onCitySelect) {
                      const cityLabel =
                        locale === 'ar' ? city.labelAr : city.label;
                      const countryLabel =
                        locale === 'ar'
                          ? city.country.labelAr
                          : city.country.label;

                      sessionStorage.setItem(
                        `${name.split('Code')[0]}_city`,
                        `${city.label} ${city.country.label}`
                      );

                      onCitySelect(`${cityLabel} ${countryLabel}`);
                    }
                  }

                  const code = pickCode(val);
                  field.onChange(code);

                  if (getHotelsByCity && name === 'toCode' && code) {
                    getHotelsByCity(code);
                  }

                  // FIX: don't ever set to/from to empty string when city is not found
                  if (city?.id) {
                    form.setValue(
                      name === 'toCode' ? 'to' : 'from',
                      city.id
                    );
                  }

                  setSearchTerm('');
                  lastSearchTerm.current = '';
                }}
                onOpenChange={(open) => {
                  if (!open && searchInputRef.current) {
                    setSearchTerm('');
                  }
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
                      onChange={e => {
                        setSearchTerm(e.target.value);
                        e.stopPropagation();
                      }}
                      onClick={e => e.stopPropagation()}
                      onKeyDown={e => e.stopPropagation()}
                      className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                    />
                  </div>

                  {displayCities.map(city => (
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
