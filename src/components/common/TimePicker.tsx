import { ClockIcon } from "lucide-react";
import React, { useEffect, useState } from "react";

import { cn } from "@/libs/utils";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

interface TimePickerProps {
    value?: string;
    onChange: (time: string) => void;
    error?: any;
    disabled?: boolean;
    placeholder?: string;
}

const HOURS_12 = Array.from({ length: 12 }, (_, i) =>
    String(i === 0 ? 12 : i).padStart(2, "0")
);
const MINUTES = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

const to24h = (hour12: string, minute: string, period: "AM" | "PM"): string => {
    let h = parseInt(hour12, 10);
    if (period === "AM") {
        h = h === 12 ? 0 : h;
    } else {
        h = h === 12 ? 12 : h + 12;
    }
    return `${String(h).padStart(2, "0")}:${minute}`;
};

const to12h = (time24: string): { hour: string; minute: string; period: "AM" | "PM" } => {
    const [hStr, mStr] = time24.split(":");
    let h = parseInt(hStr || "0", 10);
    const m = mStr || "00";

    const period: "AM" | "PM" = h < 12 ? "AM" : "PM";
    if (h === 0) h = 12;
    else if (h > 12) h = h - 12;

    return {
        hour: String(h).padStart(2, "0"),
        minute: m,
        period
    };
};

export default function TimePicker({
    value,
    onChange,
    error,
    disabled,
    placeholder,
}: TimePickerProps) {
    const [open, setOpen] = useState(false);
    const [selectedHour, setSelectedHour] = useState<string>("");
    const [selectedMinute, setSelectedMinute] = useState<string>("");
    const [selectedPeriod, setSelectedPeriod] = useState<"AM" | "PM">("AM");

    useEffect(() => {
        if (value) {
            const { hour, minute, period } = to12h(value);
            setSelectedHour(hour);
            setSelectedMinute(minute);
            setSelectedPeriod(period);
        }
    }, [value]);

    const handleSelect = (
        hour: string,
        minute: string,
        period: "AM" | "PM"
    ) => {
        setSelectedHour(hour);
        setSelectedMinute(minute);
        setSelectedPeriod(period);

        if (hour && minute && period) {
            onChange(to24h(hour, minute, period));
        }
    };

    const displayValue = selectedHour && selectedMinute
        ? `${selectedHour}:${selectedMinute} ${selectedPeriod}`
        : null;

    return (
        <Popover
            open={open}
            onOpenChange={(next) => {
                if (!disabled) setOpen(next);
            }}
        >
            <PopoverTrigger
                asChild
                className={`w-full ${error ? "border border-red-500 focus:ring-red-500" : ""}`}
            >
                <Button
                    variant="outline"
                    size="xl"
                    disabled={disabled}
                    className={cn(
                        "w-full justify-start text-left font-normal text-md gap-2",
                        !displayValue && "text-muted-foreground"
                    )}
                    aria-label="Open time picker"
                >
                    <ClockIcon className="h-4 w-4" />
                    {displayValue ? (
                        <span>{displayValue}</span>
                    ) : (
                        <span>{placeholder ?? "HH:MM AM/PM"}</span>
                    )}
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-fit overflow-hidden bg-white border border-gray-300 shadow-lg rounded-md z-50 p-3">
                <div className="flex items-start justify-center">
                    {/* Hours Column */}
                    <div className="flex flex-col items-center">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">HH</p>
                        <div className="h-48 overflow-y-auto overflow-x-hidden scrollbar-hide pr-1">
                            {HOURS_12.map((h) => (
                                <button
                                    key={h}
                                    type="button"
                                    onClick={() => handleSelect(h, selectedMinute || "00", selectedPeriod)}
                                    className={cn(
                                        "w-10 h-10 flex items-center justify-center rounded-md text-sm mb-1 transition-colors",
                                        selectedHour === h
                                            ? "bg-gray-100 text-black font-bold"
                                            : "hover:bg-gray-100 text-gray-700"
                                    )}
                                >
                                    {h}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Separator */}
                    <div className="px-2 pt-10">
                        <span className="text-gray-300 font-bold text-lg">:</span>
                    </div>

                    {/* Minutes Column */}
                    <div className="flex flex-col items-center">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">MM</p>
                        <div className="h-48 overflow-y-auto overflow-x-hidden scrollbar-hide pr-1">
                            {MINUTES.map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => handleSelect(selectedHour || "12", m, selectedPeriod)}
                                    className={cn(
                                        "w-10 h-10 flex items-center justify-center rounded-md text-sm mb-1 transition-colors",
                                        selectedMinute === m
                                            ? "bg-gray-100 text-black font-bold"
                                            : "hover:bg-gray-100 text-gray-700"
                                    )}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* AM / PM Column */}
                    <div className="flex flex-col items-center ml-4 border-l pl-4 border-gray-100">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">Period</p>
                        <div className="flex flex-col gap-2">
                            {(["AM", "PM"] as const).map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => handleSelect(selectedHour || "12", selectedMinute || "00", p)}
                                    className={cn(
                                        "w-12 py-2 rounded-md text-xs font-bold transition-colors border",
                                        selectedPeriod === p
                                            ? "bg-gray-100 text-black border-gray-900"
                                            : "hover:bg-gray-50 text-gray-600 border-gray-200"
                                    )}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </PopoverContent>

            {error && (
                <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>
            )}
        </Popover>
    );
}