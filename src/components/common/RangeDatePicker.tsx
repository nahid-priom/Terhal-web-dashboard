import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

import { format } from 'date-fns';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import type { RangeKeyDict } from 'react-date-range';
import { DateRange } from 'react-date-range';

interface RangeDatePickerProps {
  locale: string;
  name: string;
  range: { startDate: Date | undefined; endDate: Date | undefined };
  setValue: (name: string, range: { startDate: Date | undefined; endDate: Date | undefined }) => void;
}

export default function RangeDatePicker({
  locale,
  name,
  range,
  setValue,
}: RangeDatePickerProps) {
  const [open, setOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState(range);

  function handleChange(ranges: RangeKeyDict) {
    const selection = ranges.selection;

    if (selection) {
      const { startDate, endDate } = selection;

      setSelectedRange({
        startDate: startDate ?? undefined,
        endDate: endDate ?? undefined,
      });

      setValue(name, {
        startDate: startDate ?? undefined,
        endDate: endDate ?? undefined,
      });
    }
  }

  const isRangeSelected = selectedRange.startDate && selectedRange.endDate;
  const a = useTranslations('Actions');

  function formatDateRange(startDate: Date, endDate: Date): string {
    if (format(startDate, 'MMMM') === format(endDate, 'MMMM')) {
      // Same month, show only one month name
      return `${format(startDate, 'MMMM do')} - ${format(endDate, 'do, yyyy')}`;
    }
    // Different months, show full range
    return `${format(startDate, 'MMMM do, yyyy')} - ${format(endDate, 'MMMM do, yyyy')}`;
  }

  return (
    <div className="relative w-fit">
      <button
        className="h-14 w-full rounded-xl border p-3 text-left"
        onClick={() => setOpen(!open)}
      >
        {isRangeSelected
          ? formatDateRange(selectedRange.startDate!, selectedRange.endDate!)
          : `${a('select_date')}`}
      </button>
      {open && (
        <div dir="ltr" className={'absolute  z-50 bg-white shadow p-2 rounded mt-2  ' + `${locale === 'ar' ? 'left-0' : 'right-0'}`}>
          <DateRange
            ranges={[
              {
                startDate: selectedRange.startDate || undefined,
                endDate: selectedRange.endDate || undefined,
                key: 'selection',
              },
            ]}
            onChange={handleChange}
            rangeColors={['#4F46E5']}
          />
        </div>
      )}
    </div>
  );
}
