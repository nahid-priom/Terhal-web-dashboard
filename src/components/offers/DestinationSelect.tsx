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

  // Keep the selected city object so it never disappears
  const [selectedCity, setSelectedCity] = useState<ICity | null>(null);

  // On mount or when cities reset, rehydrate selectedCity from form value
  useEffect(() => {
    const code = form.getValues()[name];
    if (code) {
      const found = cities.find(c => c.code === code);
      if (found) setSelectedCity(found);
    }
  }, [form, name, cities]);

  // Fetch cities whenever the debounced term changes
  useEffect(() => {
    if (getCities && debouncedSearchTerm !== lastSearchTerm.current) {
      getCities(debouncedSearchTerm);
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getCities]);

  // Always include selectedCity at the top if it's not in the current list
  const displayCities: ICity[] = React.useMemo(() => {
    if (selectedCity && !cities.some(c => c.id === selectedCity.id)) {
      return [selectedCity, ...cities];
    }
    return cities;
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
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {label}
            </Label>
            <FormControl>
              <Select
                value={ctrlValue}
                // When dropdown opens, focus the search input
                onOpenChange={(open) => {
                  if (open) {
                    // wait for the content to render
                    setTimeout(() => {
                      searchInputRef.current?.focus();
                    }, 0);
                  }
                }}
                onValueChange={(val) => {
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
