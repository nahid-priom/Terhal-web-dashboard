import React from "react";

interface OfferRefundBadgeProps {
    refundable: boolean;
    className?: string;
}

export default function OfferRefundBadge({ refundable, className = "" }: OfferRefundBadgeProps) {
    const bgColor = refundable ? "bg-green-500/20 text-green-700" : "bg-red-500/20 text-red-700";
    const label = refundable ? "Refundable" : "Non-refundable";

    return (
        <span
            className={`inline-block w-full md:w-fit h-12 text-center px-3 py-1 text-sm font-medium rounded-full ${bgColor} ${className}`}
        >
            {label}
        </span>
    );
}

