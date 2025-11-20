import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { FormControl, FormField, FormItem } from '../common/form';
import { Label } from '../common/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../common/select';

interface SelectOptionProps<T> {
  form?: UseFormReturn<any>;
  name: string;
  label?: string;
  options: T[];
  displayValue: (item: T) => any;
  valueKey: keyof T;
  placeholder?: string;
  searchable?: boolean;
  searchKey?: keyof T;
  onSearch?: (search: string) => void;
  onSelect?: (value: string, selectedItem: T | undefined) => void;
  onFetchAdditionalData?: (value: string, selectedItem: T | undefined) => void;
  rules?: any;
}

const SelectOption = <T,>({
  form,
  name,
  label,
  options = [],
  displayValue,
  valueKey,
  placeholder,
  searchable = false,
  searchKey,
  onSearch,
  onSelect,
  onFetchAdditionalData,
  rules,
}: SelectOptionProps<T>) => {
  const t = useTranslations('translations');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useRef<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const error: any = form?.formState.errors[name];

  // 1) Debounce onSearch calls
  useEffect(() => {
    const id = setTimeout(() => {
      if (onSearch && debouncedSearchTerm.current !== searchTerm) {
        onSearch(searchTerm);
        debouncedSearchTerm.current = searchTerm;
      }
    }, 300);
    return () => clearTimeout(id);
  }, [searchTerm, onSearch]);

  // 2) Whenever dropdown opens, focus the input
  // 3) Whenever searchTerm changes and dropdown is open, re-focus the input
  useEffect(() => {
    if (open && searchable) {
      // next tick to ensure the input is mounted
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    }
  }, [open, searchTerm, searchable]);

  const filteredOptions = searchable
    ? options.filter(item =>
      String(item[searchKey as keyof T])
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
    : options;

  return (
    <div>
      <FormField
        control={form?.control}
        name={name}
        rules={rules}
        render={({ field }) => (
          <FormItem>
            {label && (
              <Label className="ml-0 text-sm font-medium text-[#344054]">
                {label}
              </Label>
            )}

            <FormControl>
              <Select
                value={String(field.value || '')}
                onValueChange={(value) => {
                  if (value) {
                    // always store the English key (valueKey)
                    field.onChange(value);

                    const sel = options.find(
                      (item) => String(item[valueKey]) === value
                    );

                    onSelect?.(value, sel);
                    onFetchAdditionalData?.(value, sel);
                  }
                }}
                onOpenChange={setOpen}
              >
                <SelectTrigger
                  className={`h-14 ${error ? 'border-red-500 focus:ring-red-500' : ''
                    }`}
                >
                  <SelectValue
                    placeholder={placeholder || t('common.buttons.select_option')}
                  >
                    {options.find(
                      (item) =>
                        String(item[valueKey]) === String(field.value)
                    )
                      ? displayValue(
                        options.find(
                          (item) =>
                            String(item[valueKey]) === String(field.value)
                        )!
                      )
                      : placeholder || t('common.buttons.select_option')}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {searchable && (
                    <div className="p-2">
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder={t('common.buttons.search')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="max-h-60 overflow-y-auto overscroll-contain">
                    {filteredOptions.map((option) => (
                      <SelectItem
                        key={String(option[valueKey])}
                        // always send the English value key
                        value={String(option[valueKey])}
                      >
                        {displayValue(option)}
                      </SelectItem>
                    ))}
                  </div>
                </SelectContent>
              </Select>
            </FormControl>

            {error && (
              <p className="mt-1 text-start text-xs text-red-500">
                {error.message}
              </p>
            )}
          </FormItem>
        )}
      />
    </div>
  );

};

export default SelectOption;
