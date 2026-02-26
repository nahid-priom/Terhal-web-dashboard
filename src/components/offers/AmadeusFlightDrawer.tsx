import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/common/button';
import { Input } from '@/components/common/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/common/select';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { Switch } from '../common/switch';
import { toast } from '../hooks/common/use-toast';
import AddFlightManual from './AddFlightManual';
import HotelCardSkeleton from './HotelCardSkeleton';
import { IOfferData } from './FlightSection';

interface DrawerProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  position?: 'left' | 'right';
  title?: string;
  locale: string;
  flights: any[];
  flightLoading: boolean;
  handleSearch?: () => void;
  onSaveFlight: (flight: any, classess: string, luggageCount: number, pieces?: number, carryOnPieces?: number) => void;
  initialClass?: string;
  initialLuggage?: number;
  initialSelectedFlight?: any;
  offerData: IOfferData;
  type: string;
}

const AmadeusFlightDrawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  position,
  title,
  locale,
  flights,
  flightLoading,
  onSaveFlight,
  handleSearch,
  initialClass = 'economy',
  initialSelectedFlight = null,
  offerData,
  type
}) => {
  const t = useTranslations('translations');
  const isRTL = locale === "ar"

  /* ===============================
     Filters
  =============================== */
  const [airlineCode, setAirlineCode] = useState('ALL');
  const [flightTransit, setFlightTransit] =
    useState<'ALL' | 'direct' | 'transit'>('ALL');
  const [hour, setHour] = useState('ALL');
  const [mode, setMode] = useState(false); // manually enter = true & select from options = false
  /* ===============================
     Selected flight (DATA ONLY)
  =============================== */
  const [selectedFlight, setSelectedFlight] = useState<any>(null);

  /* ===============================
     Editable values (SOURCE OF TRUTH)
  =============================== */
  const [classess, setClassess] = useState(initialClass);
  const [luggageCount, setLuggageCount] = useState<number | null>(null);
  const [pieces, setPieces] = useState(0);
  const [carryOnPieces, setCarryOnPieces] = useState(0);

  /** terminal per segment */
  const [segmentTerminals, setSegmentTerminals] = useState<Record<number, string>>(
    {}
  );

  /* ===============================
     Refs for handleSave
  =============================== */
  const selectedFlightRef = useRef<any>(null);
  const carryOnPiecesRef = useRef<number>(0);

  useEffect(() => { selectedFlightRef.current = selectedFlight; }, [selectedFlight]);
  useEffect(() => { carryOnPiecesRef.current = carryOnPieces; }, [carryOnPieces]);

  /* ===============================
     Init from initialSelectedFlight
  =============================== */
  useEffect(() => {
    if (!initialSelectedFlight) return;
    setSelectedFlight(initialSelectedFlight);
    setClassess(initialClass);
    if (initialSelectedFlight.isManualEntry) {
      setMode(true);
    }
  }, [initialSelectedFlight, initialClass]);

  /* ===============================
     Init editable values ONCE per flight
  =============================== */
  useEffect(() => {
    if (!selectedFlight) return;

    const terminals: Record<number, string> = {};
    selectedFlight.segments?.forEach((s: any, i: number) => {
      terminals[i] = s.terminal || '';
    });

    setSegmentTerminals(terminals);

    setLuggageCount(
      selectedFlight?.segments?.[0]?.luggageKG ??
      selectedFlight?.luggage ??
      null
    );

    setPieces(
      typeof selectedFlight?.pieces === 'number'
        ? selectedFlight.pieces
        : selectedFlight?.segments?.[0]?.pieces ?? 0
    );

    setCarryOnPieces(
      typeof selectedFlight?.carryOnPieces === 'number'
        ? selectedFlight.carryOnPieces
        : 0
    );
  }, [selectedFlight?.id]);

  /* ===============================
     Reset on close
  =============================== */
  useEffect(() => {
    if (!isOpen) {
      setMode(false)
      // reset filters
      setAirlineCode('ALL');
      setHour('ALL');
      setFlightTransit('ALL');

      // reset selected / editable data
      setSelectedFlight(null);
      setLuggageCount(null);
      setPieces(0);
      setCarryOnPieces(0);
      setSegmentTerminals({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!initialSelectedFlight) return;
    setSelectedFlight(initialSelectedFlight);
    setClassess(initialClass);
    if (initialSelectedFlight.isManualEntry) {
      setMode(true);
    }
  }, [initialSelectedFlight, initialClass]);


  /* ===============================
     Save
  =============================== */
  const handleSave = useCallback(() => {
    const flight = selectedFlightRef.current;
    const finalCarryOn = carryOnPiecesRef.current;

    if (!flight) return;
    if (finalCarryOn <= 0) {
      toast({
        variant: 'error',
        description: t('components.table.fields.carry_on_required'),
      });
      return;
    }

    const updatedSegments = flight.segments.map(
      (segment: any, index: number) => ({
        ...segment,
        terminal: segmentTerminals[index] || '',
        luggageKG: flight?.luggage,
        pieces: flight?.pieces ?? pieces,
      })
    );

    const flightWithDetails = {
      ...flight,
      segments: updatedSegments,
      class: classess,
      luggage: flight?.luggage,
      pieces: flight?.pieces ?? pieces,
      carryOnPieces: finalCarryOn,
    };

    const finalClasses = classess ?? flight?.class ?? 0;
    const finalLuggageCount = flight?.luggage ?? 0;
    const finalPieces = flight?.pieces ?? pieces;
    console.log({ finalPieces });

    onSaveFlight(
      flightWithDetails,
      finalClasses,
      finalLuggageCount,
      finalPieces,
      finalCarryOn
    );

    onClose(false)

  }, [segmentTerminals, luggageCount, pieces, classess])

  /* ===============================
     Filters logic
  =============================== */
  const filteredFlights = useMemo(() => {
    if (!Array.isArray(flights)) return [];

    return flights.filter(flight =>
      flight.segments?.some((segment: any) => {
        const airlineMatch =
          airlineCode === 'ALL' ||
          segment.airline?.iataCode === airlineCode;
        const hourMatch = hour === 'ALL' || segment.from?.hour === hour;
        return airlineMatch && hourMatch;
      })
    );
  }, [flights, airlineCode, hour]);

  const uniqueAirlines = useMemo(() => {
    if (!Array.isArray(flights)) return [];
    return Array.from(
      new Map(
        flights.flatMap(f =>
          f.segments.map((s: any) => [s?.airline?.iataCode, s?.airline])
        )
      ).values()
    );
  }, [flights]);

  const flightHours = useMemo(() => {
    return Array.from(
      new Set(
        filteredFlights.flatMap((f: any) =>
          f.segments.map((s: any) => s.from.hour)
        )
      )
    ).sort();
  }, [filteredFlights]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50"
        onClick={() => onClose(false)}
      />
      {/* Drawer Content */}
      <div
        className={`fixed top-4 rounded-lg ${position === 'left' ? 'left-2' : 'right-2'} w-[97%] overflow-auto bg-white shadow-lg lg:h-[95%] lg:w-[50%] xl:w-2/5`}
      >
        <div className="flex flex-col justify-between p-6 h-full">

          <div>
            {title && <div className="mb-4 text-lg font-medium">{title}</div>}
            {title && <div className="mb-4 p-4 rounded-xl text-md flex items-center text-gray-700 gap-2 w-full justify-between bg-primary-50">
              {isRTL ? "لا توجد الرحلة؟ أضفها يدويًا" : "Can't find your flight? Add it manually"}
              <Switch
                checked={mode}
                defaultChecked={mode}
                onCheckedChange={(value) => setMode(value)}
              />
            </div>
            }
            {!mode && (
              <div>
                <div className="my-4 flex w-full gap-3">
                  <div className="w-1/2 lg:w-4/5">
                    <AirlineSelect
                      airlines={uniqueAirlines}
                      locale={locale}
                      value={airlineCode}
                      onChange={setAirlineCode}
                    />
                  </div>
                  <div className="w-1/2 lg:w-1/5">
                    <HoursSelectRange hours={flightHours} value={hour} onChange={setHour} />
                  </div>
                  <div className="w-full sm:w-1/3">
                    <TransitSelect
                      value={flightTransit}
                      onChange={(val: any) => {
                        sessionStorage.setItem('flight_route_type', val)
                        handleSearch && handleSearch()
                        setFlightTransit(val)
                      }} />
                  </div>
                </div>
              </div>
            )}
            <div className="my-3">
              {mode ? (
                <AddFlightManual
                  offerData={offerData}
                  flightType={type}
                  initialData={initialSelectedFlight?.isManualEntry ? initialSelectedFlight : undefined}
                  onFinish={(values: FlightPayload) => {
                    selectedFlightRef.current = values;
                    carryOnPiecesRef.current = values?.carryOnPieces;
                    setCarryOnPieces(values?.carryOnPieces)
                    setSelectedFlight(values);
                    setPieces(values?.pieces)
                    setLuggageCount(Number(values?.luggage))
                    handleSave()
                  }}
                />
              ) : flightLoading
                ? (
                  <div className="relative flex h-full items-center justify-center">
                    <div className="rounded-lg border p-3 space-y-3 h-[85vh] overflow-scroll w-full">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <HotelCardSkeleton key={i} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={filteredFlights.length > 0 && selectedFlight ? "h-[44vh] [@media(min-width:2000px)]:h-[65vh]  overflow-scroll" : filteredFlights.length > 0 && !selectedFlight ? "h-[70vh] [@media(min-width:2000px)]:h-[75vh] overflow-scroll" : ''}>
                    {filteredFlights.length > 0 ? (
                      filteredFlights.map((flight: any) => {

                        return (
                          <AmadeusAirlineCard
                            key={flight?.id}
                            data={flight}
                            locale={locale}
                            isSelected={selectedFlight?.id === flight.id}
                            onClick={() => {
                              setSelectedFlight((prev: any) => prev?.id === flight.id ? null : { ...flight, pieces, carryOnPieces });
                            }}

                          />
                        )
                      })
                    ) : (
                      <div className="flex h-[72vh] items-center justify-center text-center">
                        <div className="text-lg font-medium text-gray-600">
                          {t('components.table.fields.no_flight_found')}
                        </div>
                      </div>
                    )}
                  </div>
                )}
            </div>
          </div>
          {/* ===============================
              Selected Flight Details
          =============================== */}

          {(selectedFlight && !mode) && (
            <div className="border p-3 shadow-lg rounded-md mb-2 w-full">
              <div className="grid grid-cols-4 gap-4 pb-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#344054]">
                    {t('components.table.fields.flight_type')}
                  </label>
                  <Select value={classess} onValueChange={setClassess}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder={t('common.buttons.search')} />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="economy">{t('components.table.fields.economy')}</SelectItem>
                      <SelectItem value="premium_economy">{t('components.table.fields.premium_economy')}</SelectItem>
                      <SelectItem value="business">{t('components.table.fields.business')}</SelectItem>
                      <SelectItem value="first_class">{t('components.table.fields.first_class')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#344054]">
                    {t('components.table.fields.luggage_count')} (kg)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={luggageCount?.toString() ?? ''}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      setLuggageCount(value > 0 ? value : null);
                    }}
                    className="h-14 rtl:font-english-medium"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#344054]">
                    {t('components.table.fields.pieces')}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={pieces?.toString() ?? ''}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      setPieces(isNaN(value) ? 0 : value);
                    }}
                    className="h-14 rtl:font-english-medium"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#344054]">
                    {t('components.table.fields.carry_on')}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={carryOnPieces?.toString() ?? ''}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      setCarryOnPieces(isNaN(value) ? 0 : value);
                    }}
                    className="h-14 rtl:font-english-medium"
                  />
                </div>
              </div>

              <Button
                type="button"
                className="w-full"
                size="xl"
                onClick={() => handleSave()}
              >
                {t('common.buttons.save')}
              </Button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};


