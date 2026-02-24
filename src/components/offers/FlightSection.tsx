import dynamic from 'next/dynamic';

import { Button } from '@/components/common/button';
import { Departure, Plus, Return } from '@/components/icons';
import { Edit } from 'lucide-react';
import { useTranslations } from 'next-intl';
import FlightDetails from '../unauth/common/FlightDetails';
import { ICity } from '@/apis/cities';

const AmadeusFlightDrawer = dynamic(
  () => import('@/components/offers/AmadeusFlightDrawer'),
  {
    ssr: false,
  },
);

export interface IOfferData {
  fromCode: ICity | null;
  toCode: ICity | null;
  startDate: Date | null;
  endDate: Date | null;
}

interface FlightSectionProps {
  title: string; // Explicitly type the title
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  selectedFlight?: { id: string;[key: string]: any };
  onFlightSelect: (flight: any) => void;
  flights: any[];
  flightLoading: boolean;
  handleSearch: () => void;
  type: 'departure' | 'return';
  locale: string;
  offerData: IOfferData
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
  offerData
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
      {selectedFlight && <FlightDetails locale={locale} t={t} key={selectedFlight.id} flight={selectedFlight} />}
      <AmadeusFlightDrawer
        type={type}
        offerData={offerData}
        isOpen={isOpen}
        onClose={setIsOpen}
        title="Add Flights"
        flights={flights}
        flightLoading={flightLoading}
        handleSearch={handleSearch}
        initialSelectedFlight={selectedFlight ?? null}  // ← أضف دي
        onSaveFlight={(flight, classess, luggageCount, pieces, carryOnPieces) => {
          const updatedFlight = {
            ...flight,
            class: flight.class || classess,
            luggage: luggageCount,
            carryOnPieces: carryOnPieces || flight.carryOnPieces,
            pieces: pieces || flight.pieces || 0
          };
          onFlightSelect(updatedFlight);
        }}
        locale={locale}
      />
    </div>
  );
}
