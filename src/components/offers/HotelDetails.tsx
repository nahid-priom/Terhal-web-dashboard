import React from "react";
import { useTranslations } from "next-intl";

interface HotelDetailsProps {
    hotel: any; // Replace with proper type when available
    locale: string;
}

// Component to render star rating icons
const StarRatingIcons = ({ rating }: { rating: string | number | undefined }) => {
    if (!rating) return null;

    let starCount = 0;

    if (typeof rating === 'number') {
        starCount = rating;
    } else if (typeof rating === 'string') {
        // Handle string number values like "3.5"
        const parsedRating = parseFloat(rating);
        if (!isNaN(parsedRating)) {
            starCount = parsedRating;
        } else {
            // Handle word values like ONE, TWO, THREE, etc.
            const ratingMap: Record<string, number> = {
                'ONE': 1,
                'TWO': 2,
                'THREE': 3,
                'FOUR': 4,
                'FIVE': 5
            };
            starCount = ratingMap[rating.toUpperCase()] || 0;
        }
    }

    return (
        <div className="flex items-center gap-0.5">
            {Array.from({ length: Math.floor(starCount) }).map((_, index) => (
                <svg key={index} width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.825 4.34199L13.9999 6.69199C14.1583 7.01699 14.5833 7.32532 14.9416 7.39198L17.0666 7.74198C18.425 7.96698 18.7416 8.95032 17.7666 9.93365L16.1083 11.592C15.8333 11.867 15.675 12.4087 15.7666 12.8003L16.2416 14.8503C16.6166 16.467 15.75 17.1003 14.325 16.2503L12.3333 15.067C11.9749 14.8503 11.375 14.8503 11.0166 15.067L9.02495 16.2503C7.59995 17.092 6.73329 16.467 7.10829 14.8503L7.5833 12.8003C7.67496 12.417 7.51663 11.8753 7.24163 11.592L5.5833 9.93365C4.6083 8.95865 4.92497 7.97531 6.2833 7.74198L8.40829 7.39198C8.76662 7.33365 9.19163 7.01699 9.34996 6.69199L10.525 4.34199C11.15 3.06699 12.1833 3.06699 12.825 4.34199Z" fill="#FFBA00" stroke="#FFBA00" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            ))}
        </div>
    );
};

export default function HotelDetails({ hotel }: HotelDetailsProps) {
    const t = useTranslations("translations");

    if (!hotel || !hotel.data) {
        return <div className="text-center py-4">No data available</div>;
    }

    const hotelData = hotel.data;

    return (
        <div className="w-full">
            <div className="mb-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                {t("components.table.fields.hotel")}
            </div>

            <div className="w-full lg:w-1/2">
                <div className="py-6">
                    <div className="mb-3 rounded-2xl border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                        <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                            <div className="flex items-center gap-2">
                                <div className="size-[33px] rounded-full bg-[#F6F6F6] flex items-center justify-center">
                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M7.5 10.625H5V13.125H7.5V10.625Z" fill="#5F9AA5" />
                                        <path d="M12.5 10.625H10V13.125H12.5V10.625Z" fill="#5F9AA5" />
                                        <path d="M17.5 18.125V3.125C17.5 2.8925 17.4078 2.6775 17.2437 2.51375C17.0797 2.35 16.865 2.25781 16.6328 2.25781H3.36719C3.135 2.25781 2.92031 2.35 2.75625 2.51375C2.59219 2.6775 2.5 2.8925 2.5 3.125V18.125C2.5 18.2225 2.54297 18.3162 2.61953 18.3926C2.69609 18.469 2.79 18.5117 2.89062 18.5117H4.0625C4.16313 18.5117 4.25703 18.469 4.33359 18.3926C4.41016 18.3162 4.45313 18.2225 4.45312 18.125V16.25H15.5469V18.125C15.5469 18.2225 15.5898 18.3162 15.6664 18.3926C15.743 18.469 15.8369 18.5117 15.9375 18.5117H17.1094C17.21 18.5117 17.3039 18.469 17.3805 18.3926C17.457 18.3162 17.5 18.2225 17.5 18.125ZM15.5469 14.2969H4.45312V4.375H15.5469V14.2969Z" fill="#5F9AA5" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-[#353535]">
                                        {hotelData.name}
                                    </div>
                                    <div className="text-xs font-normal text-[#5D5D5D] flex items-center">
                                        {hotelData.address?.city || ''}
                                        {hotelData.starRating && (
                                            <span className="flex items-center gap-1 ml-2">
                                                <StarRatingIcons rating={hotelData.starRating} />
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {(hotelData.description || (hotelData.amenities && hotelData.amenities.length > 0)) && (
                            <div className="px-3 py-4">
                                {hotelData.description && (
                                    <div className="mb-4">
                                        <div className="text-sm font-medium text-[#353535] mb-2">
                                            {t("components.table.fields.description")}
                                        </div>
                                        <div className="text-sm font-normal text-[#5D5D5D]">
                                            {hotelData.description}
                                        </div>
                                    </div>
                                )}

                                {hotelData.amenities && hotelData.amenities.length > 0 && (
                                    <div>
                                        <div className="text-sm font-medium text-[#353535] mb-2">
                                            {t("components.table.fields.package")}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {hotelData.amenities.map((amenity: any, index: number) => (
                                                <div key={index} className="px-3 py-1 bg-[#F6F6F6] rounded-full text-xs text-[#353535]">
                                                    {amenity.title}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Room details section if provided */}
                    {hotel.roomType && (
                        <div className="mt-4">
                            <div className="text-sm font-medium text-[#353535] mb-2">
                                {t("components.table.fields.package")}
                            </div>
                            <div className="px-3 py-2 bg-[#F6F6F6] rounded-lg text-sm text-[#353535] inline-block">
                                {hotel.roomType}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
} 