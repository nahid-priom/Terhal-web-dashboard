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

    if (code) {
      const found = cities.find(c => c.code === code);
      if (name.split('Code')[0] == 'from') {

        sessionStorage.setItem(`${name.split('Code')[0]}_city`, `${found?.label} ${found?.country.label}`)
        sessionStorage.setItem(`${name.split('Code')[0]}_code`, `${found?.code}`)
      }
      if (name.split('Code')[0] == 'to') {

        sessionStorage.setItem(`${name.split('Code')[0]}_city`, `${found?.label} ${found?.country.label}`)
        sessionStorage.setItem(`${name.split('Code')[0]}_code`, `${found?.code}`)
      }
      if (found) {
        setSelectedCity(found);
        initialLoadDone.current = true;
      } else if (!initialLoadDone.current && getCities && code) {
        // If we haven't found the city yet and we're on the initial load,
        // try searching for it by code - ONLY ONCE
        initialLoadDone.current = true; // Mark as done before the API call to prevent additional calls
        getCities(code);
      } else {
      }
    } else {
      // Clear selection if form value is empty
      setSelectedCity(null);
    }
  }, [form, name, cities]); // Remove getCities from dependencies to prevent loops

  // Add an effect to initialize on field value change - with a separate useEffect for watching
  const formValues = form.watch();
  useEffect(() => {
    const savedCode = sessionStorage.getItem(`${name.split('Code')[0]}_code`)
    const currentCode = savedCode ?? formValues[name];
    console.log({ currentCode })
    if (currentCode) {
      const found = cities.find(c => c.code === currentCode);
      console.log({ found })
      if (found) {
        setSelectedCity(found);
        const cityLabel = locale === 'ar' ? found.labelAr : found.label;
        const countryLabel = locale === 'ar' ? found.country.labelAr : found.country.label;
        if (name.split('Code')[0] == 'from') {

          sessionStorage.setItem(`${name.split('Code')[0]}_city`, `${found?.label} ${found?.country.label}`)
          sessionStorage.setItem(`${name.split('Code')[0]}_code`, `${found?.code}`)
        }
        if (name.split('Code')[0] == 'to') {

          sessionStorage.setItem(`${name.split('Code')[0]}_city`, `${found?.label} ${found?.country.label}`)
          sessionStorage.setItem(`${name.split('Code')[0]}_code`, `${found?.code}`)
        }
        onCitySelect && onCitySelect(`${cityLabel} ${countryLabel}`)
        initialLoadDone.current = true;
      } else if (!initialLoadDone.current && getCities && currentCode) {
        // If watching a change and we don't have the city in our list yet - ONLY ONCE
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

                  if (city) {
                    setSelectedCity(city);
                    // Call onCitySelect with the city label if the prop exists
                    if (onCitySelect) {
                      const cityLabel = locale === 'ar' ? city.labelAr : city.label;
                      const countryLabel = locale === 'ar' ? city.country.labelAr : city.country.label;
                      sessionStorage.setItem(`${name.split('Code')[0]}_city`, `${city.label} ${city.country.label}`)
                      onCitySelect(`${cityLabel} ${countryLabel}`);
                    }
                  }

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
                  if (open && searchInputRef.current) {
                    setTimeout(() => {
                      searchInputRef.current?.focus();
                    }, 0);
                  } else if (!open && searchInputRef.current) {
                    setSearchTerm('');
                    searchInputRef.current.blur();
                  }
                }}
              >
                <SelectTrigger
                  className={`h-14 capitalize ${error ? 'border-red-500 focus:ring-red-500' : ''
                    }`}
                >
                  <SelectValue placeholder={tCommon('common.buttons.search')} />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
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
                    <SelectItem key={city.id} value={makeValue(city)} className='capitalize'>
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
