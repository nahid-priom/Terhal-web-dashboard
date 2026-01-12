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
  const lastSearchTerm = useRef<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const error = getNestedError(form.formState.errors, name);

  const [selectedCity, setSelectedCity] = useState<ICity | null>(null);

  // Restore from form value when cities load
  useEffect(() => {
    const code = form.getValues()[name];
    if (!code) {
      setSelectedCity(null);
      return;
    }

    const savedCityLabel = (sessionStorage.getItem(`${name.split('Code')[0]}_city`) || "").split(' ')[0];

    if (getCities) {
      getCities(savedCityLabel?.trim() || code || '');
    }

    const found = cities.find(c => c.code === code);
    if (found) {
      setSelectedCity(found);
    }
  }, [cities, name]);

  const formValues = form.watch();
  useEffect(() => {
    const currentCode = formValues[name];
    if (currentCode && (!selectedCity || selectedCity.code !== currentCode)) {
      const found = cities.find(c => c.code === currentCode);
      if (found) {
        setSelectedCity(found);
        const cityLabel = locale === 'ar' ? found.labelAr : found.label;
        const countryLabel = locale === 'ar' ? found.country.labelAr : found.country.label;
        sessionStorage.setItem(`${name.split('Code')[0]}_city`, `${found.label} - ${found.country.label}`);
        onCitySelect && onCitySelect(`${cityLabel} - ${countryLabel}`);
      } else if (getCities && currentCode) {
        getCities(currentCode);
      }
    }
  }, [formValues, name, cities, selectedCity]);

  useEffect(() => {
    if (getCities && debouncedSearchTerm !== lastSearchTerm.current) {
      getCities(debouncedSearchTerm);
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getCities]);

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
        const ctrlValue = selectedCity ? makeValue(selectedCity) : '';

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
                  const [id] = val.split(":");
                  const city = displayCities.find((c) => c.id.toString() === id);

                  if (city) {
                    setSelectedCity(city);

                    if (onCitySelect) {
                      const cityLabel = locale === "ar" ? city.labelAr : city.label;
                      const countryLabel =
                        locale === "ar" ? city.country.labelAr : city.country.label;

                      sessionStorage.setItem(
                        `${name.split("Code")[0]}_city`,
                        `${city.label} ${city.country.label}`
                      );

                      onCitySelect(`${cityLabel} ${countryLabel}`);
                    }
                  }

                  const code = pickCode(val);
                  field.onChange(code);

                  if (getHotelsByCity && name === "toCode" && code) {
                    getHotelsByCity(code);
                  }

                  form.setValue(name === "toCode" ? "to" : "from", city?.id ?? "");

                  setSearchTerm("");
                  lastSearchTerm.current = "";

                  if (getCities) {
                    getCities(name === "toCode" ? "to" : "from");
                  }
                }}
                onOpenChange={(open) => {
                  if (!open && searchInputRef.current) {
                    setSearchTerm('');
                  }
                }}
              >
                <SelectTrigger
                  className={`h-14 capitalize ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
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
                    <SelectItem key={city.id} value={makeValue(city)} className='capitalize'>
                      {locale === 'ar' ? city.labelAr : capitalizeWord(city.label)}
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
