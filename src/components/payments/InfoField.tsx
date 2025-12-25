"use client";

import { toLatinDigits } from "@/utils/Helpers";
import { Files, Check } from "lucide-react";
import { useState } from "react";

type InfoFieldProps = {
    label: string;
    value?: string | number | null;
    className?: string;
    [key: string]: any;
};

export default function InfoField({
    label,
    value,
    className = "",
    ...props
}: InfoFieldProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (value == null) return;

        await navigator.clipboard.writeText(String(value));
        setCopied(true);

        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className={`flex rounded-[10px] w-full items-center justify-between px-2 border border-[#D0D5DD] ${className}`}>
            <div className="w-full  p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                    {label}
                </p>
                <p className={`text-base font-medium capitalize text-[#667085] ${(props.type == 'phone' || props.type == 'email') ? "rtl:font-english-medium" : ""}`} {...props}>
                    {(props.type == 'phone' || props.type == 'email') ? toLatinDigits(`${value}`) : `${value || '-'}`}
                </p>
            </div>

            <button
                type="button"
                onClick={handleCopy}
                disabled={value == null}
                className="ml-2 text-[#667085] hover:text-[#1A1A1E] disabled:opacity-40"
                title="Copy"
            >
                {copied ? <Check size={18} /> : <Files size={18} />}
            </button>
        </div>
    );
}
