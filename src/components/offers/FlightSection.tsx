import dynamic from 'next/dynamic';

import { Button } from '@/components/common/button';
import { Departure, Plus, Return } from '@/components/icons';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { useTranslations } from 'next-intl';
import { Edit } from 'lucide-react';

const AmadeusFlightDrawer = dynamic(
  () => import('@/components/offers/AmadeusFlightDrawer'),
  {
    ssr: false,
  },
);

interface FlightSectionProps {
  title: string; // Explicitly type the title
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  selectedFlight?: { id: string;[key: string]: any }; // Adjust to match the flight data structure
  onFlightSelect: (flight: any) => void; // Replace `any` with the proper flight type if available
  flights: any[]; // Replace `any` with the proper flight type if available
  flightLoading: boolean;
  handleSearch: () => void;
  type: 'departure' | 'return'; // Explicit type for type prop
  locale: string;
}

export default function FlightSection({
  title,
  isOpen,
  setIsOpen,
  selectedFlight,
  onFlightSelect,
  flights,
  flightLoading,
  handleSearch,
  type,
  locale,
}: FlightSectionProps) {
  const t = useTranslations('translations');


  return (
    <div>
      <div className="my-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {type === 'departure' ? <Departure /> : <Return />}
          <div className="text-2xl font-semibold text-[#497D83]">{title}</div>
        </div>
        {!selectedFlight ? <Button
          type="button"
          onClick={() => setIsOpen(true)}
        >
          <Plus />
          {t("common.buttons.addFlight")}
        </Button>
          :
          <Button onClick={() => setIsOpen(true)} type="button" className='bg-white text-gray-500 hover:bg-[#5b8185] border hover:!text-white'>
            <Edit />
          </Button>}
      </div>
      {selectedFlight && <AmadeusAirlineCard locale={locale} key={selectedFlight.id} data={selectedFlight} />}
      <AmadeusFlightDrawer
        isOpen={isOpen}
        onClose={setIsOpen}
        title="Search Flights"
        flights={flights}
        flightLoading={flightLoading}
        handleSearch={handleSearch}
        onSaveFlight={(flight, classess, luggageCount, pieces) => {
          console.log("FROM DRAWER =>", { flight, classess, luggageCount, pieces });
          // Add class, luggage, and pieces information to the flight object if not already present
          const updatedFlight = {
            ...flight,
            class: flight.class || classess,
            luggage: luggageCount, // Always use the luggage count from the selector
            pieces: pieces || flight.pieces || 0 // Default pieces value is 1
          };
          // Log the updated flight to help with debugging
          console.log('FlightSection updated flight:', updatedFlight);
          onFlightSelect(updatedFlight);
        }}
        locale={locale}
      />
    </div>
  );
}
