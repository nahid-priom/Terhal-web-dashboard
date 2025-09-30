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
            isEditModeRef.current = !!selectedHotel;
        }
    }, [isOpen, fromCity, toCity, startDate, endDate, selectedHotel]);

    useEffect(() => {
        if (selectedHotel) {
            setSelectedRoom(null);
            setIsRoomModalOpen(false);
        }
    }, [fromCity, toCity, startDate, endDate]);

    useEffect(() => {
        if (isOpen) {
            setLocalHotels([]);
            accumulatedHotels.current = [];
            currentPage.current = 1;
        }
    }, [isOpen]);

    const handleHotelSelection = (hotel: any) => {
        setSelectedRoom(null);
        onHotelSelect(hotel);
        if (hotel && hotel.id) {
            isNavigatingFromRooms.current = true;
            setIsRoomModalOpen(true);
        }
    };

    const handleRoomSelect = (room: IHotelRoom) => {
        setSelectedRoom(room);

        if (selectedHotel && room) {
            const updatedHotel = {
                ...selectedHotel,
                room: room
            };

            onHotelSelect(updatedHotel);

            setIsRoomModalOpen(false);
            setIsOpen(false);
        }
    };

    const handleModalClose = (open: boolean) => {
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

    const t = useTranslations('translations');

    return (
        <div>
            <div className="my-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Buliding />
                    <div className="text-2xl font-semibold text-[#497D83]">{title}</div>
                </div>

                {!selectedHotel || !selectedHotel.room ? (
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

            {selectedHotel && selectedHotel.room && (
                <div className="relative">
                    <HotelCard data={{ data: selectedHotel, room: selectedHotel.room }} />
                </div>
            )}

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
                    dontAutoSearch={false}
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