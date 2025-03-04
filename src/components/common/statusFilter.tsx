'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/libs/utils';

const filterButtonVariants = cva(
  'rounded-xl border p-2 text-sm hover:cursor-pointer',
  {
    variants: {
      selected: {
        true: 'bg-[#5E9EA6] text-white',
        false: '',
      },
    },
    defaultVariants: {
      selected: false,
    },
  },
);

interface StatusFilterProps
  extends React.ComponentPropsWithoutRef<'div'>,
  VariantProps<typeof filterButtonVariants> {
  title: string;
  status: string;
  setStatus: (status: string) => void;
  options: { label: string; value: string }[];
}

const StatusFilter = React.forwardRef<HTMLDivElement, StatusFilterProps>(
  ({ title, status, setStatus, options, className, ...props }, ref) => (
    <div className={cn('filter-section', className)} ref={ref} {...props}>
      <div className="mb-3 text-sm">{title}</div>
      <div className="mb-3 flex flex-wrap gap-2">
        {options.map(({ label, value }) => (
          <div
            key={value}
            role="button"
            aria-pressed={status === value}
            className={cn(filterButtonVariants({ selected: status === value }))}
            onClick={() => setStatus(value)}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  ),
);

StatusFilter.displayName = 'StatusFilter';

export { StatusFilter };
