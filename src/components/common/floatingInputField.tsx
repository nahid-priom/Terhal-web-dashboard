import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { FloatingInput } from '@/components/common/floatingInput';

interface FloatingInputFieldProps {
  label: string;
  form: UseFormReturn<any>;
  name: string;
  placeholder: string;
  locale?: string;
  type?: string;
  disabled?: boolean;
  className?: string;
  ref?: React.RefObject<HTMLInputElement | null>;
}

const FloatingInputField: React.FC<FloatingInputFieldProps> = ({
  label,
  form,
  name,
  placeholder,
  locale,
  type = 'text',
  disabled,
  className, ref
}) => {
  const error: any = name
    .split('.')
    .reduce((acc: any, key) => (acc ? acc[key] : undefined), form.formState.errors);

  return (
    <div className="w-full" ref={ref}>
      <FloatingInput
        type={type}
        onClick={(e) => {
          if (type == 'datetime-local') {
            (e.target as HTMLInputElement).showPicker();
          }
        }}
        min={0}
        label={label}
        placeholder={placeholder}
        error={error?.message}
        locale={locale}
        disabled={disabled}
        {...form.register(name, {
          onBlur: (e) => {
            const value = e.target.value;
            if (name.toLowerCase().includes('price')) {

              // Only run for numbers without a decimal point
              if (value && !value.includes('.')) {
                const newValue = `${value}.000`;
                form.setValue(name, newValue, { shouldValidate: true });
              }
            }
          }
        })}

        className={className}
      />
    </div>
  );
};

export default FloatingInputField;
