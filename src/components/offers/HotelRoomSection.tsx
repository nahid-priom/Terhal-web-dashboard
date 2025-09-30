import React, { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/common/button';
import { Spinner } from '@/components/common/loading';
import { useHotelRooms, IHotelRoom } from '@/components/hooks/hotels/useHotelRooms';
import { formatDateToLocalISOString } from '@/utils/dateUtils';

interface HotelRoomSectionProps {
    hotelId: string;
    startDate?: Date;
    endDate?: Date;
    onRoomSelect: (room: IHotelRoom, index: number) => void;
    onSave: () => void;
    locale: string;
}

export default function HotelRoomSection({
    hotelId,
    startDate,
    endDate,
    onRoomSelect,
    onSave,
}: HotelRoomSectionProps) {
    // Only store the selected index, not the room object
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [expandedFacilities, setExpandedFacilities] = useState<Record<number, boolean>>({});
    const t = useTranslations('translations');

    // Format dates for API
    const checkInDate = startDate ? formatDateToLocalISOString(new Date(startDate)) : '';
    const checkOutDate = endDate ? formatDateToLocalISOString(new Date(endDate)) : '';

    // Fetch rooms for the selected hotel
    const { data: roomsData, isLoading, error } = useHotelRooms(hotelId, checkInDate, checkOutDate);

    const handleSelectRoom = (room: IHotelRoom, index: number) => {
        setSelectedIndex(index);
        onRoomSelect(room, index);
    };

    const toggleFacilities = (index: number, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedFacilities(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (error) {
        return (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                <p>Error loading rooms. Please try again later.</p>
            </div>
        );
    }

    if (!roomsData || roomsData.rooms.length === 0) {
        return (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                <p>No rooms available for the selected dates.</p>
            </div>
        );
    }

    // Get the selected room for the save button
    const selectedRoom = selectedIndex !== null ? roomsData.rooms[selectedIndex] : null;

    return (
        <div className="mt-4">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-[#497D83]">
                    Select Room
                </h3>
                <p className="text-sm text-gray-600">
                    Choose the most suitable room for your stay
                </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {roomsData.rooms.map((room, index: number) => (
                    <div
                        key={`room-${index}-${room.roomName}`}
                        className={`cursor-pointer overflow-hidden rounded-xl border transition-all duration-300 ${selectedIndex === index
                            ? 'border-[#5E9EA6] bg-[#F0F9FA] shadow-lg'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                            }`}
                        onClick={() => handleSelectRoom(room, index)}
                    >
                        <div className="relative h-40 w-full overflow-hidden">
                            {room.photos && room.photos.length > 0 ? (
                                <img
                                    src={room.photos[0]?.url || ''}
                                    alt={room.roomName}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gray-100">
                                    <span className="text-gray-400">No image available</span>
                                </div>
                            )}

                            {selectedIndex === index && (
                                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-[#5E9EA6]/20">
                                    <div className="bg-[#5E9EA6] rounded-full p-3 shadow-lg bounce-animation">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-4">
                            <h4 className="mb-2 text-lg font-medium text-[#1A1A1E]">{room?.roomName}</h4>

                            <div className="mb-3 flex flex-wrap gap-2">

                                {room.isRefundable && (
                                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                                        Refundable
                                    </span>
                                )}
                                {room.isBestDeal && (
                                    <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">
                                        Best Deal
                                    </span>
                                )}
                                {room.roomSize && (
                                    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                        {room.roomSize}
                                    </span>
                                )}
                            </div>

                            {room.bedTypes && room.bedTypes.length > 0 && (
                                <div className="mb-3">
                                    <div className="mb-1 text-sm font-medium text-gray-700">Bed Types</div>
                                    <div className="flex flex-wrap gap-1">
                                        {room.bedTypes.map((bed, bedIndex) => (
                                            <span
                                                key={`bed-${index}-${bedIndex}-${bed.name}`}
                                                className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                            >
                                                {bed.count} x {bed.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {room.facilities && room.facilities.length > 0 && (
                                <div className="mb-3">
                                    <div className="mb-1 text-sm font-medium text-gray-700">Facilities</div>
                                    <div className="flex flex-wrap gap-1">
                                        {(expandedFacilities[index] ? room.facilities : room.facilities.slice(0, 3)).map((facility, facilityIndex) => (
                                            <span
                                                key={`facility-${index}-${facilityIndex}-${facility.name}`}
                                                className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                            >
                                                {facility.name}
                                            </span>
                                        ))}
                                    </div>
                                    {room.facilities.length > 3 && (
                                        <button
                                            onClick={(e) => toggleFacilities(index, e)}
                                            className="mt-2 text-xs font-medium text-[#5E9EA6] hover:underline"
                                        >
                                            {expandedFacilities[index] ? "Show less" : `See all ${room.facilities.length} facilities`}
                                        </button>
                                    )}
                                </div>
                            )}

                            <div>
                                index {index}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedRoom && (
                <div className="mt-6 flex justify-end">
                    <Button
                        type="button"
                        onClick={onSave}
                    >
                        {t('common.buttons.save')}
                    </Button>
                </div>
            )}
        </div>
    );
} 