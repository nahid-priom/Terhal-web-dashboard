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
  selectedYear,
}) => {
  const today = startOfDay(new Date());
  const currentYear = today.getFullYear();

  // Infer year safely
  let inferredYear: number;
  if (typeof selectedYear === "number") {
    inferredYear = selectedYear;
  } else {
    const tentative = new Date(currentYear, selectedMonth - 1, 1);
    inferredYear = tentative < today ? currentYear + 1 : currentYear;
  }

  const startDate = startOfMonth(new Date(inferredYear, selectedMonth - 1));
  const nextMonthStart = startOfMonth(
    addMonths(new Date(inferredYear, selectedMonth - 1), 1)
  );

  // Min date
  const minDate =
    selectedMonth === today.getMonth() + 1 && inferredYear === currentYear
      ? today
      : startDate;

  // Initial start date
  const initialStartDate =
    selectedMonth === today.getMonth() + 1 && inferredYear === currentYear
      ? today
      : startDate;

  const initialEndDate = addDays(initialStartDate, duration - 1);

  const [range, setRange] = useState([
    {
      startDate: initialStartDate,
      endDate: initialEndDate,
      key: "selection",
    },
  ]);

  const [key, setKey] = useState(0);

  // Recalculate when month/year/duration changes
  useEffect(() => {
    const newStartDate = initialStartDate;
    const newEndDate = addDays(newStartDate, duration - 1);

    setRange([
      { startDate: newStartDate, endDate: newEndDate, key: "selection" },
    ]);
    setKey((k) => k + 1);
    onChange({
      startDate: toUTCDate(newStartDate),
      endDate: toUTCDate(newEndDate),
    });
  }, [selectedMonth, selectedYear, duration]);

  const handleDateChange = useCallback(
    (item: any) => {
      const newStartDate = item.selection.startDate!;
      if (isBefore(newStartDate, minDate)) return;

      const selectedDate = new Date(
        newStartDate.getFullYear(),
        newStartDate.getMonth(),
        newStartDate.getDate()
      );

      const newEndDate = addDays(selectedDate, duration - 1);

      setRange([
        {
          startDate: selectedDate,
          endDate: newEndDate,
          key: "selection",
        },
      ]);
      setKey((k) => k + 1);
      onChange({
        startDate: toUTCDate(selectedDate),
        endDate: toUTCDate(newEndDate),
      });
    },
    [duration, onChange, minDate]
  );

  return (
    <div className="w-full">
      <DateRange
        key={key}
        ranges={range}
        onChange={handleDateChange}
        moveRangeOnFirstSelection={false}
        minDate={minDate}
        maxDate={nextMonthStart}
        showMonthAndYearPickers={false}
        disabledDay={(date) => {
          const dateMonth = getMonth(date) + 1;
          const dateYear = date.getFullYear();
          const startOfDate = startOfDay(date);

          // Current month & year → block past days
          if (
            selectedMonth === today.getMonth() + 1 &&
            inferredYear === currentYear
          ) {
            return isBefore(startOfDate, today);
          }

          // Block other months/years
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
