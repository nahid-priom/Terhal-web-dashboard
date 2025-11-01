"use client";

import * as React from "react";
import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@radix-ui/react-dropdown-menu";
import { ICountry } from "@/apis/countries";
import { cn } from "@/libs/utils";
import { EarthIcon } from "lucide-react";

interface Props {
    locale: string;
    t: any;
    countries: ICountry[];
    selectedCountry: ICountry | null;
    onSelectCountry: (country: ICountry) => void;
}

export function CountriesDropdownList({
    locale,
    t,
    countries,
    selectedCountry,
    onSelectCountry,
}: Props) {
    return (
        <DropdownMenuContent className="w-64 max-h-80 overflow-y-auto rounded-xl border bg-white shadow-md z-[100]">
            <DropdownMenuLabel
                className="font-semibold text-[#5D5D5D] text-lg my-2"
                dir={locale === "en" ? "ltr" : "rtl"}
            >
                {t("common.buttons.countries")}
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            {countries.map((country) => (
                <DropdownMenuItem
                    key={country.id}
                    onClick={() => onSelectCountry(country)}
                    className={cn(
                        "cursor-pointer flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors duration-100",
                        selectedCountry?.id === country.id
                            ? "bg-[#E6F3F5] text-[#5F9AA5]"
                            : "hover:bg-gray-100"
                    )}
                >
                    <div className="flex justify-between items-center gap-2 flex-wrap w-full">
                        <div className="flex justify-start items-center gap-2">
                            <EarthIcon />
                            <span className="text-[#5D5D5D] text-[13px]">
                                {country.label}
                            </span>
                        </div>
                        <span className="text-[#5D5D5D] text-sm">{country.labelAr}</span>
                    </div>
                </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
    );
}
