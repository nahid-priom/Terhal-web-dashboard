import React from "react";

interface OfferRefundBadgeProps {
    refundable: boolean;
    className?: string;
}

export default function OfferRefundBadge({ refundable, className = "" }: OfferRefundBadgeProps) {

    const label = refundable ? "Refundable" : "Non-refundable";

    return (
        <span
            className={`h-10 inline-flex justify-center items-center text-center px-3 py-1 text-sm font-medium rounded-full  bg-primary-200/50 ${className} text-primary-400`}
        >
            {label}
        </span>
    );
}

