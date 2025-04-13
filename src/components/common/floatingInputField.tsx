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
}

const FloatingInputField: React.FC<FloatingInputFieldProps> = ({
  label,
  form,
  name,
  placeholder,
  locale,
  type = 'text',
  disabled,
}) => {
  const error: any = name
    .split('.')
    .reduce((acc: any, key) => (acc ? acc[key] : undefined), form.formState.errors);

  return (
    <div className="w-full">
      <FloatingInput
        type={type}
        label={label}
        placeholder={placeholder}
        error={error?.message}
        locale={locale}
        disabled={disabled}
        {...form.register(name)}
      />
    </div>
  );
};

export default FloatingInputField;
