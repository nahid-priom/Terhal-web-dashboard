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
        } else {
            console.error("Selection is undefined.");
        }
    }

    return (
        <div className="relative w-full">
            <button
                className="p-3 border rounded-xl h-14 text-left w-full"
                onClick={() => setOpen(!open)}
            >
                {selectedRange.startDate && selectedRange.endDate
                    ? `${format(selectedRange.startDate, 'PPP')} - ${format(
                        selectedRange.endDate,
                        'PPP'
                    )}`
                    : 'Select Date Range'}
            </button>
            {open && (
                <div className="absolute z-50 bg-white shadow p-2 rounded mt-2">
                    <DateRange
                        ranges={[{ ...selectedRange, key: 'selection' }]}
                        onChange={handleChange}
                        rangeColors={['#4F46E5']}
                    />
                </div>
            )}
        </div>
    );
}
