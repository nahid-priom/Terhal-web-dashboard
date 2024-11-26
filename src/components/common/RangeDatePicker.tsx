import React, { useState } from 'react';
import { DateRange, RangeKeyDict } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { format } from 'date-fns';

interface RangeDatePickerProps {
    name: string;
    range: { startDate: Date | undefined; endDate: Date | undefined };
    setValue: (name: string, range: { startDate: Date | undefined; endDate: Date | undefined }) => void;
}

export default function RangeDatePicker({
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
                className="p-3 border rounded-xl h-14 text-left w-full"
                onClick={() => setOpen(!open)}
            >
                {isRangeSelected
                    ? formatDateRange(selectedRange.startDate!, selectedRange.endDate!)
                    : 'Select Date'}
            </button>
            {open && (
                <div className="absolute right-0 z-50 bg-white shadow p-2 rounded mt-2">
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
