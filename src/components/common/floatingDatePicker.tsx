import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

import { CalendarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useState, useEffect } from "react";
import { Calendar } from "react-date-range";

import { cn } from "@/libs/utils";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { toUTCDate } from "@/utils/date";

import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const DEFAULT_DATE = undefined; // Set default to undefined

interface IDatePicker {
  date?: Date;
  setValue: (name: string, date?: Date) => void;
  name: string;
  locale?: string;
  error?: any;
  minDate?: Date;
  maxDate?: Date;
}

export default function FloatingDatePicker({
  date = DEFAULT_DATE,
  setValue,
  name,
  locale,
  error,
  minDate,
  maxDate,
}: IDatePicker) {
  const [open, setOpen] = useState(false);
  const [displayDate, setDisplayDate] = useState<Date | undefined>(date);
  const t = useTranslations("translations");

  useEffect(() => {
    setDisplayDate(date);
  }, [date]);

  function onChange(selectedDate?: Date) {
    const utc = selectedDate ? toUTCDate(selectedDate) : undefined;
    setValue(name, utc);
    setOpen(false);
    setDisplayDate(utc);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        asChild
        className={`w-full ${error ? " border border-red-500 focus:ring-red-500" : ""}`}
      >
        <Button
          variant="outline"
          size="xl"
          className={cn(
            "w-full justify-start text-left font-normal! text-md!",
            !displayDate && "text-muted-foreground"
          )}
          aria-label="Open date picker"
        >
          <CalendarIcon />
          {displayDate ? (
            dateWithMonthFormatterLocale(displayDate, locale)
          ) : (
            <span>{t("common.buttons.select_date")}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          "w-fit bg-white border border-gray-300 shadow-lg rounded-md",
          "z-50 p-2"
        )}
      >
        <Calendar
          date={displayDate}
          onChange={onChange}
          shownDate={minDate}
          minDate={minDate}
          maxDate={maxDate}
        />
      </PopoverContent>
      {error && (
        <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>
      )}
    </Popover>
  );
}
