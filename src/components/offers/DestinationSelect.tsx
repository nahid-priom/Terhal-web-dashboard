"use client";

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

interface DestinationSelectProps {
  form: any;
  cities?: ICity[];
  name: string;
  locale?: string;
  getCities?: (search: string) => Promise<void>;
  getHotelsByCity?: (cityCode: string) => Promise<void>;
  label: string;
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
  onCitySelect,
}: DestinationSelectProps) {
  const tCommon = useTranslations('translations');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const lastSearchTerm = useRef<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const error = getNestedError(form.formState.errors, name);
  const initialLoadDone = useRef(false);

  // SessionStorage helpers
  const getCityKey = (fieldName: string) => `${fieldName.split('Code')[0]}_city`;
  const getCodeKey = (fieldName: string) => `${fieldName.split('Code')[0]}_code`;

  const [selectedCity, setSelectedCity] = useState<ICity | null>(null);

  // Focus input when select opens
  useEffect(() => {
    if (searchInputRef.current) searchInputRef.current.focus();
  }, []);

  // Restore city from form/sessionStorage & reset on empty
  const formValues = form.watch();
  useEffect(() => {
    const savedCode = sessionStorage.getItem(getCodeKey(name));
    const currentCode = savedCode ?? formValues[name];

    if (!currentCode) {
      // Reset field if empty
      setSelectedCity(null);
      sessionStorage.removeItem(getCityKey(name));
      sessionStorage.removeItem(getCodeKey(name));
      return;
    }

    const found = cities.find(c => c.code === currentCode);
    if (found) {
      setSelectedCity(found);
      const cityLabel = locale === 'ar' ? found.labelAr : found.label;
      const countryLabel = locale === 'ar' ? found.country.labelAr : found.country.label;

      sessionStorage.setItem(getCityKey(name), `${found.label} ${found.country.label}`);
      sessionStorage.setItem(getCodeKey(name), found.code);

      onCitySelect && onCitySelect(`${cityLabel} ${countryLabel}`);
      initialLoadDone.current = true;
    } else if (!initialLoadDone.current && getCities) {
      initialLoadDone.current = true;
      getCities(currentCode);
    }
  }, [formValues[name], name, cities, getCities, locale, onCitySelect]);

  // API search on user typing
  useEffect(() => {
    if (getCities && debouncedSearchTerm !== lastSearchTerm.current) {
      getCities(debouncedSearchTerm);
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getCities]);

  // Display cities with selectedCity at top
  const displayCities: ICity[] = React.useMemo(() => {
    const filtered = selectedCity ? cities.filter(c => c.id !== selectedCity.id) : cities;
    return selectedCity ? [selectedCity, ...filtered] : filtered;
  }, [cities, selectedCity]);

  const makeValue = (c: ICity) => `${c.id}:${c.code}`;
  const pickCode = (v: string) => v.split(':')[1] || '';

  return (
    <FormField
      name={name}
      control={form.control}
      render={({ field }) => {
        const ctrlValue = selectedCity ? makeValue(selectedCity) : '';

        return (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{label}</Label>
            <FormControl>
              <Select
                value={ctrlValue}
                onValueChange={(val) => {
                  const [id] = val.split(':');
                  const city = displayCities.find(c => c.id.toString() === id);

                  if (city) {
                    setSelectedCity(city);
                    const cityLabel = locale === 'ar' ? city.labelAr : city.label;
                    const countryLabel = locale === 'ar' ? city.country.labelAr : city.country.label;

                    sessionStorage.setItem(getCityKey(name), `${city.label} ${city.country.label}`);
                    sessionStorage.setItem(getCodeKey(name), city.code);

                    onCitySelect && onCitySelect(`${cityLabel} ${countryLabel}`);
                  }

                  const code = pickCode(val);
                  field.onChange(code);

                  if (getHotelsByCity && name === 'toCode' && code) {
                    getHotelsByCity(code);
                  }

                  form.setValue(name === 'toCode' ? 'to' : 'from', city?.id ?? '');
                }}
                onOpenChange={(open) => {
                  if (open) setTimeout(() => searchInputRef.current?.focus(), 0);
                  else {
                    setSearchTerm('');
                    searchInputRef.current?.blur();
                  }
                }}
              >
                <SelectTrigger className={`h-14 capitalize ${error ? 'border-red-500 focus:ring-red-500' : ''}`}>
                  <SelectValue placeholder={tCommon('common.buttons.search')} />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  <div className="p-2">
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder={tCommon('common.buttons.search')}
                      value={searchTerm}
                      onChange={e => { setSearchTerm(e.target.value); e.stopPropagation(); }}
                      onClick={e => e.stopPropagation()}
                      onKeyDown={e => e.stopPropagation()}
                      className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                    />
                  </div>
                  {displayCities.map(city => (
                    <SelectItem key={city.id} value={makeValue(city)} className='capitalize'>
                      {locale === 'ar' ? city.labelAr : city.label} – {locale === 'ar' ? city.country.labelAr : city.country.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            {error && <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>}
          </FormItem>
        );
      }}
    />
  );
}
