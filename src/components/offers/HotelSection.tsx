import React, { useState, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';

import { Button } from '@/components/common/button';
import { toCanonicalDateString } from '@/utils/date';
import { Buliding, Plus } from '@/components/icons';
import HotelCard from '@/components/unauth/common/HotelCard';
import { IHotelRoom } from '@/components/hooks/hotels/useHotelRooms';
import { useTranslations } from 'next-intl';
import { Edit } from 'lucide-react';
import { toast } from '../hooks/common/use-toast';

const HotelDrawer = dynamic(() => import('@/components/offers/HotelDrawer'), {
    ssr: false,
    loading: () => <div>Loading...</div>,
});

const HotelRoomDrawer = dynamic(() => import('@/components/offers/HotelRoomDrawer'), {
    ssr: false,
});

interface HotelSectionProps {
    title: string;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    selectedHotel?: { id: string; name: string;[key: string]: any };
    onHotelSelect: (hotel: any) => void;
    hotels: any[];
    isLoading: boolean;
    showLoadMore?: boolean;
    handleSearch: (query?: string, page?: number, rating?: number) => Promise<any>;
    locale: string;
    startDate?: any;
    endDate?: any;
    fromCity?: string;
    toCity?: string;
    /** Hotel city label for drawer header (e.g. "Cairo, Egypt"). */
    hotelCity?: string;
    /** Hotel city id (SSOT) — when this changes, section resets and clears selection. */
    hotelCityId?: string;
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
    showLoadMore,
    endDate,
    fromCity,
    toCity,
    hotelCity,
    hotelCityId,
}: HotelSectionProps) {
    const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
    const [selectedRooms, setSelectedRooms] = useState<IHotelRoom[]>([]);
    const [localHotels, setLocalHotels] = useState<any[]>(hotels || []);

    const accumulatedHotels = useRef<any[]>([]);
    const currentPage = useRef<number>(1);
    const lastSearchParamsRef = useRef<{ query?: string; page?: number; rating?: number } | null>(null);
    const isEditModeRef = useRef<boolean>(false);

    const t = useTranslations('translations');

    const moveSelectedHotelToTop = (hotelsList: any[], selected: any | null) => {
        if (!selected || !selected.id) return hotelsList;

        const filtered = hotelsList.filter((hotel) => hotel.id !== selected.id);
        return [selected, ...filtered];
    };

    /** Custom handleSearch that accumulates results */
    const handleSearchWithAccumulation = async (
        query?: string,
        page: number = 1,
        rating?: number,
        skipStateUpdate: boolean = false
    ) => {
        const searchParams = { query, page, rating };
        const lastParams = lastSearchParamsRef.current;

        if (
            lastParams &&
            lastParams.query === query &&
            lastParams.page === page &&
            lastParams.rating == rating &&
            accumulatedHotels.current.length > 0
        ) {
            return accumulatedHotels.current;
        }

        lastSearchParamsRef.current = searchParams;

        if (page === 1) {
            accumulatedHotels.current = [];
        }

        currentPage.current = page;
        const result = await handleSearch(query, page, rating);

        if (result && Array.isArray(result) && result.length > 0) {
            const existingIds = new Set(accumulatedHotels.current.map((h) => h.id));
            const newHotels = result.filter((h) => !existingIds.has(h.id));

            const merged = page === 1 ? [...result] : [...accumulatedHotels.current, ...newHotels];

            const reordered = moveSelectedHotelToTop(merged, selectedHotel);

            accumulatedHotels.current = reordered;

            if (!skipStateUpdate) {
                setLocalHotels(reordered);
            }
        }

        return result;
    };
    const didAutoSearchRef = useRef(false);

    useEffect(() => {
        if (!isOpen) {
            didAutoSearchRef.current = false;
            return;
        }

        if (didAutoSearchRef.current) return;
        didAutoSearchRef.current = true;

        // fetch first page with no filters
        handleSearchWithAccumulation("", 1, undefined);
    }, [isOpen]);

    useEffect(() => {
        if (selectedHotel && selectedHotel.rooms) {
            setSelectedRooms(selectedHotel.rooms);
        } else {
            setSelectedRooms([]);
        }
    }, [selectedHotel]);

    // ------------------------------------------------------------------
    // ✅ FIX: Prevent infinite loop (Maximum update depth exceeded)
    // Use stable primitive keys instead of Date objects in deps.
    // ------------------------------------------------------------------
    const startKey = useMemo(() => {
        if (!startDate) return '';
        try {
            return new Date(startDate).toISOString().slice(0, 10);
        } catch {
            return '';
        }
    }, [startDate]);

    const endKey = useMemo(() => {
        if (!endDate) return '';
        try {
            return new Date(endDate).toISOString().slice(0, 10);
        } catch {
            return '';
        }
    }, [endDate]);

    const prevResetKeyRef = useRef<string>('');

    /** Reset when city/date or hotel city changes — do not render stale hotels */
    useEffect(() => {
        const nextKey = `${fromCity ?? ''}|${toCity ?? ''}|${hotelCityId ?? ''}|${startKey}|${endKey}`;

        if (prevResetKeyRef.current === nextKey) return;
        prevResetKeyRef.current = nextKey;

        accumulatedHotels.current = [];
        setLocalHotels([]);
        currentPage.current = 1;
        lastSearchParamsRef.current = null;

        // clear selection when location/dates or hotel city changed
        onHotelSelect(null);
    }, [fromCity, toCity, hotelCityId, startKey, endKey, onHotelSelect]);


    /** Track edit mode */
    useEffect(() => {
        if (isOpen) {
            isEditModeRef.current = !!selectedHotel;
        }
    }, [isOpen, selectedHotel]);

    /** Handle hotel selection */
    const handleHotelSelection = (hotel: any): void => {
        setSelectedRooms([]);
        onHotelSelect(hotel);
        if (hotel && hotel.id) {
            setIsRoomModalOpen(true);
        }
    };

    /** Handle saving selected rooms */
    const handleRoomSelect = (rooms: IHotelRoom[]) => {
        setSelectedRooms(rooms);

        if (selectedHotel && rooms.length > 0) {
            const updatedHotel = {
                ...selectedHotel,
                rooms,
            };

            onHotelSelect(updatedHotel);
            setIsOpen(false);
        }
    };

    /** Handle main drawer close/reset */
    const handleModalClose = (open: boolean) => {
        setIsOpen(open);

        if (!open) {
            accumulatedHotels.current = [];
            setLocalHotels([]);
            currentPage.current = 1;
            lastSearchParamsRef.current = null;
            isEditModeRef.current = false;
        }
    };

    const start_date = startDate ? new Date(startDate).getTime() : null;
    const end_date = endDate ? new Date(endDate).getTime() : null;

    // SSOT: canonical YYYY-MM-DD for both Hotel Drawer and Hotel Room Drawer
    const checkInDateStr = startDate ? toCanonicalDateString(startDate) : '';
    const checkOutDateStr = endDate ? toCanonicalDateString(endDate) : '';

    /** Initialize hotels when prop changes — only when we have no accumulated list (avoid restoring stale list after city change) */
    useEffect(() => {
        if (accumulatedHotels.current.length > 0) return;
        if (!hotels?.length) {
            setLocalHotels([]);
            return;
        }
        const updatedList = moveSelectedHotelToTop(hotels, selectedHotel);
        accumulatedHotels.current = updatedList;
        setLocalHotels(updatedList);
    }, [hotels, selectedHotel]);

    useEffect(() => {
        if (!selectedHotel) return;

        setLocalHotels((prev) => moveSelectedHotelToTop(prev, selectedHotel));

        accumulatedHotels.current = moveSelectedHotelToTop(accumulatedHotels.current, selectedHotel);
    }, [selectedHotel]);

    return (
        <div>
            <div className="my-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Buliding />
                    <div className="text-2xl font-semibold text-[#497D83]">{title}</div>
                </div>

                {!selectedHotel || !selectedHotel.rooms?.length ? (
                    <Button
                        type="button"
                        onClick={() => {
                            if (start_date && end_date && end_date < start_date) {
                                toast({ variant: 'error', description: 'Start date must be before end date' });
                                return;
                            }
                            setIsOpen(true);
                        }}
                    >
                        <Plus />
                        {t('common.buttons.addHotel')}
                    </Button>
                ) : (
                    <Button
                        type="button"
                        onClick={() => {
                            if (end_date && start_date && end_date < start_date) {
                                toast({ variant: 'error', description: 'Start date must be before end date' });
                                return;
                            }
                            setIsOpen(true);
                            setIsRoomModalOpen(true);
                        }}
                        className="bg-white text-gray-500 hover:bg-[#5b8185] border hover:!text-white"
                    >
                        <Edit />
                    </Button>
                )}
            </div>

            {selectedHotel &&
                ((selectedHotel.rooms && selectedHotel.rooms.length > 0 ? selectedHotel.rooms : selectedHotel.room)) && (
                    <div className="relative">
                        <HotelCard
                            data={{
                                data: selectedHotel,
                                rooms: selectedHotel.rooms && selectedHotel.rooms.length > 0 ? selectedHotel.rooms : selectedHotel.room,
                            }}
                        />
                    </div>
                )}

            {/* Hotel drawer */}
            {isOpen && (
                <HotelDrawer
                    isOpen={isOpen}
                    onClose={handleModalClose}
                    hotels={localHotels}
                    isLoading={isLoading}
                    handleSearch={handleSearchWithAccumulation as any}
                    onHotelSelect={handleHotelSelection}
                    locale={locale}
                    showLoadMore={showLoadMore}
                    startDate={
                        startDate instanceof Date ? startDate : startDate ? new Date(startDate) : undefined
                    }
                    endDate={
                        endDate instanceof Date ? endDate : endDate ? new Date(endDate) : undefined
                    }
                    checkInDateStr={checkInDateStr}
                    checkOutDateStr={checkOutDateStr}
                    fromCity={fromCity}
                    toCity={toCity}
                    hotelCity={hotelCity}
                    hotelSelected={selectedHotel}
                    initialShowHotelsMode={true}
                    dontAutoSearch={false}
                />
            )}

            {/* Room drawer */}
            {selectedHotel && (
                <HotelRoomDrawer
                    isOpen={isRoomModalOpen}
                    onClose={setIsRoomModalOpen}
                    title={`${t('components.table.fields.selectRoom')}`}
                    hotelId={selectedHotel.id}
                    hotelName={selectedHotel.name}
                    checkInDateStr={checkInDateStr}
                    checkOutDateStr={checkOutDateStr}
                    onRoomSelect={handleRoomSelect}
                    locale={locale}
                    initialSelectedRooms={selectedRooms}
                    onHotelSelect={handleHotelSelection}
                    fromCity={fromCity}
                    toCity={toCity}
                />
            )}
        </div>
    );
}
