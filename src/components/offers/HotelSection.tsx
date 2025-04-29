import React from 'react';
import dynamic from 'next/dynamic';

import { Button } from '@/components/common/button';
import { Buliding, Plus } from '@/components/icons';
import HotelCard from '@/components/unauth/common/HotelCard';

const HotelDrawer = dynamic(
    () => import('@/components/offers/HotelDrawer'),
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
    startDate?: Date;
    endDate?: Date;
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
    return (
        <div>
            <div className="my-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Buliding />
                    <div className="text-2xl font-semibold text-[#497D83]">{title}</div>
                </div>
                <Button
                    className="flex items-center justify-center rounded-xl bg-[#5E9EA6] p-2 text-white"
                    type="button"
                    onClick={() => setIsOpen(true)}
                >
                    <Plus />
                    Add Hotel
                </Button>
            </div>
            {selectedHotel && <HotelCard data={{ data: selectedHotel, roomType: selectedHotel.roomType }} />}
            <HotelDrawer
                isOpen={isOpen}
                onClose={setIsOpen}
                title="Search Hotels"
                hotels={hotels}
                isLoading={isLoading}
                handleSearch={handleSearch}
                onHotelSelect={onHotelSelect}
                locale={locale}
                startDate={startDate}
                endDate={endDate}
                fromCity={fromCity}
                toCity={toCity}
            />
        </div>
    );
} 