import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import React, { useState } from 'react';
import { Calendar } from 'react-date-range';

import { cn } from '@/libs/utils';

import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

// Define default date outside of the component to avoid recreating it on each render
const DEFAULT_DATE = new Date();

interface IDatePicker {
  date?: Date;
  setValue: (name: string, date: Date) => void;
  name: string;
}

export default function DatePicker({
  date = DEFAULT_DATE,
  setValue,
  name,
}: IDatePicker) {
  const [open, setOpen] = useState(false);
  const [displayDate, setDisplayDate] = useState<Date>(date);

  function onChange(selectedDate: Date) {
    setValue(name, selectedDate);
    setOpen(false);
    setDisplayDate(selectedDate);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild className="w-full ">
        <Button
          variant="outline"
          className={cn(
            'w-full  justify-start text-left font-normal',
            !displayDate && 'text-muted-foreground',
          )}
        >
          <CalendarIcon />
          {displayDate ? format(displayDate, 'PPP') : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-fit bg-white">
        <Calendar date={displayDate} onChange={onChange} />
      </PopoverContent>
    </Popover>
  );
}
