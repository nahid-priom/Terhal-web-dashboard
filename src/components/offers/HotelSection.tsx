import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

import { Button } from '@/components/common/button';
import { Buliding, Plus, Edit } from '@/components/icons';
import HotelCard from '@/components/unauth/common/HotelCard';
import { IHotelRoom } from '@/components/hooks/hotels/useHotelRooms';
import { RoomTypes } from '@/types/roomTypesEnum';

const HotelDrawer = dynamic(
    () => import('@/components/offers/HotelDrawer'),
    {
        ssr: false,
    },
);

const HotelRoomDrawer = dynamic(
    () => import('@/components/offers/HotelRoomDrawer'),
    {
        ssr: false,
    },
);

interface HotelSectionProps {
    title: string;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    selectedHotel?: { id: string; name: string;[key: string]: any };
    onHotelSelect: (hotel: any) => void;
    hotels: any[];
    isLoading: boolean;
    handleSearch: (query?: string, page?: number) => Promise<any>;
    locale: string;
    startDate?: any;
    endDate?: any;
    fromCity?: string;
    toCity?: string;
}

export default function HotelSection({
    title,
    isOpen,
    setIsOpen,
    selectedHotel,
    onHotelSelect,
    hotels,
    isLoading,
    handleSearch,
    locale,
    startDate,
    endDate,
    fromCity,
    toCity,
}: HotelSectionProps) {
    const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<IHotelRoom | null>(null);
    const [localHotels, setLocalHotels] = useState<any[]>(hotels || []);

    // Update local hotels when prop changes
    useEffect(() => {
        setLocalHotels(hotels);
    }, [hotels]);

    const handleHotelSelection = (hotel: any) => {
        // Reset selected room when a new hotel is selected
        setSelectedRoom(null);

        onHotelSelect(hotel);

        // If the hotel is selected, show room selection modal next
        if (hotel && hotel.id) {
            setIsRoomModalOpen(true);
        }
    };

    const handleRoomSelect = (room: IHotelRoom) => {
        // Update the component's local state
        setSelectedRoom(room);

        if (selectedHotel && room) {
            // Create an updated hotel object with the room information
            const updatedHotel = {
                ...selectedHotel,
                roomDetails: room,
                roomType: room.roomName || RoomTypes.SINGLE // Fallback to a default if no room name
            };

            // Call the parent's onHotelSelect with the updated hotel that includes room info
            onHotelSelect(updatedHotel);

            // Close both modal systems
            setIsRoomModalOpen(false);
            setIsOpen(false); // Close the parent hotel drawer too
        }
    };


    // Handle the modal close event
    const handleModalClose = (open: boolean) => {
        setIsOpen(open);

        // If the modal is being closed, clear the hotels list
        if (!open) {
            setLocalHotels([]);
            // Reset search to empty value and page 1 (not executing search)
            handleSearch('', 1).then(() => {
                // After search completes, ensure the list is still empty
                setLocalHotels([]);
            });
        }
    };

    console.log('selectedHotel', selectedHotel)
    return (
        <div>
            <div className="my-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Buliding />
                    <div className="text-2xl font-semibold text-[#497D83]">{title}</div>
                </div>

                {!selectedHotel ? (

                    <Button
                        className="flex items-center justify-center rounded-xl bg-[#5E9EA6] p-2 text-white"
                        type="button"
                        onClick={() => setIsOpen(true)}
                    >

                        <Plus />
                        Add Hotel

                    </Button>
                ) : (

                    <div onClick={() => setIsOpen(true)}>
                        <Edit />

                    </div>
                )}

            </div>

            {selectedHotel && (
                <div className="relative">
                    <HotelCard data={{ data: selectedHotel, roomType: selectedHotel.roomType }} />

                    {/* {!selectedHotel.roomType && (
                        <div className="mt-3 flex justify-end">
                            <Button
                                className="bg-[#5E9EA6] hover:bg-[#497D83]"
                                type="button"
                                onClick={handleSelectRoomClick}
                            >
                                Select Room
                            </Button>
                        </div>
                    )} */}
                </div>
            )}

            {/* Hotel selection drawer */}
            <HotelDrawer
                isOpen={isOpen}
                onClose={handleModalClose}
                hotels={localHotels}
                isLoading={isLoading}
                handleSearch={handleSearch}
                onHotelSelect={handleHotelSelection}
                locale={locale}
                startDate={startDate}
                endDate={endDate}
                fromCity={fromCity}
                toCity={toCity}
            />

            {/* Room selection drawer - shown after hotel is selected */}
            {selectedHotel && (
                <HotelRoomDrawer
                    isOpen={isRoomModalOpen}
                    onClose={setIsRoomModalOpen}
                    title="Select Room"
                    hotelId={selectedHotel.id}
                    hotelName={selectedHotel.name}
                    startDate={startDate}
                    endDate={endDate}
                    onRoomSelect={handleRoomSelect}
                    locale={locale}
                    selectedRoom={selectedRoom}
                    hotels={localHotels}
                    isHotelsLoading={isLoading}
                    handleHotelSearch={handleSearch}
                    onHotelSelect={handleHotelSelection}
                    fromCity={fromCity}
                    toCity={toCity}
                />
            )}
        </div>
    );
} 