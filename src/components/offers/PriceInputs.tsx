import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import FloatingInputField from '../common/floatingInputField';

interface PriceInputsProps {
    form: UseFormReturn<any>;
    locale: string;
}

export const PriceInputs: React.FC<PriceInputsProps> = ({ form, locale }) => {
    return (
        <div className="flex flex-wrap gap-4">
            <div className="w-full md:w-1/4">
                <FloatingInputField
                    label="components.table.fields.adult_price"
                    placeholder=" "
                    form={form}
                    name="price.adult"
                    locale={locale}
                />
            </div>
            <div className="w-full md:w-1/4">
                <FloatingInputField
                    label="components.table.fields.children_price"
                    placeholder=" "
                    form={form}
                    name="price.children"
                    locale={locale}
                />
            </div>
            <div className="w-full md:w-1/4">
                <FloatingInputField
                    label="components.table.fields.infant_price"
                    placeholder=" "
                    form={form}
                    name="price.infant"
                    locale={locale}
                />
            </div>
        </div>
    );
}; 