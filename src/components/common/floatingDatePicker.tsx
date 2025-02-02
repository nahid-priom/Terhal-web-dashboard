import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

import { CalendarIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { Calendar } from 'react-date-range';

import { cn } from '@/libs/utils';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

// Define default date outside of the component to avoid recreating it on each render
const DEFAULT_DATE = new Date();

interface IDatePicker {
  date?: Date;
  setValue: (name: string, date: Date) => void;
  name: string;
  locale?: string;
  error?: any;
  minDate?: Date;
}

export default function FloatingDatePicker({
  date = DEFAULT_DATE,
  setValue,
  name,
  locale,
  error,
  minDate,
}: IDatePicker) {
  const [open, setOpen] = useState(false);
  const [displayDate, setDisplayDate] = useState<Date>(date);
  const t = useTranslations('translations');

  function onChange(selectedDate: Date) {
    setValue(name, selectedDate);
    setOpen(false);
    setDisplayDate(selectedDate);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild className={`w-full ${error ? ' border border-red-500 focus:ring-red-500' : ''}`}>
        <Button
          variant="outline"
          size="xl"
          className={cn(
            'w-full justify-start text-left font-normal',
            !displayDate && 'text-muted-foreground',
          )}
          aria-label="Open date picker"
        >
          <CalendarIcon />
          {displayDate
            ? dateWithMonthFormatterLocale(
              (displayDate
                ?? new Date().toString()) as unknown as Date,
              locale,
            )
            : <span>{t('common.buttons.select_date')}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-fit bg-white border border-gray-300 shadow-lg rounded-md',
          'z-50 p-2',
        )}
      >
        <Calendar date={displayDate} onChange={onChange} minDate={minDate} />
      </PopoverContent>
      {error && <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>}

    </Popover>
  );
}
