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
}

export default function DestinationSelect({
  form,
  cities = [],
  name,
  locale,
  getCities,
  getHotelsByCity,
  label,
}: DestinationSelectProps) {
  const tCommon = useTranslations('translations');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const lastSearchTerm = useRef<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const error = getNestedError(form.formState.errors, name);
  const initialLoadDone = useRef(false);

  // Add effect to focus search input when select opens
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // 1) Keep your selected city object in state
  const [selectedCity, setSelectedCity] = useState<ICity | null>(null);

  // 2) If form resets/initializes, try to find & restore that object
  useEffect(() => {
    const code = form.getValues()[name];
    console.log(`[DestinationSelect] ${name} checking form value: ${code}`);

    if (code) {
      console.log(`[DestinationSelect] Looking for city with code: ${code} in list of ${cities.length} cities`);
      const found = cities.find(c => c.code === code);
      if (found) {
        console.log(`[DestinationSelect] Found city: ${found.label}`);
        setSelectedCity(found);
        initialLoadDone.current = true;
      } else if (!initialLoadDone.current && getCities && code) {
        // If we haven't found the city yet and we're on the initial load,
        // try searching for it by code - ONLY ONCE
        console.log(`[DestinationSelect] City not found on initial load, searching by code: ${code}`);
        initialLoadDone.current = true; // Mark as done before the API call to prevent additional calls
        getCities(code);
      } else {
        console.log(`[DestinationSelect] City not found for code: ${code}`);
      }
    } else {
      // Clear selection if form value is empty
      console.log(`[DestinationSelect] ${name} form value is empty, clearing selection`);
      setSelectedCity(null);
    }
  }, [form, name, cities]); // Remove getCities from dependencies to prevent loops

  // Add an effect to initialize on field value change - with a separate useEffect for watching
  const formValues = form.watch();
  useEffect(() => {
    const currentCode = formValues[name];
    if (currentCode && (!selectedCity || selectedCity.code !== currentCode)) {
      const found = cities.find(c => c.code === currentCode);
      if (found) {
        console.log(`[DestinationSelect] Setting selected city on field change: ${found.label}`);
        setSelectedCity(found);
        initialLoadDone.current = true;
      } else if (!initialLoadDone.current && getCities && currentCode) {
        // If watching a change and we don't have the city in our list yet - ONLY ONCE
        console.log(`[DestinationSelect] City not found on watch, searching by code: ${currentCode}`);
        initialLoadDone.current = true; // Mark as done before the API call
        getCities(currentCode);
      }
    }
  }, [formValues, name, cities, selectedCity]); // Remove getCities from dependencies

  // 3) Fire off your API search whenever the user types
  useEffect(() => {
    if (getCities && debouncedSearchTerm !== lastSearchTerm.current) {
      getCities(debouncedSearchTerm);
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getCities]);

  // 4) Build the list you actually render:
  //    → always prepend selectedCity if it's not already in your fetched array
  const displayCities: ICity[] = React.useMemo(() => {
    // Remove the selected city from the list if it exists to avoid duplicates
    const filteredCities = selectedCity
      ? cities.filter(c => c.id !== selectedCity.id)
      : cities;

    // Place selected city at the top of the list if it exists
    return selectedCity
      ? [selectedCity, ...filteredCities]
      : filteredCities;
  }, [cities, selectedCity]);

  // Helpers for packing/unpacking the Select value
  const makeValue = (c: ICity) => `${c.id}:${c.code}`;
  const pickCode = (v: string) => v.split(':')[1] || '';

  return (
    <FormField
      name={name}
      control={form.control}
      render={({ field }) => {
        const ctrlValue = selectedCity ? makeValue(selectedCity) : '';
        console.log(`[DestinationSelect] ${name} rendering with ctrlValue: ${ctrlValue}, field value: ${field.value}`);

        return (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {label}
            </Label>
            <FormControl>
              <Select
                value={ctrlValue}
                onValueChange={(val) => {
                  // Map the packed value back to your city object + form values
                  const [id] = val.split(':');
                  const city = displayCities.find(c => c.id.toString() === id);
                  if (city) setSelectedCity(city);

                  const code = pickCode(val);
                  field.onChange(code);

                  if (getHotelsByCity && name === 'toCode' && code) {
                    getHotelsByCity(code);
                  }

                  form.setValue(
                    name === 'toCode' ? 'to' : 'from',
                    city?.id ?? ''
                  );
                }}
                onOpenChange={(open) => {
                  if (!open && searchInputRef.current) {
                    searchInputRef.current.blur();
                  }
                }}
              >
                <SelectTrigger
                  className={`h-14 ${error ? 'border-red-500 focus:ring-red-500' : ''
                    }`}
                >
                  <SelectValue placeholder={tCommon('common.buttons.search')} />
                </SelectTrigger>
                <SelectContent>
                  <div className="p-2">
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
                    <SelectItem key={city.id} value={makeValue(city)}>
                      {locale === 'ar' ? city.labelAr : city.label}
                      {' – '}
                      {locale === 'ar'
                        ? city.country.labelAr
                        : city.country.label}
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
