import React, { useEffect, useState } from "react";

interface AgencyStatusProps {
    defaultOnline?: boolean;
    onChange?: (isOnline: boolean) => void;
    className?: string;
}

export default function AgencyStatus({
    defaultOnline,
    onChange,
    className = "",
}: AgencyStatusProps) {
    const [isOnline, setIsOnline] = useState(defaultOnline);


    //  Sync internal state when prop changes
    useEffect(() => {
        if (typeof defaultOnline === "boolean") {
            setIsOnline(defaultOnline);
        }
    }, [defaultOnline]);

    const toggleStatus = () => {
        const newStatus = !isOnline;
        setIsOnline(newStatus);
        onChange?.(newStatus);
    };
    return (
        <div className={`my-2 flex items-center justify-between w-full max-w-[150px] gap-2 ${className}`}>
            <span
                className={`text-lg font-medium py-1 px-4 rounded-md ${isOnline ? "text-primary-400 bg-primary-200/60 " : "text-red-500 bg-red-300/30"
                    }`}
            >
                {isOnline ? "Online" : "Offline"}
            </span>

            {/* Switch */}
            <button
                onClick={toggleStatus}
                type="button"
                className={`relative inline-flex h-6 py-2 w-10 items-center rounded-full transition-colors ${isOnline ? "bg-primary-400" : "bg-gray-300"
                    }`}
            >
                <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isOnline ? "ltr:translate-x-5 rtl:-translate-x-5" : "ltr:translate-x-1 rtl:-translate-x-1"
                        }`}
                />
            </button>
        </div>
    );
}
