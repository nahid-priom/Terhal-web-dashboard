'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/button';
import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import ImageUploadSection from '@/components/common/imageUploadSection';
import SelectOption from '@/components/common/selectOption';
import { useAgencies } from '@/components/hooks/agencies';
import { useCities } from '@/components/hooks/cities/useCities';
import { toast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useOffer } from '@/components/hooks/offers/useOffer';
import { useUpdateOffer } from '@/components/hooks/offers/useUpdateOffer';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import DestinationSelect from '@/components/offers/DestinationSelect';
import FlightSection from '@/components/offers/FlightSection';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { dateFormatter } from '@/utils/date';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Form } from '../common/form';
import { useCategories } from '../hooks/categories/useCategories';
import { useFileUpload } from '../hooks/files/useUpload';
import { Departure, Edit, Return } from '../icons';
import { useHotelSearchBooking } from '@/components/hooks/hotels/useHotelSearchBooking';
import HotelSection from '@/components/offers/HotelSection';
interface EditOfferFormProps {
  offerId: string;
  locale: string;
}

// Helper function to get default form values
function getDefaultFormValues(offer: any): any {
  if (!offer) return {};

  return {
    endDate: offer?.endDate,
    name: offer?.name,
    price: {
      adult: offer?.price.adult,
      children: offer?.price.children,
      infant: offer?.price.infant,
    },
    status: offer?.status,
    from: offer?.from?.id,
    to: offer?.to?.id,
    fromCode: offer?.from?.code,
    toCode: offer?.to?.code,
    startDate: offer?.startDate,
    agency: offer?.agency?.id,
    category: offer?.category?.id,
    offerType: offer?.offerType,
    servicesIncluded: {
      flights: offer?.servicesIncluded?.flights?.map((flight: any) => {
        // Create a new flight object with processed segments
        return {
          id: flight.id || undefined,
          flightId: flight.id || undefined,
          class: flight.class || undefined,
          carryOnIncluded: flight.carryOnIncluded,
          baggageIncluded: flight.baggageIncluded,
          nonExchangeable: flight.nonExchangeable,
          nonRefundable: flight.nonRefundable,
          flightType: flight.flightType || '',
          segments: flight.segments?.map((segment: any) => {
            // Process each segment to ensure city data is an object with label
            return {
              segmentNumber: segment.segmentNumber || undefined,
              flightNumber: segment.flightNumber || undefined,
              airline: segment.airline || '',
              luggageKG: segment.luggageKG,
              from: {
                date: segment.from?.date || '',
                hour: segment.from?.hour || '',
                city: typeof segment.from?.city === 'string' ?
                  // If city is a string (ID), create an object with label from offer's from city
                  {
                    id: segment.from.city,
                    label: offer?.from?.label || 'Unknown',
                    labelAr: offer?.from?.labelAr || 'غير معروف',
                    code: offer?.from?.code || '',
                  } :
                  // Otherwise use the existing city object
                  segment.from?.city || '',
              },
              to: {
                date: segment.to?.date || '',
                hour: segment.to?.hour || '',
                city: typeof segment.to?.city === 'string' ?
                  // If city is a string (ID), create an object with label from offer's to city
                  {
                    id: segment.to.city,
                    label: offer?.to?.label || 'Unknown',
                    labelAr: offer?.to?.labelAr || 'غير معروف',
                    code: offer?.to?.code || '',
                  } :
                  // Otherwise use the existing city object
                  segment.to?.city || '',
              },
              departureTime: undefined,
              arrivalTime: undefined,
              durationMinutes: segment.durationMinutes || undefined,
              class: segment.class || '',
            };
          }),
        };
      }),
      hotel: {
        data: offer?.servicesIncluded?.hotel?.data?.id,
        roomDetails: offer?.servicesIncluded?.hotel?.roomDetails
      },
    },
  };
}

// Define types for flights and segments to avoid 'any' types
interface FlightSegment {
  segmentNumber?: number;
  flightNumber?: string;
  airline?: string;
  luggageKG?: number;
  from?: {
    airport?: string | null;
    city?: string;
    date?: string;
    hour?: string;
  };
  to?: {
    airport?: string | null;
    city?: string;
    date?: string;
    hour?: string;
  };
  departureTime?: string;
  arrivalTime?: string;
  durationMinutes?: number;
  class?: string;
}

interface Flight {
  id?: string;
  flightId?: string;
  flightType: string;
  flightNumber?: string;
  segments?: FlightSegment[];
  class?: string;
  baggage?: number;
  carryOnIncluded?: boolean;
  baggageIncluded?: boolean;
  nonExchangeable?: boolean;
  nonRefundable?: boolean;
}

