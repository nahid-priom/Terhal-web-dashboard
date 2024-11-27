import * as React from 'react';

import { cn } from '@/libs/utils';

export type InputProps = {
  Icon?: React.ElementType;
  IconClick?: () => void;
  IconClassName?: string;
  error?: any;
    locale?: any;
  label?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

const FloatingInput = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      Icon,
      IconClick,
      IconClassName = 'flex items-center justify-center h-full top-0 bottom-0',
      error,
        locale,
      label,
      placeholder = ' ',
      ...props
    },
    ref,
  ) => {
    return (
      <div className="relative w-full">
        <input
          type={type}
          className={cn(
            'peer font-medium h-16 w-full text-[#667085] rounded-[10px] border border-input border-[#D0D5DD] bg-transparent px-3 pt-6 pb-1 text-sm placeholder-transparent focus:outline-none focus:border-ring focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            className,
            error && 'border-red-500 focus:ring-red-500',
          )}
          placeholder={placeholder}
          ref={ref}
          {...props}
        />
        <label
          className={cn(
            ' font-normal absolute text-xs top-3  text-muted-foreground transition-all duration-200 ease-in-out text-[#51525C]',
            'peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-muted-foreground ',
            'peer-focus:top-3 peer-focus:text-xs peer-focus:text-ring',
            'peer:not(:placeholder-shown):top-3 peer:not(:placeholder-shown):text-xs',
            error && 'text-red-500',
              locale === 'ar' ? 'right-3' : 'left-3'
          )}
        >
          {label}
        </label>
        {Icon && (
          <div
            onClick={IconClick}
            className={`absolute cursor-pointer ${IconClassName}`}
          >
            <Icon />
          </div>
        )}
        {error && (
          <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>
        )}
      </div>
    );
  },
);
FloatingInput.displayName = 'Input';

export { FloatingInput };
