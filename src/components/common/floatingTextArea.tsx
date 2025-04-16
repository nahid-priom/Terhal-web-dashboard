import * as React from 'react';

import { cn } from '@/libs/utils';

export type TextAreaProps = {
  Icon?: React.ElementType;
  IconClick?: () => void;
  IconClassName?: string;
  error?: any;
  locale?: any;
  label?: string;
  disabled?: boolean;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const FloatingTextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      className,
      Icon,
      IconClick,
      IconClassName = 'flex items-center justify-center h-full top-0 bottom-0',
      error,
      locale,
      label,
      placeholder = ' ',
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <div className="relative w-full">
        <label
          className={cn(
            'block font-normal text-xs text-muted-foreground text-[#51525C] mb-1',
            error && 'text-red-500',
          )}
        >
          {label}
        </label>
        <textarea
          className={cn(
            'peer font-medium w-full text-[#667085] rounded-[10px] border border-input border-[#D0D5DD] bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-ring focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            className,
            error && 'border-red-500 focus:ring-red-500',
          )}
          placeholder={placeholder}
          ref={ref}
          disabled={disabled}
          {...props}
        >
        </textarea>
        {Icon && (
          <div
            onClick={IconClick}
            className={`absolute cursor-pointer ${IconClassName}`}
          >
            <Icon />
          </div>
        )}
        {error && (
          <div className="text-start text-xs text-red-500 mt-1">{typeof error === 'string' ? error : error.message}</div>
        )}
      </div>
    );
  },
);
FloatingTextArea.displayName = 'Input';

export { FloatingTextArea };
