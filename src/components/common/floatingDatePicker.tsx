import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

import { CalendarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useState, useEffect } from "react";
import { Calendar } from "react-date-range";

import { cn } from "@/libs/utils";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";

import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { format } from "date-fns";
import { enUS } from "date-fns/locale";

const DEFAULT_DATE = undefined;

interface IDatePicker {
  date?: Date;
  setValue: (name: string, date?: Date) => void;
  name: string;
  locale?: string;
  error?: any;
  minDate?: Date;
  maxDate?: Date;
  onBeforeOpen?: () => boolean;
}

export default function FloatingDatePicker({
  date = DEFAULT_DATE,
  setValue,
  name,
  locale,
  error,
  minDate,
  maxDate,
  onBeforeOpen = undefined,
}: IDatePicker) {
  const [open, setOpen] = useState(false);
  const [displayDate, setDisplayDate] = useState<Date | undefined>(date);
  const t = useTranslations("translations");

  useEffect(() => {
    setDisplayDate(date);
  }, [date]);

  function onChange(selectedDate?: Date) {

    setValue(name, selectedDate);
    setOpen(false);
    setDisplayDate(selectedDate);
  }



  return (
    <Popover open={open} onOpenChange={(nextOpen) => {

      // user is trying to OPEN the calendar
      if (onBeforeOpen) {
        const allowed = onBeforeOpen();
        if (!allowed) return; // stop opening
      }
      setOpen(nextOpen);
    }}>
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
            format(displayDate, 'dd MMMM, yyyy', { locale: enUS })
          ) : (
            <span>{t("common.buttons.select_date")}</span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-fit bg-white border border-gray-300 shadow-lg rounded-md z-50 p-2">
        <Calendar
          date={displayDate}
          shownDate={minDate}
          onChange={onChange}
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