interface TransitSelectProps {
  value: 'ALL' | 'direct' | 'transit';
  onChange: (val: 'ALL' | 'direct' | 'transit') => void;
}

function TransitSelect({ value, onChange }: TransitSelectProps) {
  const t = useTranslations('translations');
  return (
    <div>
      <label className="ml-0 text-sm font-medium text-[#344054]">
        {t('components.table.fields.flight_route_type')}
      </label>
      <Select onValueChange={onChange} defaultValue={value}>
        <SelectTrigger className="h-14">
          <SelectValue placeholder={t('components.table.fields.all')} />
        </SelectTrigger>
        <SelectContent className="bg-white">
          <SelectItem value="ALL">{t('components.table.fields.all')}</SelectItem>
          <SelectItem value="direct">{t('components.table.fields.direct')}</SelectItem>
          <SelectItem value="transit" title={t('components.table.fields.transit_description')}>{t('components.table.fields.transit')}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

// Airline Select Component
interface AirlineSelectProps {
  airlines: any[];
  locale: string;
  value: string;
  onChange: (value: string) => void;
}

function AirlineSelect({ airlines, locale, value, onChange }: AirlineSelectProps) {
  const t = useTranslations('translations');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAirlines = airlines.filter(airline =>
    airline?.name?.toLowerCase().includes(searchTerm?.toLowerCase()),
  );

  return (
    <div>
      <label className="ml-0 text-sm font-medium text-[#344054]">
        {t('components.table.fields.airline_company')}
      </label>
      <Select onValueChange={onChange} defaultValue={value}>
        <SelectTrigger className="h-14">
          <SelectValue placeholder={t('common.buttons.search')} />
        </SelectTrigger>
        <SelectContent className="bg-white max-h-[300px] overflow-auto">
          <div className="p-2">
            <input
              type="text"
              placeholder={t('common.buttons.search')}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none"
            />
          </div>
          <SelectItem key="all-airlines" value="ALL">
            {t('components.table.fields.all')}
          </SelectItem>
          {filteredAirlines.map(airline => (
            <SelectItem key={airline.id} value={airline?.iataCode}>
              {locale === 'ar' ? airline?.nameAr : airline?.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// Hours Select Component
interface HoursSelectRangeProps {
  hours: string[];
  value: string;
  onChange: (value: string) => void;
}

function HoursSelectRange({ hours, value, onChange }: HoursSelectRangeProps) {
  const t = useTranslations('translations');

  return (
    <div>
      <label className="ml-0 text-sm font-medium text-[#344054]">
        {t('components.table.fields.hours')}
      </label>
      <Select onValueChange={onChange} defaultValue={value}>
        <SelectTrigger>
          <SelectValue placeholder={t('components.table.fields.all')} />
        </SelectTrigger>
        <SelectContent className="bg-white">
          <SelectItem value="ALL">{t('components.table.fields.all')}</SelectItem>
          {hours.map(hour => (
            <SelectItem key={hour} value={hour}>
              {hour}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default AmadeusFlightDrawer;
