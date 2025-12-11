import React from "react";
import type { UseFormReturn } from "react-hook-form";

import FloatingDatePicker from "@/components/common/floatingDatePicker";
import getNestedError from "@/utils/getNestedError";
import { toUTCDate } from "@/utils/date";

interface DatePickerFieldProps {
  label: string;
  name: string;
  form: UseFormReturn<any>;
  locale?: any;
  minDate?: Date;
  maxDate?: Date;
  onChange?: () => void;
  onBeforeOpen?: () => boolean; // ← لو رجع false مش هنفتح picker
}

const DatePickerField: React.FC<DatePickerFieldProps> = ({
  label,
  name,
  form,
  locale,
  minDate,
  maxDate,
  onChange,
  onBeforeOpen
}) => {
  const error = getNestedError(form.formState.errors, name);

  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>

      <FloatingDatePicker
        locale={locale}
        date={form.getValues(name) as Date}
        name={name}
        error={error}
        onBeforeOpen={onBeforeOpen}
        setValue={(fieldName: string, date?: Date) => {
          form.setValue(fieldName, date ? toUTCDate(date) : undefined);

          form.trigger(fieldName).then(() => {
            if (fieldName === "startDate" && form.getValues("endDate")) {
              form.trigger("endDate");
            }
          });

          if (onChange) {
            onChange();
          }
        }}
        minDate={minDate ? toUTCDate(minDate) : undefined}
        maxDate={maxDate ? toUTCDate(maxDate) : undefined}
      />
      {/* {error && <span className="text-sm text-red-500">{error.message}</span>} */}
    </div>
  );
};

export default DatePickerField;
