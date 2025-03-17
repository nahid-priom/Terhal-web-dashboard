"use client";

import { useState, useEffect, useCallback } from "react";
import { DateRange } from "react-date-range";
import { addDays, startOfMonth, endOfMonth, isSameDay } from "date-fns";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

interface CustomDatePickerProps {
  selectedMonth: number; // 1-12 (January-December)
  duration: number; // Number of days
  onChange: (range: { startDate: Date; endDate: Date }) => void;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  selectedMonth,
  duration,
  onChange,
}) => {
  const today = new Date();
  const year = today.getFullYear();
  const startDate = startOfMonth(new Date(year, selectedMonth - 1));

  // Calculate minDate based on selected month
  const minDate =
    selectedMonth === today.getMonth() + 1
      ? today // If current month, disable days before today
      : selectedMonth < today.getMonth() + 1
        ? undefined // For past months (shouldn't happen in normal usage)
        : startOfMonth(new Date(year, selectedMonth - 1)); // For future months, disable previous months

  // If selected month is current month, ensure startDate is not before today
  const initialStartDate =
    selectedMonth === today.getMonth() + 1 ? today : startDate;

  let tempEndDate = addDays(initialStartDate, duration - 1);
  let monthEnd = endOfMonth(startDate);

  if (tempEndDate > monthEnd) {
    const extraDays =
      duration - 1 - (monthEnd.getDate() - initialStartDate.getDate());
    tempEndDate = addDays(monthEnd, extraDays);
  }

  const [range, setRange] = useState([
    {
      startDate: initialStartDate,
      endDate: tempEndDate,
      key: "selection",
    },
  ]);

  const [key, setKey] = useState(0); // Unique key to force re-render
  useEffect(() => {
    const newStartDate = range[0]?.startDate;
    if (!newStartDate) return;

    let newEndDate = addDays(newStartDate, duration - 1);
    let monthEnd = endOfMonth(newStartDate);

    if (newEndDate > monthEnd) {
      const extraDays =
        duration - 1 - (monthEnd.getDate() - newStartDate.getDate());
      newEndDate = addDays(monthEnd, extraDays);
    }

    if (range[0]?.endDate && !isSameDay(range[0].endDate, newEndDate)) {
      setRange([
        { startDate: newStartDate, endDate: newEndDate, key: "selection" },
      ]);
      setKey((prevKey) => prevKey + 1); // Force re-render
      onChange({ startDate: newStartDate, endDate: newEndDate });
    }
  }, [selectedMonth, duration]);

  const handleDateChange = useCallback(
    (item: any) => {
      const newStartDate = item.selection.startDate!;
      let newEndDate = addDays(newStartDate, duration - 1);
      let monthEnd = endOfMonth(newStartDate);

      if (newEndDate > monthEnd) {
        const extraDays =
          duration - 1 - (monthEnd.getDate() - newStartDate.getDate());
        newEndDate = addDays(monthEnd, extraDays);
      }

      setRange([]); // Temporary reset to force re-render
      setTimeout(() => {
        setRange([
          { startDate: newStartDate, endDate: newEndDate, key: "selection" },
        ]);
        setKey((prevKey) => prevKey + 1); // Force re-render
        onChange({ startDate: newStartDate, endDate: newEndDate });
      }, 0);
    },
    [duration, onChange]
  );

  return (
    <div className="w-full">
      <DateRange
        key={key} // Unique key forces component to update properly
        ranges={range}
        onChange={handleDateChange}
        moveRangeOnFirstSelection={false}
        minDate={minDate}
        showMonthAndYearPickers={false} // Disable month/year pickers to prevent going to previous months
      />
    </div>
  );
};

export default CustomDatePicker;