export default function EditOfferForm({ offerId, locale }: EditOfferFormProps) {
  const { data: offer, refetch: refetchOffer } = useOffer(offerId);
  const { mutateAsync: updateOffer } = useUpdateOffer();
  const router = useRouter();
  const { data: agencies } = useAgencies({ all: true });
  const { getCategories, categories } = useCategories();
  const { cities, getCities } = useCities();

  const { loading: flightLoading, flights: amadeusFlights, getFlights, updateFlight } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();

  const { loading: uploadLoading, uploadSingle } = useFileUpload();

  const [role, setRole] = useState<string | null>(null);
  const t = useTranslations('translations');

  const [images, setImages] = useState<string[]>(offer?.images ?? []);
  const [imagesId, setImagesId] = useState<string[]>(offer?.imagesId ?? []);
  const [flights, setFlights] = useState<any[]>([]);
  const [isFlightModalOpen, setIsFlightModalOpen] = useState(false);
  const [editingFlightIndex, setEditingFlightIndex] = useState<number | null>(null);
  const [lastAmadeusData, setLastAmadeusData] = useState<string>('');
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);

  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);

  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);

  const { mutateAsync: searchHotels, isPending: isHotelSearchLoading } = useHotelSearchBooking();

  const packageOptions = useMemo(() => [
    { value: 'fullPackage', label: t('components.table.fields.full_package') },
    { value: 'flightOnly', label: t('components.table.fields.only_flight') },
    { value: 'hotelOnly', label: t('components.table.fields.only_hotel') },
  ], [t]);


  const fileInputRef = useRef<HTMLInputElement>(null);

  // Define didSearchRef outside useEffect
  const didSearchRef = useRef({
    from: false,
    to: false
  });

  const previousValuesRefFlight = useRef<{
    fromCode: string;
    toCode: string;
    startDate: Date | null;
    endDate: Date | null;
  }>({
    fromCode: offer?.from?.code || '',
    toCode: offer?.to?.code || '',
    startDate: offer?.startDate || null,
    endDate: offer?.endDate || null,
  });
  const isFirstRender = useRef(true);

  useEffect(() => {
    getCategories();

    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
  }, []);

  // Add a useEffect to update flights when offer data is loaded
  useEffect(() => {
    if (offer) {
      // Pre-load source and destination cities data when offer is loaded
      // Only search for cities once to prevent unnecessary API calls
      if (offer.from) {
        didSearchRef.current.from = true;
        getCities('from', '', { ...offer.from, labelFr: offer.from.label });
      }
      if (offer.to) {
        didSearchRef.current.to = true;
        getCities('to', '', { ...offer.to, labelFr: offer.to.label });
      }
    }
    if (offer?.servicesIncluded?.flights) {
      setFlights(offer.servicesIncluded.flights);
    }
  }, [offer]);

  const MAX_FILE_SIZE_MB = 2;

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > MAX_FILE_SIZE_MB) {
        toast({
          variant: 'error',
          description: 'File size exceeds 2MB. Please upload a smaller file.'
        });
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const uploadResp = await uploadSingle(formData);
      setImages(prev => [...prev, URL.createObjectURL(file)]);
      setImagesId(prev => [...prev, uploadResp!.id]);
    }
  };

  const handleContainerClick = () => {
    fileInputRef.current?.click();
  };

  const handleDelete = (image: string) => {
    const index = images.indexOf(image);
    setImages(prev => prev.filter(img => img !== image));
    setImagesId(prev => prev.filter((_, idx) => idx !== index));
  };

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(t, role)),
    defaultValues: getDefaultFormValues(offer),
  });

  useEffect(() => {
    if (offer) {
      form.reset(getDefaultFormValues(offer));
      setImages(offer.images || []);
      setImagesId(offer.imagesId || []);

      // Set selected hotel if it exists in offer
      if (offer?.servicesIncluded?.hotel?.data) {
        const hotelData = offer.servicesIncluded.hotel.data;
        console.log('Setting hotel data from offer:', hotelData);
        setSelectedHotel(hotelData);

        // Type assertion to avoid TypeScript error since roomDetails might not be in the type definition
        const hotelWithRoomDetails = offer.servicesIncluded.hotel as any;
        if (hotelWithRoomDetails?.roomDetails) {
          form.setValue('servicesIncluded.hotel.roomDetails', hotelWithRoomDetails.roomDetails);
        }
      }

      // Ensure flights are properly loaded with all data
      if (offer?.servicesIncluded?.flights) {
        setFlights(offer.servicesIncluded.flights);
      }

      // Skip additional city loading here to avoid duplicate/recursive calls
    }
  }, [offer, form]);

  const amadeusSearch = async (flightType: string = 'departure') => {
    if (lastAmadeusData === flightType) {
      return;
    }
    setLastAmadeusData(flightType);
    const from = form.getValues('fromCode');
    const to = form.getValues('toCode');
    const startDate = form.getValues('startDate');
    const endDate = form.getValues('endDate');
    const adults = 1;

    if (!from || !to || !startDate) {
      toast({ variant: 'error', description: 'Please fill all fields.' });
      return;
    }

    let params: any = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(startDate as Date),
      adults: adults.toString(),
    };

    if (flightType === 'inbound') {
      params = {
        originLocationCode: to,
        destinationLocationCode: from,
        departureDate: dateFormatter(endDate as Date),
        adults: adults.toString(),
      };
    }
    await getFlights(new URLSearchParams(params).toString());
  };

  const handleFlightSave = async (updatedFlight: any) => {
    try {
      if (editingFlightIndex !== null && flights[editingFlightIndex]?.id) {
        delete updatedFlight.id;

        // Get the form values for city data
        const fromCity = cities?.from?.find(c => c.code === form.getValues('fromCode'));
        const toCity = cities?.to?.find(c => c.code === form.getValues('toCode'));

        // Get luggage value from updatedFlight to apply to all segments
        const luggageValue = updatedFlight?.luggage || 0;

        const mapSegmentsForSave = (segments: any[]) =>
          segments.map((segment: any, i: number) => {
            // Log segment for debugging
            // Preserve airline data more completely
            const airlineData = segment?.airline ? {
              id: segment.airline.id || '',
              // Include all possible properties that might contain the logo
              avatar: segment.airline.avatar,
              filePath: segment.airline.filePath,
              logo: segment.airline.logo,
              name: segment.airline.name,
              nameAr: segment.airline.nameAr,
              iataCode: segment.airline.iataCode
            } : '';

            // Helper to ensure city data is properly formed
            const ensureCityObject = (cityData: any, defaultCity: any, isSource: boolean) => {
              if (!cityData) {
                return {
                  id: '',
                  label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
                  labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
                  code: defaultCity?.code || ''
                };
              }

              if (typeof cityData === 'string') {
                return {
                  id: cityData,
                  label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
                  labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
                  code: defaultCity?.code || ''
                };
              }

              // Ensure city object has label properties
              if (!cityData.label) {
                return {
                  ...cityData,
                  label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
                  labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
                  code: cityData.code || defaultCity?.code || ''
                };
              }

              return cityData;
            };

            return {
              segmentNumber: i + 1,
              flightNumber: segment.flightNumber || '',
              airline: airlineData,
              // Apply the luggage value from the flight to each segment
              luggageKG: luggageValue,
              from: {
                airport: segment?.from?.airport?.id || null,
                city: ensureCityObject(segment?.from?.city, fromCity, true),
                date: segment?.from?.date || '',
                hour: segment?.from?.hour || '',
              },
              to: {
                airport: segment?.to?.airport?.id || null,
                city: ensureCityObject(segment?.to?.city, toCity, false),
                date: segment?.to?.date || '',
                hour: segment?.to?.hour || '',
              },
              durationMinutes: segment.durationMinutes || 0,
              class: segment?.class || '',
            };
          });

        const flightData = {
          flightType: flights[editingFlightIndex]?.flightType,
          flightNumber: updatedFlight?.flightNumber || '',
          segments: mapSegmentsForSave(updatedFlight?.segments || []),
          class: updatedFlight?.class || 'Economic',
          baggage: updatedFlight?.luggage || 0,
        };

        await updateFlight(flights[editingFlightIndex].id, flightData);

        await refetchOffer();
      }
    }
    catch (error) {
      console.error('Error saving flight:', error);
    }
    finally {
      setEditingFlightIndex(null);
      setIsFlightModalOpen(false);
    }
  };

  const handleEditFlight = async (index: number) => {
    setEditingFlightIndex(index);
    setIsFlightModalOpen(true);

    // Ensure the flight to edit has baggage value and class set correctly
    if (flights[index]) {
      // If the flight has segments with luggageKG value, use that
      const luggage = flights[index].segments && flights[index].segments.length > 0
        ? flights[index].segments[0].luggageKG
        : flights[index].baggage || 0;

      // Ensure these values are set on the flight object for the drawer
      flights[index].luggage = luggage;
      flights[index].class = flights[index].class || 'economic';
    }

    await amadeusSearch(flights[index]?.flightType);
  };


  const mapSegments = useCallback((segments: any[]) => {
    if (!segments || !Array.isArray(segments)) {
      console.error('Invalid segments data:', segments);
      return [];
    }

    // Get the form values for city data
    const fromCity = cities?.from?.find(c => c.code === form.getValues('fromCode'));
    const toCity = cities?.to?.find(c => c.code === form.getValues('toCode'));

    // Check if any segment has a luggage value - use as default
    const defaultLuggageValue = segments.length > 0 && segments[0].luggageKG
      ? segments[0].luggageKG
      : 0;

    return segments.map((segment: any, index: number) => {
      // Log segment details for debugging

      // Preserve more airline information
      const airlineData = segment?.airline ? {
        id: segment.airline.id || '',
        // Preserve all possible avatar/logo fields
        avatar: segment.airline.avatar,
        logo: segment.airline.logo,
        filePath: segment.airline.filePath,
        name: segment.airline.name,
        nameAr: segment.airline.nameAr,
        iataCode: segment.airline.iataCode
      } : '';

      // Helper to ensure city data is properly formed
      const processCity = (cityData: any, defaultCity: any, isSource: boolean) => {
        if (!cityData) {
          return {
            id: '',
            label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
            labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
            code: defaultCity?.code || ''
          };
        }

        if (typeof cityData === 'string') {
          return {
            id: cityData,
            label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
            labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
            code: defaultCity?.code || ''
          };
        }

        // City is an object, but ensure it has label properties
        if (!cityData.label) {
          return {
            ...cityData,
            label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
            labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
            code: cityData.code || defaultCity?.code || ''
          };
        }

        return cityData;
      };

      return {
        segmentNumber: index + 1,
        flightNumber: segment.flightNumber || '',
        airline: airlineData, // Use full airline object instead of just the ID
        luggageKG: segment.luggageKG || defaultLuggageValue,
        from: {
          airport: segment?.from?.airport?.id || null,
          city: processCity(segment?.from?.city, fromCity, true),
          date: segment?.from?.date || '',
          hour: segment?.from?.hour || '',
        },
        to: {
          airport: segment?.to?.airport?.id || null,
          city: processCity(segment?.to?.city, toCity, false),
          date: segment?.to?.date || '',
          hour: segment?.to?.hour || '',
        },
        durationMinutes: segment.durationMinutes || 0,
        class: segment?.class || '',
      };
    });
  }, [cities, form]);

  const handleFlightSelection = useCallback((selectedFlight: any, flightType: string) => {
    if (!selectedFlight) return;

    // Extract form values we need
    const fromCity = cities?.from?.find(c => c.code === form.getValues('fromCode'));
    const toCity = cities?.to?.find(c => c.code === form.getValues('toCode'));

    // Get the luggage value from the selected flight
    const luggageValue = selectedFlight?.luggage || 0;

    const existingFlights = form.getValues('servicesIncluded.flights') || [];

    // Helper to ensure city data has proper format
    const processCity = (cityData: any, defaultCity: any, isSource: boolean) => {
      // If city is missing or just an ID string, replace with proper city object
      if (!cityData || typeof cityData === 'string') {
        return {
          id: typeof cityData === 'string' ? cityData : (defaultCity?.id || ''),
          label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
          labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
          code: defaultCity?.code || '',
        };
      }
      // If city is an object but missing label, add it from default city
      if (typeof cityData === 'object' && !cityData.label) {
        return {
          ...cityData,
          label: defaultCity?.label || (isSource ? 'Source City' : 'Destination City'),
          labelAr: defaultCity?.labelAr || (isSource ? 'مدينة المصدر' : 'مدينة الوجهة'),
          code: defaultCity?.code || '',
        };
      }
      return cityData;
    };

    // Ensure segments have proper city data and luggage value
    const processedSegments = selectedFlight?.segments?.map((segment: any) => {
      return {
        ...segment,
        // Apply the luggage value to each segment
        luggageKG: luggageValue,
        from: {
          ...segment.from,
          city: processCity(segment.from?.city, fromCity, true),
        },
        to: {
          ...segment.to,
          city: processCity(segment.to?.city, toCity, false),
        },
      };
    });

    // Update only the selected flight type (departure or return)
    const updatedFlights = existingFlights.map((flight: Flight) =>
      flight.flightType === flightType
        ? {
          flightType,
          flightNumber: selectedFlight?.flightNumber || '',
          segments: mapSegments(processedSegments || []),
          class: selectedFlight?.class || 'Economic',
          baggage: luggageValue,
        }
        : flight,
    );

    // If no previous flight of this type existed, add the new one
    if (!existingFlights.some((f: Flight) => f.flightType === flightType)) {
      updatedFlights.push({
        flightType,
        flightNumber: selectedFlight?.flightNumber || '',
        segments: mapSegments(processedSegments || []),
        class: selectedFlight?.class || 'Economic',
        baggage: luggageValue,
      });
    }

    // Update form state
    form.setValue('servicesIncluded.flights', updatedFlights);

    // Update UI state directly (though effect will also handle this)
    setFlights(updatedFlights);

    // Update UI state
    if (flightType === 'departure') {
      setSelectedDepartureFlight(selectedFlight);
    } else {
      setSelectedReturnFlight(selectedFlight);
    }
  }, [form, mapSegments, cities]);

  const departureAmadeusSearch = useCallback(async () => {
    const from = form.getValues('fromCode');
    const to = form.getValues('toCode');
    const startDate = form.getValues('startDate');
    const adults = 1;

    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return;
    }

    const params = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(new Date(startDate)),
      adults: adults.toString(),
    };

    try {
      await getFlights(new URLSearchParams(params).toString());
      toast({
        variant: 'success',
        description: 'flight fetched successfully',
      });
    }
    catch (error) {
      console.error('Error fetching flights:', error);
      toast({
        variant: 'error',
        description: 'error fetching data',
      });
    }
  }, []);

  const returnAmadeusSearch = useCallback(async () => {
    const from = form.getValues('toCode');
    const to = form.getValues('fromCode');
    const startDate = form.getValues('endDate');
    const adults = 1;

    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return;
    }

    const params = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(new Date(startDate)),
      adults: adults.toString(),
    };

    try {
      await getReturnFlights(new URLSearchParams(params).toString());
    }
    catch (error) {
      console.error('Error fetching flights:', error);
      toast({
        variant: 'error',
        description: 'error fetching data',
      });
    }
  }, []);

  // Use a ref to store previous values
  const previousValuesRef = useRef({
    toCode: offer?.to?.code,
    originalToCode: offer?.to?.code // Store the original destination code from the offer
  });

  useEffect(() => {
    const toCodeCurrent = form.watch("toCode");
    const toCodePrevious = previousValuesRef.current.toCode;
    const originalToCode = previousValuesRef.current.originalToCode;
    const offerType = form.watch("offerType");

    // Only proceed if we have a current destination and it's different from the original
    if (toCodeCurrent && originalToCode && toCodeCurrent !== originalToCode) {
      // For hotel-only and full-package offers, require hotel selection when destination changes
      if (offerType === 'hotelOnly' || offerType === 'fullPackage') {
        toast({ variant: 'error', description: 'Destination city has changed from original!' });
        setTimeout(() => {
          toast({ variant: 'error', description: 'Please select a new hotel for this destination' });
        }, 1500);

        form.setValue('servicesIncluded.hotel.data', undefined);
      }
    }
    // Regular change tracking for non-refresh scenarios
    else if (toCodePrevious && toCodePrevious !== toCodeCurrent && toCodeCurrent) {
      if (offerType === 'hotelOnly' || offerType === 'fullPackage') {
        toast({ variant: 'error', description: 'Destination city has changed!' });
        setTimeout(() => {
          toast({ variant: 'error', description: 'Please select a new hotel for this destination' });
        }, 1500);

        form.setValue('servicesIncluded.hotel.data', undefined);
      }
    }

    // Always update the current toCode reference
    previousValuesRef.current.toCode = toCodeCurrent;
  }, [form.watch('toCode')]);

  const fromCityWatch: string = form.watch('fromCode');
  const toCityWatch: string = form.watch('toCode');
  const startDateWatch: Date | null = form.watch('startDate');
  const endDateWatch: Date | null = form.watch('endDate');
  const offerTypeWatch: string = form.watch('offerType');

  useEffect(() => {
    // Skip the effect if any of the watched values are undefined/null on first render
    if (isFirstRender.current) {
      if (!fromCityWatch || !toCityWatch || !startDateWatch || !endDateWatch) {
        return;
      }
      isFirstRender.current = false;
      previousValuesRefFlight.current = {
        fromCode: fromCityWatch,
        toCode: toCityWatch,
        startDate: startDateWatch,
        endDate: endDateWatch,
      };
      return;
    }

    // Skip if any required values are missing
    if (!fromCityWatch || !toCityWatch || !startDateWatch || !endDateWatch) {
      return;
    }

    // Skip flight-related warnings for hotel-only offers
    if (offerTypeWatch === 'hotelOnly') {
      previousValuesRefFlight.current = {
        fromCode: fromCityWatch,
        toCode: toCityWatch,
        startDate: startDateWatch,
        endDate: endDateWatch,
      };
      return;
    }

    const { fromCode, toCode, startDate, endDate } = previousValuesRefFlight.current;
    const currentFlights = form.getValues('servicesIncluded.flights') || [];
    const hasDepartureFlight = currentFlights.some((flight: any) => flight.flightType === 'departure');
    const hasReturnFlight = currentFlights.some((flight: any) => flight.flightType === 'inbound');

    // Detect changes
    const fromChanged = fromCode !== fromCityWatch
    const toChanged = toCode !== toCityWatch;
    const startDateChanged = startDate !== startDateWatch;
    const endDateChanged = endDate !== endDateWatch;

    // If "from" or "to" changes, remove all flights
    if (fromChanged || toChanged) {
      setFlights([]);
      form.setValue('servicesIncluded.flights', []);
      // Reset selected flights in UI
      setSelectedDepartureFlight(null);
      setSelectedReturnFlight(null);
      toast({ variant: 'error', description: 'From/To changed, all flights removed!' });
    }
    // If only "startDate" changed, remove only departure flight
    else if (startDateChanged && !endDateChanged) {
      if (hasDepartureFlight) {
        const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'departure');
        setFlights(prevFlights => prevFlights.filter((f: any) => f.flightType !== 'departure'));
        form.setValue('servicesIncluded.flights', updatedFlights);
        // Reset selected departure flight in UI
        setSelectedDepartureFlight(null);
        toast({ variant: 'error', description: 'Start date changed, departure flight removed!' });
      }
    }
    // If only "endDate" changed, remove only return flight
    else if (!startDateChanged && endDateChanged) {
      if (hasReturnFlight) {
        const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'inbound');
        setFlights(prevFlights => prevFlights.filter((f: any) => f.flightType !== 'inbound'));
        form.setValue('servicesIncluded.flights', updatedFlights);
        // Reset selected return flight in UI
        setSelectedReturnFlight(null);
        toast({ variant: 'error', description: 'End date changed, return flight removed!' });
      }
    }
    // If both "startDate" and "endDate" changed, remove both flights
    else if (startDateChanged && endDateChanged) {
      setFlights([]);
      form.setValue('servicesIncluded.flights', []);
      // Reset selected flights in UI
      setSelectedDepartureFlight(null);
      setSelectedReturnFlight(null);
      toast({ variant: 'error', description: 'Start and End dates changed, all flights removed!' });
    }

    // Update previous values
    previousValuesRefFlight.current = {
      fromCode: fromCityWatch,
      toCode: toCityWatch,
      startDate: startDateWatch,
      endDate: endDateWatch,
    };
  }, [fromCityWatch, toCityWatch, startDateWatch, endDateWatch]);

  // Add a sync effect to keep flights state updated with form state
  useEffect(() => {
    // Sync the flights UI state with the form state
    const formFlights = form.getValues('servicesIncluded.flights') || [];
    setFlights(formFlights);
  }, [form.watch('servicesIncluded.flights')]);

  function validateOfferTypeRequirements(data: any): boolean {
    console.log('Validating offer type requirements:', data.offerType);

    // Get flights
    const existingFlights = data.servicesIncluded?.flights || [];
    console.log('Flights in validation:', existingFlights);

    const departureFlight = existingFlights.find((flight: Flight) => flight.flightType === 'departure');
    console.log('Departure flight found:', !!departureFlight);

    // Check for hotel data
    console.log('Hotel data:', data.servicesIncluded?.hotel?.data);

    // Validation for each offer type
    if (data.offerType === 'hotelOnly') {
      if (!data.servicesIncluded?.hotel?.data) {
        console.log('Hotel data missing for hotel-only offer');
        toast({
          variant: 'error',
          description: 'A hotel is required for hotel-only offers.',
        });
        return false;
      }
    } else if (data.offerType === 'flightOnly') {
      if (!departureFlight) {
        console.log('Departure flight missing for flight-only offer');
        toast({
          variant: 'error',
          description: 'A departure flight is required for flight-only offers.',
        });
        return false;
      }
    } else if (data.offerType === 'fullPackage') {
      const missingRequirements = [];

      if (!departureFlight) {
        missingRequirements.push('departure flight');
      }

      if (!data.servicesIncluded?.hotel?.data) {
        missingRequirements.push('hotel');
      }

      if (missingRequirements.length > 0) {
        console.log('Missing requirements for full package:', missingRequirements);
        toast({
          variant: 'error',
          description: `A ${missingRequirements.join(' and ')} are required for full-package offers.`,
        });
        return false;
      }
    }

    return true;
  }

  function prepareOfferPayload(data: any): any {
    // Make a deep copy to avoid mutation
    const payload = JSON.parse(JSON.stringify(data));

    // Add images
    payload.images = imagesId;

    // Clean up based on offer type
    if (data.offerType === 'hotelOnly') {
      // Remove all flight data for hotel-only offers
      delete payload.servicesIncluded.flights;

      // Ensure hotel data is present and valid
      if (!payload.servicesIncluded?.hotel?.data) {
        console.error('Hotel data missing for hotel-only offer');
        toast({
          variant: 'error',
          description: 'Hotel data is missing for hotel-only offer.',
        });
      }
    } else if (data.offerType === 'flightOnly' || data.offerType === 'fullPackage') {
      // Format flight data correctly for API - map to IDs only
      if (payload.servicesIncluded?.flights?.length) {
        payload.servicesIncluded.flights = payload.servicesIncluded.flights.map((f: any) => f.id);
      }

      if (data.offerType === 'flightOnly') {
        // Remove all hotel data for flight-only offers
        delete payload.servicesIncluded.hotel;
      }

      // Ensure flight data is present and valid
      if (!payload.servicesIncluded?.flights || !payload.servicesIncluded.flights.length) {
        console.error('Flight data missing for flight-only/full-package offer');
        toast({
          variant: 'error',
          description: 'Flight data is missing.',
        });
      }
    }

    // Ensure hotel data is present for hotel-only or full package
    if ((data.offerType === 'hotelOnly' || data.offerType === 'fullPackage') &&
      !payload.servicesIncluded?.hotel?.data) {
      console.error('Hotel data missing for hotel-only/full-package offer');
      toast({
        variant: 'error',
        description: 'Hotel data is missing.',
      });
    }

    return payload;
  }

  const onSubmit = async (data: any) => {
    console.log('onSubmit called with data:', data);

    // Debug logs for hotel data
    console.log('Hotel data in form:', data.servicesIncluded?.hotel);

    // Check for validation errors
    const formErrors = form.formState.errors;
    if (Object.keys(formErrors).length > 0) {
      console.log('Form has validation errors in onSubmit:', formErrors);
      return;
    }

    // First check if data meets basic requirements for the selected offer type
    if (!validateOfferTypeRequirements(data)) {
      console.log('validateOfferTypeRequirements failed');
      return;
    }

    try {
      const existingFlights = form.getValues('servicesIncluded.flights') || [];
      console.log('Existing flights:', existingFlights);

      // If this is a flight-only or full package offer, ensure we have at least a departure flight
      if (data.offerType === 'flightOnly' || data.offerType === 'fullPackage') {
        const hasDepartureFlight = existingFlights.some((f: Flight) => f.flightType === 'departure');
        console.log('Has departure flight:', hasDepartureFlight);

        if (!hasDepartureFlight) {
          toast({
            variant: 'error',
            description: 'Departure flight is required.'
          });
          return;
        }

        // Check if return flight exists but was accidentally removed in form
        const returnFlight = existingFlights.find((f: Flight) => f.flightType === 'inbound');
        if (returnFlight && !data.servicesIncluded.flights.some((f: Flight) => f.flightType === 'inbound')) {
          // Re-add the return flight that might have been missed
          data.servicesIncluded.flights.push(returnFlight);
        }
      }

      // For hotel-only or full package offers, ensure we have hotel data
      if (data.offerType === 'hotelOnly' || data.offerType === 'fullPackage') {
        if (!data.servicesIncluded?.hotel?.data) {
          toast({
            variant: 'error',
            description: 'Hotel data is required.'
          });
          return;
        }
      }

      // Clean data based on offer type
      const payload = prepareOfferPayload(data);

      // Final check for payload validity
      if (
        (data.offerType === 'hotelOnly' && !payload.servicesIncluded?.hotel?.data) ||
        (data.offerType === 'flightOnly' && (!payload.servicesIncluded?.flights || !payload.servicesIncluded.flights.length)) ||
        (data.offerType === 'fullPackage' && (!payload.servicesIncluded?.hotel?.data || !payload.servicesIncluded?.flights || !payload.servicesIncluded.flights.length))
      ) {
        toast({
          variant: 'error',
          description: 'Required data is missing for this offer type.'
        });
        return;
      }

      await updateOffer({ id: offerId, data: payload });
      router.push(`/${locale}/panel/offers/${offerId}`);
    } catch (error: any) {
      console.error('Error updating offer:', error);
      toast({ variant: 'error', description: error?.message || 'Error updating offer.' });
    }
  };

  useEffect(() => {
    const subscription = form.watch((values) => {
      if (values.fromCode && values.toCode && values.fromCode === values.toCode) {
        form.setError('toCode', {
          type: 'manual',
          message: 'Destination cannot be same as origin',
        });
      }
      else {
        form.clearErrors('toCode');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isDepartureModalOpen) {
      departureAmadeusSearch();
    }
  }, [isDepartureModalOpen]);

  useEffect(() => {
    if (isReturnModalOpen) {
      returnAmadeusSearch();
    }
  }, [isReturnModalOpen]);




  const handleSearchHotels = useCallback(
    async (searchQuery?: string, page: number = 1) => {
      const startDate = form.watch('startDate');
      const endDate = form.watch('endDate');
      const toCity = form.watch('toCode');

      if (!startDate || !endDate || !toCity) {
        toast({ variant: 'error', description: 'Please fill all fields.' });
        return null;
      }

      const finalQuery = searchQuery || toCity; /* "City + searchTerm" already handled in HotelDrawer */
      const payload = {
        searchQuery: finalQuery,
        arrival_date: dateFormatter(new Date(startDate)),
        departure_date: dateFormatter(new Date(endDate)),
        page
      };

      try {
        const res = await searchHotels(payload);
        const hotelsArr = Array.isArray(res) ? res : res ? [res] : [];
        setSearchedHotels(hotelsArr);
        return hotelsArr;
      } catch (err: any) {
        if (err?.response?.status !== 404)
          toast({ variant: 'error', description: 'Error searching hotels' });
        return null;
      }
    },
    [form, searchHotels]
  );

  /** when a hotel (and room) is chosen in the drawer */
  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;
    setSelectedHotel(hotel);

    // Only set the hotel ID in the form data
    form.setValue('servicesIncluded.hotel.data', hotel.id);

    // Set room details if available
    if (hotel.roomDetails) {
      form.setValue('servicesIncluded.hotel.roomDetails', hotel.roomDetails);
    }

    // Log for debugging
    console.log('Hotel selected, ID set in form:', hotel.id);
  }, [form]);

  if (!offer) {
    return <div>Loading...</div>;
  }

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={(e) => {
            console.log('Native form onSubmit triggered');
            // Don't prevent default, let the form.handleSubmit handle it
            return form.handleSubmit(onSubmit)(e);
          }}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('pages.offer.edit_offer')}</div>
            <div className="flex gap-3">
              <Button variant="outline" type="button" onClick={() => router.push(`/${locale}/panel/offers/${offer.id}`)}>
                {t('common.buttons.cancel')}
              </Button>
              <Button type="submit" onClick={() => {
                console.log('Manually triggering submit');
                console.log('Form errors:', form.formState.errors);

                // Check if the form is valid before submission
                if (Object.keys(form.formState.errors).length > 0) {
                  console.log('Form has validation errors!', form);
                  // Show all errors in toast for debugging
                  const errorMessages = Object.entries(form.formState.errors)
                    .map(([key, value]) => {
                      const errorObj = value as { message?: string };
                      return `${key}: ${errorObj?.message || 'Unknown error'}`;
                    })
                    .join(', ');
                  toast({
                    variant: 'error',
                    description: `Form has errors: ${errorMessages}`
                  });
                }

                form.handleSubmit(onSubmit)();
              }}>
                <Check />
                {t('common.buttons.save')}
              </Button>

            </div>
          </div>

          {/* Offer Name */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.offer_name')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.offer_name')}
                  placeholder=" "
                  form={form}
                  name="name"
                  locale={locale}
                />
              </div>
            </div>
          </div>

          {/* Offer Price */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.offer_price')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.adult_price')}
                  placeholder=" "
                  form={form}
                  name="price.adult"
                  locale={locale}
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.children_price')}
                  placeholder=" "
                  form={form}
                  name="price.children"
                  locale={locale}
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.infant_price')}
                  placeholder=" "
                  form={form}
                  name="price.infant"
                  locale={locale}
                />
              </div>
            </div>
          </div>

          {/* Agency (only if admin) */}
          {role === 'admin' && (
            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.agency')}
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <SelectOption
                    form={form}
                    name="agency"
                    label={t('components.table.fields.agency')}
                    options={agencies?.data || []}
                    displayValue={agency =>
                      agency
                        ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={agency?.avatar?.filePath || '/images/no-image-placeholder.jpg'}
                              alt={agency.agencyName || 'Agency'}
                              className="size-8 rounded-full border"
                            />
                            <div>
                              <p className="font-medium">{agency.agencyName || 'Unknown'}</p>
                            </div>
                          </div>
                        )
                        : null}
                    valueKey="id"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Category */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.category')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/4">
                <SelectOption
                  form={form}
                  name="category"
                  label="Category"
                  options={categories}
                  displayValue={cat => (locale === 'ar' ? cat.nameAr : cat.nameEn)}
                  valueKey="id"
                  placeholder="Select a category"
                />
              </div>
            </div>
          </div>

          {/* Destination */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.travel_destination')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/4">
                <DestinationSelect
                  form={form}
                  name="fromCode"
                  cities={cities?.from || []}
                  locale={locale}
                  getCities={(search: string) => getCities('from', search)}
                  label={t('components.table.fields.from_where')}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <DestinationSelect
                  form={form}
                  name="toCode"
                  cities={cities?.to?.filter(city => city.id !== form.watch('fromCode')) || []}
                  locale={locale}
                  getCities={(search: string) => getCities('to', search)}
                  label={t('components.table.fields.to_where')}
                />
              </div>
            </div>
          </div>

          {/* Travel Dates */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.travel_date')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/4">
                <DatePickerField
                  label={t('components.table.fields.start_date')}
                  name="startDate"
                  form={form}
                  locale={locale}
                  minDate={new Date()}
                  // maxDate={form.watch('endDate') ? new Date(form.watch('endDate')) : undefined}
                  onChange={() => form.trigger('endDate')}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <DatePickerField
                  label={t('components.table.fields.end_date')}
                  name="endDate"
                  form={form}
                  locale={locale}
                  minDate={form.watch('startDate') ? new Date(form.watch('startDate')) : new Date()}
                  onChange={() => form.trigger('endDate')}
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.images')}
            </div>
            <div className="mb-4  w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              Formats: PNG, JPG, JPEG • Max size: 2MB
            </div>
            <ImageUploadSection
              images={images}
              loading={uploadLoading}
              onUpload={uploadFile}
              onContainerClick={handleContainerClick}
              fileInputRef={fileInputRef}
              onDelete={handleDelete}
            />
          </div>

          {/* Package Type */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.package_type')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/4">
                <SelectOption
                  form={form}
                  name="offerType"
                  label={t('components.table.fields.type_of_package')}
                  options={packageOptions}
                  displayValue={option => option.label}
                  valueKey="value"
                />
              </div>
            </div>
          </div>

          {/* Hotel Section */}

          {(form.watch('offerType') === 'hotelOnly' ||
            form.watch('offerType') === 'fullPackage') &&
            form.watch('fromCode') &&
            form.watch('toCode') && (
              <div className="w-full lg:w-1/2">
                <HotelSection
                  title={t('components.table.fields.hotel')}
                  isOpen={isHotelModalOpen}
                  setIsOpen={setIsHotelModalOpen}
                  selectedHotel={selectedHotel}
                  onHotelSelect={handleHotelSelection}
                  hotels={searchedHotels}
                  isLoading={isHotelSearchLoading}
                  handleSearch={handleSearchHotels}
                  locale={locale}
                  startDate={form.watch('startDate')}
                  endDate={form.watch('endDate')}
                  fromCity={cities?.from?.find(c => c.code === form.watch('fromCode'))?.label}
                  toCity={cities?.to?.find(c => c.code === form.watch('toCode'))?.label}
                />
              </div>
            )}

          {/* Flight Section */}
          {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && form.watch('fromCode') && form.watch('toCode') && (
            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.flight')}
              </div>

              {/* Existing flights */}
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
                  isOpen={isFlightModalOpen}
                  onClose={() => setIsFlightModalOpen(false)}
                  title={t('components.table.fields.flight')}
                  locale={locale}
                  position={locale === 'ar' ? 'left' : 'right'}
                  flights={amadeusFlights}
                  flightLoading={flightLoading}
                  onFlightSelect={handleFlightSave}
                  initialClass={flights[editingFlightIndex]?.class || 'economic'}
                  initialLuggage={flights[editingFlightIndex]?.luggage ||
                    (flights[editingFlightIndex]?.segments && flights[editingFlightIndex]?.segments[0]?.luggageKG) || 0}
                  initialSelectedFlight={flights[editingFlightIndex]}
                />
              )}

              {/* new flight */}
              {form.watch('offerType') !== 'hotelOnly' && (
                <div className="w-full lg:w-1/2">
                  {/* Show Departure Flight Section if there's no departure flight */}
                  {!flights?.some(flight => flight.flightType === 'departure') && (
                    <FlightSection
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

                  {/* Divider (only if both sections exist) */}
                  {!flights?.some(flight => flight.flightType === 'departure')
                    && !flights?.some(flight => flight.flightType === 'inbound') && (
                      <div className="my-3 h-px w-full bg-[#497D83]"></div>
                    )}
                  {/* Show Return Flight Section if there's no return flight */}
                  {!flights?.some(flight => flight.flightType === 'inbound') && (
                    <FlightSection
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
          )}
        </form>
      </Form>
    </div>
  );
}