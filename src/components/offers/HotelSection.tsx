import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

import { Button } from '@/components/common/button';
import { Buliding, Plus, Edit } from '@/components/icons';
import HotelCard from '@/components/unauth/common/HotelCard';
import { IHotelRoom } from '@/components/hooks/hotels/useHotelRooms';
import { useTranslations } from 'next-intl';

const HotelDrawer = dynamic(
    () => import('@/components/offers/HotelDrawer'),
    {
        ssr: false,
        loading: () => <div>Loading...</div>,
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
    const isNavigatingFromRooms = useRef<boolean>(false);
    const accumulatedHotels = useRef<any[]>([]);
    const currentPage = useRef<number>(1);
    const lastSearchParamsRef = useRef<{ query?: string; page?: number } | null>(null);
    const isEditModeRef = useRef<boolean>(false);

    // Custom handleSearch that accumulates hotel data across pages
    const handleSearchWithAccumulation = async (query?: string, page: number = 1, skipStateUpdate: boolean = false) => {
        // Skip if this is an exact duplicate of the last search
        const searchParams = { query, page };
        const lastParams = lastSearchParamsRef.current;

        if (lastParams &&
            lastParams.query === query &&
            lastParams.page === page &&
            accumulatedHotels.current.length > 0) {
            console.log('Skipping duplicate search:', { query, page });
            return accumulatedHotels.current;
        }

        // Update last search params
        lastSearchParamsRef.current = searchParams;

        // If this is a new search (page 1), reset accumulated hotels
        if (page === 1) {
            accumulatedHotels.current = [];
        }

        currentPage.current = page;

        // Call the original handleSearch
        const result = await handleSearch(query, page);

        // If we have hotels and this isn't during modal close cleanup
        if (result && Array.isArray(result) && result.length > 0) {
            // Add new hotels to our accumulated list, avoiding duplicates
            const existingIds = new Set(accumulatedHotels.current.map(h => h.id));
            const newHotels = result.filter(h => !existingIds.has(h.id));

            if (page === 1) {
                // For first page, replace all hotels
                accumulatedHotels.current = [...result];
            } else {
                // For pagination, append new hotels
                accumulatedHotels.current = [...accumulatedHotels.current, ...newHotels];
            }

            // Update localHotels with the complete accumulated list, but only if not skipping state updates
            if (!skipStateUpdate) {
                setLocalHotels(accumulatedHotels.current);
            }
        }

        return result;
    };

    // Update localHotels when prop changes, only on initialization
    useEffect(() => {
        if (accumulatedHotels.current.length === 0 && hotels && hotels.length > 0) {
            accumulatedHotels.current = hotels;
            setLocalHotels(hotels);
        }
    }, [hotels]);

    // Reset hotel state when search parameters change
    useEffect(() => {
        // Reset accumulated hotels and search state
        accumulatedHotels.current = [];
        setLocalHotels([]);
        currentPage.current = 1;
        lastSearchParamsRef.current = null;

        // Clear selected hotel if it exists
        if (selectedHotel) {
            onHotelSelect(null);
        }

        // Close the modal if it's open
        if (isOpen) {
            // setIsOpen(false);
        }
    }, [fromCity, toCity, startDate, endDate]);

    // Add debugging console log
    useEffect(() => {
        if (isOpen) {
            console.log('HotelSection props:', {
                fromCity,
                toCity,
                startDate,
                endDate
            });

            // Set edit mode flag based on whether there's a selectedHotel
            isEditModeRef.current = !!selectedHotel;
        }
    }, [isOpen, fromCity, toCity, startDate, endDate, selectedHotel]);

    // Add useEffect to reset room selection when destination or dates change
    useEffect(() => {
        // Only run when component is active and there's a selected hotel
        if (selectedHotel) {
            console.log('Destination or dates changed in HotelSection, resetting room selection');
            // Reset selected room
            setSelectedRoom(null);
            // Close any open room modal
            setIsRoomModalOpen(false);
        }
    }, [fromCity, toCity, startDate, endDate]);

    // Add useEffect to handle modal state changes
    useEffect(() => {
        if (isOpen) {
            console.log('Hotel modal opened');
            // Reset local hotels when modal opens
            setLocalHotels([]);
            // Reset accumulated hotels
            accumulatedHotels.current = [];
            // Reset current page
            currentPage.current = 1;
        }
    }, [isOpen]);

    const handleHotelSelection = (hotel: any) => {
        console.log('HotelSection: Hotel selected', hotel);

        // Reset selected room when a new hotel is selected
        setSelectedRoom(null);

        // Pass selected hotel to parent
        onHotelSelect(hotel);

        // Only show room modal if we have a valid hotel with an ID
        if (hotel && hotel.id) {
            console.log('Opening room selection modal for hotel:', hotel.id);
            isNavigatingFromRooms.current = true;

            // Ensure we're using a setTimeout to allow React to update the state properly
            setTimeout(() => {
                setIsRoomModalOpen(true);
            }, 100);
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
        // Always update the parent's isOpen state
        setIsOpen(open);

        // When the modal is closed completely, clear all hotel history and reset to initial state
        if (!open) {
            // Clear the accumulated hotels
            accumulatedHotels.current = [];
            setLocalHotels([]);
            currentPage.current = 1;

            // Reset the last search params tracking
            lastSearchParamsRef.current = null;

            // Reset the navigation flag when the modal is closed completely
            isNavigatingFromRooms.current = false;

            // Reset edit mode flag
            isEditModeRef.current = false;
        }
    };

    console.log('selectedHotel', selectedHotel)
    const t = useTranslations('translations');

    return (
        <div>
            <div className="my-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Buliding />
                    <div className="text-2xl font-semibold text-[#497D83]">{title}</div>
                </div>

                {!selectedHotel ? (

                    <Button
                        type="button"
                        onClick={() => setIsOpen(true)}
                    >

                        <Plus />

                        {t('common.buttons.addHotel')}

                    </Button>
                ) : (

                    <div onClick={() => setIsOpen(true)}>
                        <Edit />

                    </div>
                )}

            </div>

            {selectedHotel && (
                <div className="relative">
                    <HotelCard data={{ data: selectedHotel, room: selectedHotel.room || selectedHotel.roomDetails }} />
                </div>
            )}

            {/* Hotel selection drawer */}
            {isOpen && (
                <HotelDrawer
                    isOpen={isOpen}
                    onClose={handleModalClose}
                    hotels={localHotels}
                    isLoading={isLoading}
                    handleSearch={handleSearchWithAccumulation}
                    onHotelSelect={handleHotelSelection}
                    locale={locale}
                    startDate={startDate instanceof Date ? startDate : startDate ? new Date(startDate) : undefined}
                    endDate={endDate instanceof Date ? endDate : endDate ? new Date(endDate) : undefined}
                    fromCity={fromCity}
                    toCity={toCity}
                    initialShowHotelsMode={true}
                    dontAutoSearch={true}
                />
            )}

            {/* Room selection drawer - shown after hotel is selected */}
            {selectedHotel && (
                <HotelRoomDrawer
                    isOpen={isRoomModalOpen}
                    onClose={(open) => {
                        // When room drawer closes, ensure we know we're navigating back from rooms
                        if (!open) {
                            isNavigatingFromRooms.current = true;
                        }
                        setIsRoomModalOpen(open);
                    }}
                    title={`${t('components.table.fields.selectRoom')}`}
                    hotelId={selectedHotel.id}
                    hotelName={selectedHotel.name}
                    startDate={startDate}
                    endDate={endDate}
                    onRoomSelect={handleRoomSelect}
                    locale={locale}
                    selectedRoom={selectedRoom}
                    hotels={localHotels}
                    isHotelsLoading={isLoading}
                    handleHotelSearch={handleSearchWithAccumulation}
                    onHotelSelect={handleHotelSelection}
                    fromCity={fromCity}
                    toCity={toCity}
                />
            )}
        </div>
    );
} 