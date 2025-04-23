import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';

import { Label } from './label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from './select';

interface SimpleSelectOptionProps<T> {
    name?: string;
    label?: string;
    options: T[];
    displayValue: (item: T) => any;
    valueKey: keyof T;
    value: string;
    onChange: (value: string, selectedItem: T | undefined) => void;
    placeholder?: string;
    searchable?: boolean;
    searchKey?: keyof T;
    onSearch?: (search: string) => void;
    onFetchAdditionalData?: (value: string, selectedItem: T | undefined) => void;
    className?: string;
    error?: string;
}

const SimpleSelectOption = <T,>({
    name,
    label,
    options = [],
    displayValue,
    valueKey,
    value,
    onChange,
    placeholder,
    searchable = false,
    searchKey,
    onSearch,
    onFetchAdditionalData,
    className = '',
    error,
}: SimpleSelectOptionProps<T>) => {
    const t = useTranslations('translations');
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useRef<string>('');

    console.log(name)
    // Debounced search logic
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (onSearch && debouncedSearchTerm.current !== searchTerm) {
                onSearch(searchTerm);
                debouncedSearchTerm.current = searchTerm;
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [searchTerm, onSearch]);

    const filteredOptions = searchable
        ? options.filter(item =>
            String(item[searchKey as keyof T])
                .toLowerCase()
                .includes(searchTerm.toLowerCase()),
        )
        : options;

    const handleValueChange = (newValue: string) => {
        if (newValue) {  // Only set if value is not empty
            const selectedItem = options.find(item => String(item[valueKey]) === newValue);
            onChange(newValue, selectedItem);

            if (onFetchAdditionalData) {
                onFetchAdditionalData(newValue, selectedItem);
            }
        }
    };

    return (
        <div className={className}>
            {label && (
                <Label className="ml-0 text-sm font-medium text-[#344054]">
                    {label}
                </Label>
            )}

            <Select
                onValueChange={handleValueChange}
                value={value || ''}
            >
                <SelectTrigger
                    className={`h-14 ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
                >
                    <SelectValue
                        placeholder={placeholder || t('common.buttons.select_option')}
                    >
                        {options.find(item => String(item[valueKey]) === String(value))
                            ? displayValue(options.find(item => String(item[valueKey]) === String(value))!)
                            : placeholder || t('common.buttons.select_option')}
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {searchable && (
                        <div className="p-2">
                            <input
                                type="text"
                                placeholder={t('common.buttons.search')}
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none"
                            />
                        </div>
                    )}
                    {filteredOptions.map(option => (
                        <SelectItem
                            key={String(option[valueKey])}
                            value={String(option[valueKey])}
                        >
                            {displayValue(option)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {error && (
                <p className="mt-1 text-start text-xs text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
};

export default SimpleSelectOption; 