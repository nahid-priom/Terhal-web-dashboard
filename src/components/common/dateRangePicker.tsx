"use client";

import { useState, useEffect, useCallback } from "react";
import { DateRange } from "react-date-range";
import {
  addDays,
  startOfMonth,
  isSameDay,
  addMonths,
  isBefore,
  getMonth,
  startOfDay,
} from "date-fns";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { toUTCDate } from "@/utils/date";

interface CustomDatePickerProps {
  selectedMonth: number;
  selectedYear?: number;
  duration: number;
  onChange: (range: { startDate: Date; endDate: Date }) => void;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  selectedMonth,
  duration,
  onChange,
  selectedYear
}) => {
  const today = startOfDay(new Date());
  const currentYear = today.getFullYear();

  let inferredYear = selectedYear ?? currentYear;

  if (!selectedYear) {
    const tentative = new Date(currentYear, selectedMonth - 1, 1);
    if (tentative < today) inferredYear = currentYear + 1;
  }

  const tentativeStartDate = startOfMonth(
    new Date(currentYear, selectedMonth - 1)
  );

  if (tentativeStartDate < today) {
    inferredYear = currentYear + 1;
  }

  const startDate = startOfMonth(new Date(inferredYear, selectedMonth - 1));
  const nextMonthStart = startOfMonth(
    addMonths(new Date(inferredYear, selectedMonth - 1), 1)
  );

  // Calculate minDate based on selected month
  const minDate =
    selectedMonth === today.getMonth() + 1 && inferredYear === currentYear
      ? today
      : startDate;

  // If selected month is current month, ensure startDate is not before today
  const initialStartDate =
    selectedMonth === today.getMonth() + 1 && inferredYear === currentYear
      ? today
      : startDate;


  let tempEndDate = addDays(initialStartDate, duration - 1);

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

    if (range[0]?.endDate && !isSameDay(range[0].endDate, newEndDate)) {
      setRange([
        { startDate: newStartDate, endDate: newEndDate, key: "selection" },
      ]);
      setKey((prevKey) => prevKey + 1); // Force re-render
      onChange({ startDate: toUTCDate(newStartDate), endDate: toUTCDate(newEndDate) });
    }
  }, [selectedMonth, duration]);

  const handleDateChange = useCallback(
    (item: any) => {
      const newStartDate = item.selection.startDate!;
      let newEndDate = addDays(newStartDate, duration - 1);

      // Ensure we're not setting dates before the minimum allowed date
      if (isBefore(newStartDate, minDate)) {
        return;
      }

      // Create dates in local timezone to prevent conversion issues
      const selectedDate = new Date(
        newStartDate.getFullYear(),
        newStartDate.getMonth(),
        newStartDate.getDate()
      );

      const endDate = new Date(
        newEndDate.getFullYear(),
        newEndDate.getMonth(),
        newEndDate.getDate()
      );

      setRange([
        { startDate: selectedDate, endDate: endDate, key: "selection" },
      ]);
      setKey((prevKey) => prevKey + 1); // Force re-render
      onChange({ startDate: toUTCDate(selectedDate), endDate: toUTCDate(endDate) });
    },
    [duration, onChange, minDate]
  );

  return (
    <div className="w-full">
      <DateRange
        key={key} // Unique key forces component to update properly
        ranges={range}
        onChange={handleDateChange}
        moveRangeOnFirstSelection={false}
        minDate={minDate}
        maxDate={nextMonthStart} // Show next month in the view
        showMonthAndYearPickers={false} // Disable month/year pickers to prevent going to previous months
        disabledDay={(date) => {
          const dateMonth = getMonth(date) + 1;
          const dateYear = date.getFullYear();
          const startOfDate = startOfDay(date);

          // Current month & current year
          if (
            selectedMonth === today.getMonth() + 1 &&
            inferredYear === currentYear
          ) {
            return isBefore(startOfDate, today);
          }

          // Disable other months or wrong year
          if (dateMonth !== selectedMonth || dateYear !== inferredYear) {
            return true;
          }

          return false;
        }}

      />
    </div>
  );
};

export default CustomDatePicker;
