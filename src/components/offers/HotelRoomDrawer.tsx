import React, { useState, useEffect, useRef } from 'react';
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
    const t = useTranslations('translations');

    // Format dates for API - move this before the useHotelRooms hook
    const checkInDate = startDate ? dateFormatter(new Date(startDate)) : '';
    const checkOutDate = endDate ? dateFormatter(new Date(endDate)) : '';

    // Fetch rooms for the selected hotel only when drawer is open, not showing hotel list, and rooms need to be loaded
    const { data: roomsData, isLoading, error, refetch: refetchRooms } = useHotelRooms(
        hotelId,
        checkInDate,
        checkOutDate,
        isOpen && !showHotelList
    );

    // Dedicated function to force room refresh when needed
    const forceRoomRefresh = () => {
        if (hotelId && !showHotelList) {
            console.log('Forcing room refresh for hotel:', hotelId);
            refetchRooms();
        }
    };

    // Additional effect to fetch rooms when hotel changes
    useEffect(() => {
        // Always refresh rooms when hotelId changes or when the view changes from hotel list to room list
        if (hotelId && !showHotelList) {
            console.log('Hotel ID changed or view changed, fetching rooms for:', hotelId);
            forceRoomRefresh();
        }
    }, [hotelId, showHotelList]);

    // References to track previous values for change detection
    const prevFromCityRef = useRef(fromCity);
    const prevToCityRef = useRef(toCity);
    const prevStartDateRef = useRef(startDate);
    const prevEndDateRef = useRef(endDate);

    // Main useEffect for managing drawer state
    useEffect(() => {
        if (isOpen) {
            console.log('Room drawer opened for hotel:', hotelId, 'name:', hotelName, 'showHotelList:', showHotelList);

            // Important: Reset UI state when drawer opens based on available data

            // Case 1: We have a hotel ID - show room list
            if (hotelId && hotelId !== '') {
                console.log('Valid hotel ID detected - showing room list view');
                setShowHotelList(false);
                setSelectedRoom(initialSelectedRoom || null);
                setSelectedIndex(null);
                setExpandedFacilities({});
            }
            // Case 2: No hotel ID - show hotel list
            else {
                console.log('No hotel ID detected - showing hotel list view');
                setShowHotelList(true);
                setSelectedRoom(null);
                setSelectedIndex(null);
            }
        }
    }, [isOpen, hotelId, hotelName, initialSelectedRoom]);

    // Separate useEffect to detect changes to destination/dates
    useEffect(() => {
        if (isOpen) {
            // Only reset if there are actual changes to destination or dates
            const fromCityChanged = fromCity !== prevFromCityRef.current;
            const toCityChanged = toCity !== prevToCityRef.current;
            const startDateChanged = !startDate !== !prevStartDateRef.current ||
                (startDate && prevStartDateRef.current &&
                    new Date(startDate).getTime() !== new Date(prevStartDateRef.current).getTime());
            const endDateChanged = !endDate !== !prevEndDateRef.current ||
                (endDate && prevEndDateRef.current &&
                    new Date(endDate).getTime() !== new Date(prevEndDateRef.current).getTime());

            if (fromCityChanged || toCityChanged || startDateChanged || endDateChanged) {
                console.log('Destination or dates changed - resetting selection and showing hotel list');
                setSelectedRoom(null);
                setSelectedIndex(null);
                setShowHotelList(true);
            }

            // Update refs with current values
            prevFromCityRef.current = fromCity;
            prevToCityRef.current = toCity;
            prevStartDateRef.current = startDate;
            prevEndDateRef.current = endDate;
        }
    }, [isOpen, fromCity, toCity, startDate, endDate]);

    // Add log statements to track room data
    useEffect(() => {
        if (roomsData) {
            console.log('Room data loaded:', {
                hotelId,
                roomCount: roomsData.rooms?.length || 0,
                checkInDate,
                checkOutDate,
                showHotelList
            });
        }
    }, [roomsData, hotelId, checkInDate, checkOutDate, showHotelList]);

    // Clear hotel data when drawer closes completely
    useEffect(() => {
        if (!isOpen) {
            // Clear all hotel-related state when drawer closes
            setShowHotelList(false);
            // We don't need to clear hotels here as parent component will handle it
        }
    }, [isOpen]);

    console.log(roomsData);
    const handleSelectRoom = (room: IHotelRoom, index: number) => {
        // Toggle selection if clicking the same index
        if (selectedIndex === index) {
            setSelectedRoom(null);
            setSelectedIndex(null);
        } else {
            setSelectedRoom(room);
            setSelectedIndex(index);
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

        // Toggle to hotel list view
        setShowHotelList(true);

        // Do not reload hotel list when navigating back to hotels
        // We're using dontAutoSearch=true in the HotelDrawer to prevent automatic API calls
    };

    // Handle hotel selection from hotel drawer
    const handleHotelSelect = (hotel: any) => {
        console.log('HotelRoomDrawer: Hotel selected:', hotel.id, hotel.name);

        // First call parent's onHotelSelect to update parent state with new hotel
        if (onHotelSelect) {
            console.log('HotelRoomDrawer: Calling parent onHotelSelect with:', hotel.id);
            onHotelSelect(hotel);

            // Close the modal after selecting hotel to let parent reopen with new hotel
            // This is the most reliable approach as the parent is expecting this behavior
            console.log('HotelRoomDrawer: Closing drawer to let parent reopen with new hotel data');
            onClose(false);
        } else {
            // Fallback behavior if no parent handler - try to handle internally
            // This is less reliable but might work in some cases
            console.log('HotelRoomDrawer: No parent handler, attempting internal fallback');
            setShowHotelList(false);

            // Force room refresh after a short delay
            setTimeout(() => {
                if (hotel && hotel.id) {
                    console.log('HotelRoomDrawer: Fallback - refreshing rooms for hotel:', hotel.id);
                    forceRoomRefresh();
                }
            }, 100);
        }
    };

    // Local implementation of handleSearch when no external handler provided
    const localHandleSearch = async (query?: string, page?: number) => {
        if (handleHotelSearch) {
            // Only perform actual search when query is provided
            if (query) {
                console.log('Performing hotel search for query:', query);
                return handleHotelSearch(query, page);
            }
            return [];
        }

        // Fallback behavior - just close drawer
        onClose(false);
        return [];
    };

    if (!isOpen) {
        return null;
    }

    // Show Hotel List when needed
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
                onHotelSelect={handleHotelSelect} // Use the simplified direct method
                startDate={startDate}
                endDate={endDate}
                fromCity={fromCity}
                toCity={toCity}
                initialShowHotelsMode={true}
                dontAutoSearch={true}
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
                            <h3 className="mb-3 text-base font-medium">{t("components.table.fields.available_rooms")}</h3>

                            {isLoading ? (
                                <div className="flex h-32 items-center justify-center">
                                    <Spinner />
                                </div>
                            ) : error ? (
                                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                                    <p className="mb-2 font-medium">{t('components.table.fields.error_loading_rooms')}</p>
                                    <p className="mb-3">
                                        {t('components.table.fields.error_loading_room_data')}
                                    </p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => refetchRooms()}
                                            className="rounded bg-red-100 px-3 py-1 text-sm text-red-700 hover:bg-red-200"
                                        >
                                            {t("components.table.fields.try_again")}
                                        </button>
                                        <button
                                            onClick={handleBack}
                                            className="rounded bg-gray-100 px-3 py-1 text-sm text-gray-700 hover:bg-gray-200"
                                        >
                                            {t("components.table.fields.change_hotel")}
                                        </button>
                                    </div>
                                </div>
                            ) : !roomsData || roomsData.rooms.length === 0 ? (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                                    <p className="mb-2 font-medium">{t('components.table.fields.no_rooms_available')}</p>
                                    <p className="mb-3">
                                        {t('components.table.fields.try_selecting_different_hotel_or_changing_dates')}
                                    </p>
                                    <button
                                        onClick={handleBack}
                                        className="rounded bg-amber-100 px-3 py-1 text-sm text-amber-700 hover:bg-amber-200"
                                    >
                                        {t("components.table.fields.change_hotel")}
                                    </button>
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
                                                <div className="flex flex-col sm:flex-row gap-3">
                                                    <div className="mb-3 h-32 w-full overflow-hidden rounded-2xl sm:mb-0 sm:w-1/3 relative">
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
                                                                <span className="text-gray-400">{t("components.table.fields.no_image_available")}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 p-3 sm:p-0">
                                                        <h4 className="mb-2 text-lg font-medium text-[#1A1A1E]">{room.roomName}</h4>

                                                        <div className="mb-3 flex flex-wrap gap-2">
                                                            {room.isRefundable && (
                                                                <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                                                                    {t("components.table.fields.refundable")}
                                                                </span>
                                                            )}
                                                            {room.isBestDeal && (
                                                                <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">
                                                                    {t("components.table.fields.best_deal")}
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
                                                                        {expandedFacilities[index] ? t("components.table.fields.show_less") : `${t('components.table.fields.see_all')} ${room.facilities.length} ${t('components.table.fields.facilities')}`}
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
        </div>
    );
};

export default HotelRoomDrawer; 