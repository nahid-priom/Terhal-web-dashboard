import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

import { addDays } from 'date-fns';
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
  const { month, durationInDays, dateOption } = request || {};
  const currentYear = new Date().getFullYear();

  // Default start and end dates
  const defaultStartDate = new Date(currentYear, month - 1, 1);
  const defaultEndDate = addDays(defaultStartDate, durationInDays - 1);

  const [range, setRange] = useState([
    {
      startDate: defaultStartDate,
      endDate: defaultEndDate,
      key: 'selection',
    },
  ]);

  // Function to format date in required ISO 8601 format
  const formatDate = (date: Date) => date.toISOString();

  // Set the form default values in ISO format if `dateOption === 'MONTH_DURATION'`
  useEffect(() => {
    if (dateOption === 'MONTH_DURATION' && month && durationInDays) {
      form.setValue('startDate', formatDate(defaultStartDate));
      form.setValue('endDate', formatDate(defaultEndDate));

      setRange([
        {
          startDate: defaultStartDate,
          endDate: defaultEndDate,
          key: 'selection',
        },
      ]);
    }
  }, [dateOption, month, durationInDays]);

  // Handle date selection
  const handleSelect = (ranges: any) => {
    const selectedStart = ranges.selection.startDate;
    const calculatedEnd = addDays(selectedStart, durationInDays - 1);

    setRange([
      {
        startDate: selectedStart,
        endDate: calculatedEnd,
        key: 'selection',
      },
    ]);

    // Store formatted dates in the form
    form.setValue('startDate', formatDate(selectedStart));
    form.setValue('endDate', formatDate(calculatedEnd));
  };

  return (
    <div>
      <label className="font-semibold">Select Date Range</label>
      <DateRange
        ranges={range}
        onChange={handleSelect}
        minDate={new Date(currentYear, month - 1, 1)}
        maxDate={new Date(currentYear, month - 1, 31)}
        moveRangeOnFirstSelection={false}
        rangeColors={['#497D83']}
      />
    </div>
  );
}
