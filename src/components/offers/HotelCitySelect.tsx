'use client';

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
import { capitalizeWord } from '@/utils/Helpers';
import { Loader2 } from 'lucide-react';

interface HotelCitySelectProps {
  form: any;
  cities: ICity[];
  /** Fetches options for the dropdown; key is already bound by parent (e.g. hotelCity). */
  getCities: (search?: string) => void;
  locale: string;
  disabled?: boolean;
  /** When true, field is disabled and a spinner is shown; placeholder is never "Loading…". */
  isLoading?: boolean;
  label: string;
}

/**
 * Searchable Hotel city dropdown. Single source of truth: form.hotelCityCode (code) + form.hotelCity (id for API).
 * Options come from parent (e.g. cities.hotelCity), driven by Destination (hotel-only) or To (full package).
 */
export default function HotelCitySelect({
  form,
  cities = [],
  getCities,
  locale,
  disabled = false,
  isLoading = false,
  label,
}: HotelCitySelectProps) {
  const t = useTranslations('translations');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const hotelCityCode: string = useWatch({ control: form.control, name: 'hotelCityCode' }) || '';

  const selectedCity = useMemo(() => {
    if (!hotelCityCode) return null;
    return cities.find((c) => c.code === hotelCityCode) || null;
  }, [cities, hotelCityCode]);

  const displayCities: ICity[] = useMemo(() => {
    let list = cities;
    if (selectedCity) {
      const rest = cities.filter((c) => c.code !== selectedCity.code);
      list = [selectedCity, ...rest];
    }
    if (!searchTerm) return list;
    const term = searchTerm.toLowerCase();
    return list.filter(
      (c) =>
        (c.label || '').toLowerCase().includes(term) ||
        (c.labelAr || '').toLowerCase().includes(term)
    );
  }, [cities, selectedCity, searchTerm]);

  useEffect(() => {
    if (disabled) return;
    getCities(debouncedSearch || '');
  }, [disabled, debouncedSearch, getCities]);

  const displayLabel = (city: ICity) =>
    locale === 'ar' ? (city.labelAr || city.label) : capitalizeWord(city.label || '');

  return (
    <FormField
      name="hotelCityCode"
      control={form.control}
      render={({ field }) => (
        <FormItem>
          <Label className="ml-0 text-sm font-medium text-[#344054]">{label}</Label>
          <FormControl>
            <Select
              disabled={disabled}
              value={hotelCityCode || undefined}
              onValueChange={(code) => {
                field.onChange(code);
                const city = cities.find((c) => c.code === code) || null;
                form.setValue('hotelCity', city?.id ?? '', { shouldDirty: true, shouldValidate: true });
                form.setValue('hotelCityAuto', false, { shouldDirty: true });
                setSearchTerm('');
              }}
              onOpenChange={(open) => {
                if (open && cities.length === 0 && !isLoading) getCities('');
                if (!open) setSearchTerm('');
              }}
            >
              <SelectTrigger className="relative h-14 capitalize">
                <SelectValue placeholder={t('common.buttons.search') || 'Search'} />
                {isLoading && (
                  <span className="pointer-events-none absolute right-3 flex items-center">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </span>
                )}
              </SelectTrigger>
              <SelectContent className="max-h-80 overflow-y-auto relative">
                <div className="p-2 sticky top-0 z-10 bg-white border-b">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder={t('common.buttons.search') || 'Search'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                  />
                </div>
                {isLoading && displayCities.length === 0 ? (
                  <div className="py-4 flex justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : displayCities.length === 0 ? (
                  <div className="py-4 text-center text-sm text-muted-foreground">
                    No cities found
                  </div>
                ) : (
                  displayCities.map((city) => (
                    <SelectItem
                      key={city.id}
                      value={city.code}
                      className="capitalize"
                    >
                      {displayLabel(city)}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </FormControl>
        </FormItem>
      )}
    />
  );
}
