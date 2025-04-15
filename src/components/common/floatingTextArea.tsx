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
        <textarea
          className={cn(
            'peer font-medium w-full text-[#667085] rounded-[10px] border border-input border-[#D0D5DD] bg-transparent px-3 pt-6 pb-1 text-sm placeholder-transparent focus:outline-none focus:border-ring focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            className,
            error && 'border-red-500 focus:ring-red-500',
          )}
          placeholder={placeholder}
          ref={ref}
          disabled={disabled}
          {...props}
        >
        </textarea>
        <label
          className={cn(
            ' font-normal rtl:right-3 ltr:left-4 absolute text-xs top-3  text-muted-foreground transition-all duration-200 ease-in-out text-[#51525C]',
            'peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-muted-foreground ',
            'peer-focus:top-3 peer-focus:text-xs peer-focus:text-ring',
            'peer:not(:placeholder-shown):top-3 peer:not(:placeholder-shown):text-xs',
            error && 'text-red-500',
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
FloatingTextArea.displayName = 'Input';

export { FloatingTextArea };
