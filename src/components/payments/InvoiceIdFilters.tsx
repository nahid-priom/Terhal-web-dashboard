"use client";

import React, { useState } from "react";
import { Input } from "@/components/common/input";
import { useTranslations } from "next-intl";

export default function InvoiceIdFilter({
    onChange,
    defaultValue = "",
}: {
    onChange: (invoiceId: string) => void;
    defaultValue?: string;
}) {
    const t = useTranslations("translations");
    const [value, setValue] = useState(defaultValue);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = e.target.value;
        setValue(newVal);
        onChange(newVal.trim());
    };

    return (
        <div className="flex items-center gap-2">
            <Input
                type="text"
                placeholder={"Invoice ID"}
                value={value}
                onChange={handleChange}
                className="w-40"
            />
        </div>
    );
}
