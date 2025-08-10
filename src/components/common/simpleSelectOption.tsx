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
    // When true, filters by the stringified result of displayValue(item)
    // This is useful when you want to search across multiple fields
    // that are already composed in displayValue
    searchByDisplayValue?: boolean;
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
    searchByDisplayValue = false,
    onSearch,
    onFetchAdditionalData,
    className = '',
    error,
}: SimpleSelectOptionProps<T>) => {
    const t = useTranslations('translations');
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useRef<string>('');
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);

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

    // Focus management for search input
    useEffect(() => {
        if (open && searchable) {
            const input = searchInputRef.current;
            if (input) {
                input.focus();
            }
        }
    }, [open, searchable]);

    const filteredOptions = searchable
        ? options.filter(item => {
            const rawValue = searchByDisplayValue
                ? displayValue(item)
                : (searchKey ? (item[searchKey as keyof T] as unknown) : '');
            const haystack = String(rawValue ?? '').toLowerCase();
            const needle = searchTerm.toLowerCase();
            return haystack.includes(needle);
        })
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

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const handleSearchBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        // Prevent blur if dropdown is still open
        if (open) {
            e.preventDefault();
            e.target.focus();
        }
    };

    const handleContentClick = (e: React.MouseEvent) => {
        e.stopPropagation();
    };

    const handleInputClick = (e: React.MouseEvent) => {
        e.stopPropagation();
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
                onOpenChange={setOpen}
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
                <SelectContent ref={contentRef} onClick={handleContentClick}>
                    {searchable && (
                        <div className="p-2">
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder={t('common.buttons.search')}
                                value={searchTerm}
                                onChange={handleSearchChange}
                                onBlur={handleSearchBlur}
                                onClick={handleInputClick}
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