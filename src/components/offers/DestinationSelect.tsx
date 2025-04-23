import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';

import type { ICity } from '@/apis/cities';
import { FormControl, FormField, FormItem } from '@/components/common/form';
import { Label } from '@/components/common/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/common/select';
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
  const a = useTranslations('translations');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const lastSearchTerm = useRef<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const error = getNestedError(form.formState.errors, name);

  useEffect(() => {
    if (getCities && debouncedSearchTerm !== lastSearchTerm.current) {
      getCities(debouncedSearchTerm); // Fetch cities dynamically based on search input
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getCities]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    e.stopPropagation();
  };

  const handleSearchClick = (e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation();
  };

  // Generate a unique value for each city
  const getCityValue = (city: ICity) => {
    return `${city.id}:${city.code}`;
  };

  // Parse the combined value back to get the code
  const parseValueForCode = (value: string): string => {
    const parts = value.split(':');
    return parts.length > 1 && parts[1] ? parts[1] : '';
  };

  return (
    <div>
      <FormField
        name={name}
        control={form.control}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {label}
            </Label>
            <FormControl>
              <Select
                onValueChange={(value) => {
                  const cityCode = parseValueForCode(value);
                  field.onChange(cityCode); // Update form value with just the code

                  if (getHotelsByCity && name === 'toCode' && cityCode) {
                    getHotelsByCity(cityCode); // Use extracted code for API calls
                  }

                  const parts = value.split(':');
                  const cityId = parts.length > 0 ? parts[0] : '';
                  const selectedCity = cities.find(city => city.id.toString() === cityId);
                  if (selectedCity) {
                    form.setValue(name === 'toCode' ? 'to' : 'from', selectedCity.id);
                  }
                }}
                defaultValue={field.value ? (() => {
                  const foundCity = cities.find(city => city.code === field.value);
                  return foundCity ? `${foundCity.id}:${field.value}` : '';
                })() : ''}
              >
                <SelectTrigger className={`h-14 ${error ? 'border-red-500 focus:ring-red-500' : ''
                  }`}
                >
                  <SelectValue placeholder={a('common.buttons.search')} />
                </SelectTrigger>
                <SelectContent>
                  {/* Search input */}
                  <div className="p-2">
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder={a('common.buttons.search')}
                      value={searchTerm}
                      onChange={handleSearchChange}
                      onClick={handleSearchClick}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                    />
                  </div>

                  {/* Filtered cities */}
                  {cities.map(city => (
                    <SelectItem key={city.id} value={getCityValue(city)}>
                      {' '}
                      {locale === 'ar' ? city.labelAr : city.label}
                      <span> - </span>
                      {locale === 'ar' ? city.country.labelAr : city.country.label}
                      {' '}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            {error && <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>}
          </FormItem>
        )}
      />
    </div>
  );
}
