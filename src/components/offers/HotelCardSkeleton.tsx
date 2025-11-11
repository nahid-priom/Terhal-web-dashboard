// components/HotelCardSkeleton.tsx
import React from "react";

const HotelCardSkeleton: React.FC = () => {
    return (
        <div className="animate-pulse rounded-2xl border border-gray-200 bg-white p-3 flex flex-col sm:flex-row gap-3 mb-3">
            {/* Image placeholder */}
            <div className="h-32 w-full sm:w-1/3 bg-gray-200 rounded-xl" />

            {/* Text content */}
            <div className="flex-1 space-y-3">
                <div className="h-5 bg-gray-200 rounded w-1/2" />
                <div className="h-4 bg-gray-200 rounded w-1/3" />
                <div className="flex gap-2">
                    <div className="h-4 bg-gray-200 rounded w-8" />
                    <div className="h-4 bg-gray-200 rounded w-8" />
                    <div className="h-4 bg-gray-200 rounded w-8" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-1/4" />
            </div>
        </div>
    );
};

export default HotelCardSkeleton;
