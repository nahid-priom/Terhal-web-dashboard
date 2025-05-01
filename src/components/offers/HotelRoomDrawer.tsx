import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/common/button';
import { Spinner } from '@/components/common/loading';
import { useHotelRooms, IHotelRoom } from '@/components/hooks/hotels/useHotelRooms';
import { dateFormatter } from '@/utils/date';
import HotelDrawer from './HotelDrawer';

interface HotelRoomDrawerProps {
    isOpen: boolean;
    onClose: (open: boolean) => void;
    position?: 'left' | 'right';
    title?: string;
    hotelId: string;
    hotelName: string;
    startDate?: Date;
    endDate?: Date;
    onRoomSelect: (room: IHotelRoom) => void;
    locale: string;
    selectedRoom?: IHotelRoom | null;
    // Add props needed for HotelDrawer
    hotels?: any[];
    isHotelsLoading?: boolean;
    handleHotelSearch?: (query?: string, page?: number) => void;
    onHotelSelect?: (hotel: any) => void;
    fromCity?: string;
    toCity?: string;
}

const HotelRoomDrawer: React.FC<HotelRoomDrawerProps> = ({
    isOpen,
    onClose,
    position = 'right',
    title,
    hotelId,
    hotelName,
    startDate,
    endDate,
    onRoomSelect,
    locale,
    selectedRoom: initialSelectedRoom,
    // Hotel drawer props
    hotels = [],
    isHotelsLoading = false,
    handleHotelSearch,
    onHotelSelect,
    fromCity,
    toCity
}) => {
    const [selectedRoom, setSelectedRoom] = useState<IHotelRoom | null>(null);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [showHotelList, setShowHotelList] = useState<boolean>(false);
    const [localHotels] = useState<any[]>([]);
    const [isLocalLoading] = useState<boolean>(false);
    const [expandedFacilities, setExpandedFacilities] = useState<Record<number, boolean>>({});
    const [hasSelectedRoom, setHasSelectedRoom] = useState<boolean>(false);
    const t = useTranslations('translations');

    // Reset selection when the drawer opens or initial selection changes
    useEffect(() => {
        if (isOpen) {
            setSelectedRoom(initialSelectedRoom || null);
            setSelectedIndex(null); // Reset index when drawer opens
            setShowHotelList(false); // Reset to room view when drawer opens
            setExpandedFacilities({}); // Reset expanded facilities
            setHasSelectedRoom(!!initialSelectedRoom); // Set whether we have an initial selection
        }
    }, [isOpen, initialSelectedRoom]);

    // Format dates for API
    const checkInDate = startDate ? dateFormatter(new Date(startDate)) : '';
    const checkOutDate = endDate ? dateFormatter(new Date(endDate)) : '';

    // Fetch rooms for the selected hotel only when drawer is open, not showing hotel list, and rooms need to be loaded
    const { data: roomsData, isLoading, error } = useHotelRooms(
        hotelId,
        checkInDate,
        checkOutDate,
        isOpen && !showHotelList && !hasSelectedRoom
    );

    console.log(roomsData);
    const handleSelectRoom = (room: IHotelRoom, index: number) => {
        // Toggle selection if clicking the same index
        if (selectedIndex === index) {
            setSelectedRoom(null);
            setSelectedIndex(null);
            setHasSelectedRoom(false);
        } else {
            setSelectedRoom(room);
            setSelectedIndex(index);
            setHasSelectedRoom(true);
        }
    };

    const toggleFacilities = (index: number, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedFacilities(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const handleSave = () => {
        if (selectedRoom) {
            // Create a complete copy of selectedRoom to ensure all properties are passed
            const roomData = JSON.parse(JSON.stringify(selectedRoom));

            // Set flag to prevent additional API calls
            setHasSelectedRoom(true);

            // Pass the selected room data to the parent component
            onRoomSelect(roomData);

            // Close the room dialog completely and don't show hotel list
            setShowHotelList(false);
            onClose(false);
        }
    };

    const handleBack = () => {
        // If we don't have the necessary hotel list props,
        // just close the modal instead of showing hotel list
        if (!onHotelSelect) {
            onClose(false);
            return;
        }

        // Reset selected room and index
        setSelectedRoom(null);
        setSelectedIndex(null);
        setHasSelectedRoom(false);

        // Toggle to hotel list view
        setShowHotelList(true);

        // Reset page to 1 when loading the hotel list
        if (handleHotelSearch) {
            handleHotelSearch('', 1);
        }
    };

    // Handle hotel selection from hotel drawer
    const handleHotelSelect = (hotel: any) => {
        if (onHotelSelect) {
            onHotelSelect(hotel);
        }
        setShowHotelList(false);
    };

    // Local implementation of handleSearch when no external handler provided
    const localHandleSearch = async (query?: string, page?: number) => {
        if (handleHotelSearch) {
            return handleHotelSearch(query, page);
        }

        // Fallback behavior - just close and return to parent
        setShowHotelList(false);
        onClose(false);
        return [];
    };

    if (!isOpen) {
        return null;
    }

    // Show Hotel List when back is clicked
    if (showHotelList) {
        return (
            <HotelDrawer
                isOpen={isOpen}
                onClose={onClose}
                position={position}
                title={title || "Select Hotel"}
                locale={locale}
                hotels={hotels.length > 0 ? hotels : localHotels}
                isLoading={isHotelsLoading || isLocalLoading}
                handleSearch={handleHotelSearch || localHandleSearch}
                onHotelSelect={(hotel) => {
                    // Reset any previous room selection when a new hotel is selected
                    setSelectedRoom(null);
                    setSelectedIndex(null);
                    handleHotelSelect(hotel);
                }}
                startDate={startDate}
                endDate={endDate}
                fromCity={fromCity}
                toCity={toCity}
            />
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex">
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black bg-opacity-50"
                onClick={() => onClose(false)}
            />
            {/* Drawer Content */}
            <div
                className={`fixed top-0 ${position === 'left' ? 'left-0' : 'right-0'} w-full overflow-auto bg-white shadow-lg lg:h-full lg:w-[50%] xl:w-2/5`}
            >
                <div className="flex h-full flex-col justify-between p-6">
                    <div>
                        {title && <div className="mb-4 text-lg font-medium">{title}</div>}

                        {/* Trip info summary */}
                        <div className="mb-4 rounded-lg bg-gray-50 p-4">
                            <div className="mb-2">
                                <div className="text-sm text-gray-500">{t('components.table.fields.hotel')}</div>
                                <div className="font-medium">{hotelName}</div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.start_date')}</div>
                                    <div className="font-medium">{checkInDate}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.end_date')}</div>
                                    <div className="font-medium">{checkOutDate}</div>
                                </div>
                            </div>
                        </div>

                        {/* Search bar and loading state */}
                        <div className="mb-6">
                            <h3 className="mb-3 text-base font-medium">Available Rooms</h3>
                            {isLoading ? (
                                <div className="flex h-32 items-center justify-center">
                                    <Spinner />
                                </div>
                            ) : error ? (
                                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                                    <p>Error loading rooms. Please try again later.</p>
                                </div>
                            ) : !roomsData || roomsData.rooms.length === 0 ? (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                                    <p>No rooms available for the selected dates.</p>
                                </div>
                            ) : (
                                <div className="h-[60vh] overflow-auto">
                                    <div className="space-y-4">
                                        {roomsData.rooms.map((room, index) => (
                                            <div
                                                key={room.roomId}
                                                className={`mb-4 cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 ${selectedIndex === index
                                                    ? 'border-[#5E9EA6] bg-[#F0F9FA] shadow-lg'
                                                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                                                    }`}
                                                onClick={() => handleSelectRoom(room, index)}
                                            >
                                                <div className="flex flex-col sm:flex-row">
                                                    <div className="mb-3 h-32 w-full overflow-hidden rounded-2xl sm:mb-0 sm:w-1/3 sm:mr-4 relative">
                                                        {room.photos && room.photos.length > 0 ? (
                                                            <>
                                                                <img
                                                                    src={room.photos[0]?.url || ''}
                                                                    alt={room.roomName}
                                                                    className="h-full w-full object-cover"
                                                                />

                                                            </>
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center bg-gray-100">
                                                                <span className="text-gray-400">No image available</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 p-3 sm:p-0">
                                                        <h4 className="mb-2 text-lg font-medium text-[#1A1A1E]">{room.roomName}</h4>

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
                                                            <div className="mb-2">
                                                                <div className="flex flex-wrap gap-1">
                                                                    {room.bedTypes.map((bed, bedIndex) => (
                                                                        <span
                                                                            key={bedIndex}
                                                                            className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                                        >
                                                                            {bed.count} x {bed.name}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {room.facilities && room.facilities.length > 0 && (
                                                            <div className="mb-2">
                                                                <div className="flex flex-wrap gap-1">
                                                                    {(expandedFacilities[index] ? room.facilities : room.facilities.slice(0, 3)).map((facility, facilityIndex) => (
                                                                        <span
                                                                            key={facilityIndex}
                                                                            className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                                        >
                                                                            {facility.name}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                                {room.facilities.length > 3 && (
                                                                    <button
                                                                        onClick={(e) => toggleFacilities(index, e)}
                                                                        type="button"
                                                                        className="mt-2 text-xs font-medium text-[#5E9EA6] hover:underline"
                                                                    >
                                                                        {expandedFacilities[index] ? "Show less" : `See all ${room.facilities.length} facilities`}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}



                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-4 flex gap-4">
                        <Button
                            type="button"
                            className="w-1/2"
                            size="xl"
                            variant="outline"
                            onClick={handleBack}
                        >
                            {t('common.buttons.back')}
                        </Button>
                        <Button
                            type="button"
                            className="w-1/2"
                            size="xl"
                            disabled={!selectedRoom}
                            onClick={handleSave}
                        >
                            {t('common.buttons.save')}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HotelRoomDrawer; 