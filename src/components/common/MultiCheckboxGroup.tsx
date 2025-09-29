'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { Checkbox } from '@/components/common/checkbox';
import { FormControl, FormField, FormItem, FormMessage } from '@/components/common/form';

type MultiCheckboxGroupProps<T> = {
    form: UseFormReturn<any>;
    name: string;
    label?: string;
    options: T[];
    valueKey: keyof T;
    displayValue: (item: T) => string;
    className?: string;
};

export default function MultiCheckboxGroup<T>({
    form,
    name,
    label,
    options,
    valueKey,
    displayValue,
    className,
}: MultiCheckboxGroupProps<T>) {
    return (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => {
                const selectedValues: string[] = Array.isArray(field.value) ? field.value : [];

                const toggle = (value: string) => {
                    if (selectedValues.includes(value)) {
                        field.onChange(selectedValues.filter(v => v !== value));
                    } else {
                        field.onChange([...selectedValues, value]);
                    }
                };

                return (
                    <FormItem className={className}>
                        {label && <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{label}</label>}
                        <FormControl>
                            <div className="flex flex-wrap gap-3 py-2">
                                {options.map((opt, idx) => {
                                    const val = String(opt[valueKey]);
                                    const checked = selectedValues.includes(val);
                                    const id = `${name}-${idx}`;
                                    return (
                                        <label key={val} htmlFor={id} className="inline-flex items-center gap-2">
                                            <Checkbox id={id} checked={checked} onCheckedChange={() => toggle(val)} />
                                            <span className="text-sm">{displayValue(opt)}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                );
            }}
        />
    );
}


