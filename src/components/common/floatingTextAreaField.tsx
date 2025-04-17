import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { FloatingTextArea } from '@/components/common/floatingTextArea';

interface FloatingTextAreaFieldProps {
    label: string;
    form: UseFormReturn<any>;
    name: string;
    placeholder: string;
    locale?: string;
    rows?: number;
    disabled?: boolean;
}

const FloatingTextAreaField: React.FC<FloatingTextAreaFieldProps> = ({
    label,
    form,
    name,
    placeholder,
    locale,
    rows = 4,
    disabled,
}) => {
    const error: any = name
        .split('.')
        .reduce((acc: any, key) => (acc ? acc[key] : undefined), form.formState.errors);

    return (
        <div className="w-full">
            <FloatingTextArea
                label={label}
                placeholder={placeholder}
                error={error?.message || error}
                locale={locale}
                rows={rows}
                disabled={disabled}
                {...form.register(name)}
            />
        </div>
    );
};

export default FloatingTextAreaField; 