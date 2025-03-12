import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

import { addDays, endOfMonth, isBefore, startOfMonth } from 'date-fns';
import { useEffect, useState } from 'react';
import { DateRange } from 'react-date-range';
import type { UseFormReturn } from 'react-hook-form';

interface RequestData {
  month: number;
  durationInDays: number;
  dateOption: string;
}

interface DateRangePickerProps {
  request: RequestData;
  form: UseFormReturn<any>;
}

export default function DateRangePicker({ request, form }: DateRangePickerProps) {
  const { month, durationInDays } = request || {};
  const currentYear = new Date().getFullYear();
  const today = new Date();

  // Define month start and end within the selected month
  const monthStart = startOfMonth(new Date(currentYear, month - 1));
  const monthEnd = endOfMonth(new Date(currentYear, month - 1));

  // Ensure users can't pick dates before today
  const minSelectableDate = isBefore(monthStart, today) ? today : monthStart;

  // Initially, no dates are selected (use undefined instead of null)
  const [range, setRange] = useState([
    {
      startDate: undefined as Date | undefined,
      endDate: undefined as Date | undefined,
      key: 'selection',
    },
  ]);

  useEffect(() => {
    form.setValue('startDate', undefined);
    form.setValue('endDate', undefined);
  }, [month, durationInDays]);

  const handleSelect = (ranges: any) => {
    const selectedStart = ranges.selection.startDate;

    if (!selectedStart) { return; }

    const calculatedEnd = addDays(selectedStart, durationInDays - 1);

    // Ensure the selected end date does not exceed the month's limit
    if (isBefore(calculatedEnd, monthEnd)) {
      setRange([
        {
          startDate: selectedStart,
          endDate: calculatedEnd,
          key: 'selection',
        },
      ]);

      form.setValue('startDate', selectedStart.toISOString());
      form.setValue('endDate', calculatedEnd.toISOString());
    }
    else {
      alert(`You can only select a range of ${durationInDays} days within the month.`);
    }
  };

  return (
    <div>
      <label className="font-semibold">Select Date Range</label>
      <DateRange
        ranges={range}
        onChange={handleSelect}
        minDate={minSelectableDate}
        maxDate={monthEnd}
        moveRangeOnFirstSelection={false}
        rangeColors={['#497D83']}
      />
    </div>
  );
}
