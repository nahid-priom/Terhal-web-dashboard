import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Departure, Edit, Return } from '@/components/icons';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import BaseFlightSection from '@/components/offers/FlightSection';

interface FlightSectionProps {
    flights: any[];
    isFlightModalOpen: boolean;
    setIsFlightModalOpen: (open: boolean) => void;
    editingFlightIndex: number | null;
    amadeusFlights: any[];
    flightLoading: boolean;
    amadeusReturnFlights: any[];
    returnFlightLoading: boolean;
    isDepartureModalOpen: boolean;
    setIsDepartureModalOpen: (open: boolean) => void;
    isReturnModalOpen: boolean;
    setIsReturnModalOpen: (open: boolean) => void;
    selectedDepartureFlight: any;
    selectedReturnFlight: any;
    handleEditFlight: (index: number) => void;
    handleFlightSave: (flight: any) => void;
    handleFlightSelection: (flight: any, type: string) => void;
    departureAmadeusSearch: () => void;
    returnAmadeusSearch: () => void;
    locale: string;
    form: ReturnType<typeof useForm>;
}

export const FlightSection = ({
    flights,
    isFlightModalOpen,
    setIsFlightModalOpen,
    editingFlightIndex,
    amadeusFlights,
    flightLoading,
    amadeusReturnFlights,
    returnFlightLoading,
    isDepartureModalOpen,
    setIsDepartureModalOpen,
    isReturnModalOpen,
    setIsReturnModalOpen,
    selectedDepartureFlight,
    selectedReturnFlight,
    handleEditFlight,
    handleFlightSave,
    handleFlightSelection,
    departureAmadeusSearch,
    returnAmadeusSearch,
    locale,
    form,
}: FlightSectionProps) => {
    const t = useTranslations('translations');

    if (!form.watch('fromCode') || !form.watch('toCode')) {
        return null;
    }

    return (
        <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.flight')}
            </div>

            <div className="w-full lg:w-1/2">
                {flights?.map((flight: any, index: number) => (
                    <div className="mb-3" key={flight.id}>
                        <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
                            {flight.flightType === 'departure' && (
                                <div className="flex items-center gap-2">
                                    <Departure />
                                    <div className="text-2xl font-semibold text-[#497D83]">
                                        {t('components.table.fields.departure')}
                                    </div>
                                </div>
                            )}
                            {flight.flightType === 'inbound' && (
                                <div className="flex items-center gap-2">
                                    <Return />
                                    <div className="text-2xl font-semibold text-[#497D83]">
                                        {t('components.table.fields.return')}
                                    </div>
                                </div>
                            )}

                            <div
                                className="hover:cursor-pointer"
                                onClick={() => handleEditFlight(index)}
                            >
                                <Edit borderColor="#F04438" />
                            </div>
                        </div>

                        <AmadeusAirlineCard key={flight.id} data={flight} locale={locale} />
                    </div>
                ))}
            </div>

            {isFlightModalOpen && editingFlightIndex !== null && (
                <AmadeusFlightDrawer
                    offerData={{ endDate: null, fromCode: null, startDate: null, toCode: null }}
                    type=''
                    isOpen={isFlightModalOpen}
                    onClose={() => setIsFlightModalOpen(false)}
                    title={t('components.table.fields.flight')}
                    locale={locale}
                    position={locale === 'ar' ? 'left' : 'right'}
                    flights={amadeusFlights}
                    flightLoading={flightLoading}
                    onSaveFlight={handleFlightSave}
                    initialClass={flights[editingFlightIndex]?.class || 'economy'}
                    initialLuggage={
                        (flights[editingFlightIndex]?.segments && flights[editingFlightIndex]?.segments[0]?.luggageKG) || 0
                    }
                    initialSelectedFlight={flights[editingFlightIndex]}
                />
            )}

            {form.watch('offerType') !== 'hotelOnly' && (
                <div className="w-full lg:w-1/2">
                    {!flights?.some(flight => flight.flightType === 'departure') && (
                        <BaseFlightSection
                            offerData={{ endDate: null, fromCode: null, startDate: null, toCode: null }}
                            title={t('components.table.fields.departure')}
                            isOpen={isDepartureModalOpen}
                            setIsOpen={setIsDepartureModalOpen}
                            selectedFlight={selectedDepartureFlight}
                            onFlightSelect={(flight: any) => handleFlightSelection(flight, 'departure')}
                            flights={amadeusFlights}
                            flightLoading={flightLoading}
                            handleSearch={departureAmadeusSearch}
                            type="departure"
                            locale={locale}
                        />
                    )}

                    {!flights?.some(flight => flight.flightType === 'departure')
                        && !flights?.some(flight => flight.flightType === 'inbound') && (
                            <div className="my-3 h-px w-full bg-[#497D83]"></div>
                        )}
                    {!flights?.some(flight => flight.flightType === 'inbound') && (
                        <BaseFlightSection
                            offerData={{ endDate: null, fromCode: null, startDate: null, toCode: null }}
                            title={t('components.table.fields.return')}
                            isOpen={isReturnModalOpen}
                            setIsOpen={setIsReturnModalOpen}
                            selectedFlight={selectedReturnFlight}
                            onFlightSelect={(flight: any) => handleFlightSelection(flight, 'inbound')}
                            flights={amadeusReturnFlights}
                            flightLoading={returnFlightLoading}
                            handleSearch={returnAmadeusSearch}
                            type="return"
                            locale={locale}
                        />
                    )}
                </div>
            )}
        </div>
    );
}; 