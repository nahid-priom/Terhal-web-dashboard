import { useTranslations } from 'next-intl';
import BaseHotelSection from '@/components/offers/HotelSection';
import { useForm } from 'react-hook-form';

interface HotelSectionProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    selectedHotel: any;
    onHotelSelect: (hotel: any) => void;
    hotels: any[];
    isLoading: boolean;
    handleSearch: (query?: string, page?: number) => Promise<any>;
    locale: string;
    startDate: Date | null;
    endDate: Date | null;
    fromCity: string;
    toCity: string;
    form: ReturnType<typeof useForm>;
}

export const HotelSection = ({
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
    form,
}: HotelSectionProps) => {
    const t = useTranslations('translations');

    if (!form.watch('fromCode') || !form.watch('toCode')) {
        return null;
    }

    return (
        <div className="w-full lg:w-1/2">
            <BaseHotelSection
                title={t('components.table.fields.hotel')}
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                selectedHotel={selectedHotel}
                onHotelSelect={onHotelSelect}
                hotels={hotels}
                isLoading={isLoading}
                handleSearch={handleSearch}
                locale={locale}
                startDate={startDate}
                endDate={endDate}
                fromCity={fromCity}
                toCity={toCity}
            />
        </div>
    );
}; 