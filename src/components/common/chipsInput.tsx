'use client';

import * as React from 'react';

import { cn } from '@/libs/utils';

interface ChipsInputProps {
  value?: string[];
  onChange?: (chips: string[]) => void;
  placeholder?: string;
}

const ChipsInput = React.forwardRef<HTMLDivElement, ChipsInputProps>(
  ({ value = [], onChange, placeholder = 'Add a chip' }, ref) => {
    const [inputValue, setInputValue] = React.useState('');

    const handleAddChip = () => {
      const trimmedValue = inputValue.trim();
      if (trimmedValue && !value.includes(trimmedValue)) {
        onChange?.([...value, trimmedValue]);
        setInputValue('');
      }
    };

    const handleRemoveChip = (chip: string) => {
      onChange?.(value.filter(item => item !== chip));
    };

    return (
      <div
        ref={ref}
        className="flex flex-wrap gap-2 rounded-lg border bg-background p-2"
      >
        {value.map(chip => (
          <div
            key={chip}
            className={cn(
              'flex items-center gap-2 px-3 py-1 rounded-full border bg-muted text-muted-foreground',
              'hover:bg-accent hover:text-accent-foreground',
            )}
          >
            <span>{chip}</span>
            <button
              type="button"
              onClick={() => handleRemoveChip(chip)}
              className="text-red-500 hover:text-red-600"
            >
              ✕
            </button>
          </div>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAddChip()}
          placeholder={placeholder}
          className="flex-1 border-none bg-transparent text-sm outline-none focus:ring-0"
        />
      </div>
    );
  },
);

ChipsInput.displayName = 'ChipsInput';

export { ChipsInput };
