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
// function getDefaultFormValues(offer: any): any {
//   if (!offer) return {};

//   // Helper to clean an ID (remove any extra quotes)
//   const cleanId = (value: any): string => {
//     if (!value) return '';

//     // If it's already a string, check for quotes to clean
//     if (typeof value === 'string') {
//       return value.replace(/^"(.*)"$/, '$1');
//     }

//     // If it's an object with an id property
//     if (typeof value === 'object' && value.id) {
//       // Get the id and remove any extra quotes
//       let id = value.id;
//       if (typeof id === 'string') {
//         id = id.replace(/^"(.*)"$/, '$1');
//       }
//       return id;
//     }

//     return '';
//   };

//   return {
//     endDate: offer?.endDate,
//     name: offer?.name,
//     price: {
//       adult: offer?.price.adult,
//       children: offer?.price.children,
//       infant: offer?.price.infant,
//     },
//     status: offer?.status,
//     from: cleanId(offer?.from),
//     to: cleanId(offer?.to),
//     fromCode: offer?.from?.code,
//     toCode: offer?.to?.code,
//     startDate: offer?.startDate,
//     agency: cleanId(offer?.agency),
//     category: cleanId(offer?.category),
//     offerType: offer?.offerType,
//     servicesIncluded: {
//       flights: offer?.servicesIncluded?.flights?.map((flight: any) => {
//         // Create a new flight object with processed segments
//         return {
//           id: cleanId(flight) || undefined,
//           flightId: cleanId(flight) || undefined,
//           class: flight.class || undefined,
//           carryOnIncluded: flight.carryOnIncluded,
//           baggageIncluded: flight.baggageIncluded,
//           nonExchangeable: flight.nonExchangeable,
//           nonRefundable: flight.nonRefundable,
//           flightType: flight.flightType || '',
//           segments: flight.segments?.map((segment: any) => {
//             // Process each segment to ensure city data is an object with label
//             return {
//               segmentNumber: segment.segmentNumber || undefined,
//               flightNumber: segment.flightNumber || undefined,
//               airline: cleanId(segment.airline) || '',
//               luggageKG: segment.luggageKG,
//               from: {
//                 date: segment.from?.date || '',
//                 hour: segment.from?.hour || '',
//                 city: typeof segment.from?.city === 'string' ?
//                   // If city is a string (ID), create an object with label from offer's from city
//                   {
//                     id: cleanId(segment.from.city),
//                     label: offer?.from?.label || 'Unknown',
//                     labelAr: offer?.from?.labelAr || 'غير معروف',
//                     code: offer?.from?.code || '',
//                   } :
//                   // Otherwise use the existing city object but with cleaned ID
//                   segment.from?.city ?
//                     {
//                       ...segment.from.city,
//                       id: cleanId(segment.from.city)
//                     } : '',
//               },
//               to: {
//                 date: segment.to?.date || '',
//                 hour: segment.to?.hour || '',
//                 city: typeof segment.to?.city === 'string' ?
//                   // If city is a string (ID), create an object with label from offer's to city
//                   {
//                     id: cleanId(segment.to.city),
//                     label: offer?.to?.label || 'Unknown',
//                     labelAr: offer?.to?.labelAr || 'غير معروف',
//                     code: offer?.to?.code || '',
//                   } :
//                   // Otherwise use the existing city object but with cleaned ID
//                   segment.to?.city ?
//                     {
//                       ...segment.to.city,
//                       id: cleanId(segment.to.city)
//                     } : '',
//               },
//               departureTime: undefined,
//               arrivalTime: undefined,
//               durationMinutes: segment.durationMinutes || undefined,
//               class: segment.class || '',
//             };
//           }),
//         };
//       }),
//       hotel: {
//         data: cleanId(offer?.servicesIncluded?.hotel?.data),
//         room: offer?.servicesIncluded?.hotel?.room
//       },
//     },
//   };
// }

// Define types for flights and segments to avoid 'any' types
// interface FlightSegment {
//   segmentNumber?: number;
//   flightNumber?: string;
//   airline?: string;
//   luggageKG?: number;
//   from?: {
//     airport?: string | null;
//     city?: string;
//     date?: string;
//     hour?: string;
//   };
//   to?: {
//     airport?: string | null;
//     city?: string;
//     date?: string;
//     hour?: string;
//   };
//   departureTime?: string;
//   arrivalTime?: string;
//   durationMinutes?: number;
//   class?: string;
// }

// interface Flight {
//   id?: string;
//   flightId?: string;
//   flightType: string;
//   flightNumber?: string;
//   segments?: FlightSegment[];
//   class?: string;
//   baggage?: number;
//   carryOnIncluded?: boolean;
//   baggageIncluded?: boolean;
//   nonExchangeable?: boolean;
//   nonRefundable?: boolean;
// }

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

  // Utility function to extract clean ID values without extra quotes
  const extractCleanId = (obj: any): string => {
    if (!obj) return '';

    // If it's already a string, clean any quotes and backslashes
    if (typeof obj === 'string') {
      // Remove any nested quotes and backslashes
      return obj.replace(/^"(.*)"$/, '$1').replace(/\\/g, '');
    }

    // If it's an object with an id property
    if (typeof obj === 'object' && obj.id) {
      // Get the id and remove any extra quotes and backslashes
      let id = obj.id;
      if (typeof id === 'string') {
        // Remove any double quotes and backslashes if present
        return id.replace(/^"(.*)"$/, '$1').replace(/\\/g, '');
      }
      return id.toString();
    }

    return '';
  };

  const [role, setRole] = useState<string | null>(null);
  const t = useTranslations('translations');

  const [images, setImages] = useState<string[]>(offer?.images ?? []);
  const [imagesId, setImagesId] = useState<string[]>(offer?.imagesId ?? []);
  // const [flights, setFlights] = useState<any[]>([]);
  const flights = offer?.servicesIncluded?.flights || [];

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

  // Add a state to track initial form loading
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    getCategories();

    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
  }, []);

  // Add a useEffect to update flights when offer data is loaded
  useEffect(() => {
    console.log('offer', imagesId);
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
      // setFlights(offer.servicesIncluded.flights);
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
    defaultValues: {
      name: offer?.name || "",
      price: {
        adult: offer?.price?.adult,
        children: offer?.price?.children,
        infant: offer?.price?.infant,
      },
      status: offer?.status,
      from: offer?.from?.id,
      to: offer?.to?.id,
      fromCode: offer?.from?.code,
      toCode: offer?.to?.code,
      startDate: offer?.startDate,
      endDate: offer?.endDate,
      agency: offer?.agency.id,
      category: offer?.category.id,
      offerType: offer?.offerType,
      servicesIncluded: {
        flights: offer?.servicesIncluded?.flights?.map((flight) => ({
          id: flight?.id || undefined,
          flightId: flight?.id || undefined,
          class: flight?.class || undefined,
          carryOnIncluded: flight?.carryOnIncluded,
          baggageIncluded: flight?.baggageIncluded,
          nonExchangeable: flight?.nonExchangeable,
          nonRefundable: flight?.nonRefundable,
          flightType: flight.flightType || "",
          luggage: flight?.segments?.[0]?.luggageKG || 0,
          segments: flight.segments?.map((segment) => ({
            segmentNumber: segment.segmentNumber || undefined,
            flightNumber: segment.flightNumber || undefined,
            airline: segment.airline?.id || "",
            luggageKG: segment.luggageKG ? Number(segment.luggageKG) : 0,
            from: {
              date: segment.from?.date || "",
              hour: segment.from?.hour || "",
              city: segment.from?.city?.id || "",
            },
            to: {
              date: segment.to?.date || "",
              hour: segment.to?.hour || "",
              city: segment.to?.city?.id || "",
            },
            departureTime: undefined,
            arrivalTime: undefined,
            durationMinutes: segment.durationMinutes || undefined,
            class: segment.class || "",
          })),
        })),
        hotel: {
          data: offer?.servicesIncluded?.hotel?.data?.id,
        },
      },
    },
  });

  useEffect(() => {
    if (offer) {
      console.log('offer', offer);
      // First initialize selectedHotel if it exists in the offer
      if (offer?.servicesIncluded?.hotel?.data && !selectedHotel) {
        // For initial render, set selectedHotel directly from offer data
        setSelectedHotel({
          ...offer.servicesIncluded.hotel.data,
          room: offer.servicesIncluded.hotel.room
        });
      }

      // Get current form values to preserve any unsaved changes
      const currentValues = form.getValues();

      // Only reset the form if we have offer data
      if (offer?.from?.code && offer?.to?.code) {
        form.reset({
          // Keep existing form values for fields the user might have changed
          ...currentValues,
          // Only update the offer data that's needed but don't override user changes
          name: currentValues.name || offer?.name || "",
          price: {
            adult: currentValues.price?.adult || offer?.price?.adult,
            children: currentValues.price?.children || offer?.price?.children,
            infant: currentValues.price?.infant || offer?.price?.infant,
          },
          status: currentValues.status || offer?.status,
          from: currentValues.from || offer?.from?.id,
          to: currentValues.to || offer?.to?.id,
          fromCode: currentValues.fromCode || offer?.from?.code,
          toCode: currentValues.toCode || offer?.to?.code,
          startDate: currentValues.startDate || offer?.startDate,
          endDate: currentValues.endDate || offer?.endDate,
          agency: currentValues.agency || offer?.agency.id,
          category: currentValues.category || offer?.category.id,
          offerType: currentValues.offerType || offer?.offerType,
          servicesIncluded: {
            flights: offer?.servicesIncluded?.flights?.map((flight) => ({
              id: flight?.id || undefined,
              flightId: flight?.id || undefined,
              class: flight?.class || undefined,
              carryOnIncluded: flight?.carryOnIncluded,
              baggageIncluded: flight?.baggageIncluded,
              nonExchangeable: flight?.nonExchangeable,
              nonRefundable: flight?.nonRefundable,
              flightType: flight.flightType || "",
              luggage: flight?.segments?.[0]?.luggageKG || 0,
              segments: flight.segments?.map((segment) => ({
                segmentNumber: segment.segmentNumber || undefined,
                flightNumber: segment.flightNumber || undefined,
                airline: segment.airline?.id || "",
                luggageKG: segment.luggageKG ? Number(segment.luggageKG) : 0,
                from: {
                  date: segment.from?.date || "",
                  hour: segment.from?.hour || "",
                  city: segment.from?.city?.id || "",
                },
                to: {
                  date: segment.to?.date || "",
                  hour: segment.to?.hour || "",
                  city: segment.to?.city?.id || "",
                },
                departureTime: undefined,
                arrivalTime: undefined,
                durationMinutes: segment.durationMinutes || undefined,
                class: segment.class || "",
              })),
            })),
            hotel: {
              data: currentValues.servicesIncluded?.hotel?.data || offer?.servicesIncluded?.hotel?.data?.id,
              room: currentValues.servicesIncluded?.hotel?.room || offer?.servicesIncluded?.hotel?.room,
            },
          },
        });
      }

      // Initialize the previous hotel values reference
      previousHotelValuesRef.current = {
        toCode: offer?.to?.code || '',
        startDate: offer?.startDate || null,
        endDate: offer?.endDate || null
      };

      // Update the previous values reference
      previousValuesRef.current = {
        toCode: offer?.to?.code,
        originalToCode: offer?.to?.code, // Store the original destination code
        offerType: offer?.offerType, // Store the offer type
      };

      // Mark that initial load is complete
      setIsInitialLoad(false);
    }
  }, [offer, selectedHotel]);

  const handleEditFlight = async (index: number) => {
    setEditingFlightIndex(index);
    setIsFlightModalOpen(true);

    // Ensure the flight to edit has baggage value and class set correctly
    if (flights[index]) {
      // If the flight has segments with luggageKG value, use that
      const luggage = flights[index]?.segments?.[0]?.luggageKG ?? 0;

      // Create a new flight object with the updated luggage value
      flights[index] = {
        ...flights[index],
        luggage
      } as any; // Use type assertion to avoid TypeScript error
      if (flights[index]) {
        flights[index].class = flights[index].class || 'economic';
      }
    }

    // Use a unique identifier that combines the flight index and a timestamp
    // This ensures that each edit action is considered unique
    const uniqueIdentifier = `${index}_${Date.now()}`;
    setLastAmadeusData(uniqueIdentifier);

    // Then trigger the Amadeus search with the flight type
    if (flights && flights[index]) {
      try {
        // Always call amadeusSearch with the flight type to ensure the API call happens
        await amadeusSearch(flights[index]?.flightType);
      } catch (error) {
        console.error("Error fetching flights:", error);
        toast({
          variant: "error",
          description: "Error fetching flight data. Please try again.",
        });
      }
    }
  };

  const amadeusSearch = async (flightType: string = 'departure') => {
    // Generate a unique ID for this search operation
    const searchOperation = `${flightType}_${Date.now()}`;

    // Only skip if the exact same operation was performed
    if (lastAmadeusData === searchOperation) {
      return;
    }

    // Update the last amadeus data identifier
    setLastAmadeusData(searchOperation);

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

    console.log('Calling Amadeus API with params:', params);
    await getFlights(new URLSearchParams(params).toString());
  };

  const handleFlightSave = async (updatedFlight: any) => {
    try {
      delete updatedFlight.id;
      if (editingFlightIndex !== null && flights.length > 0 && flights[editingFlightIndex] && flights[editingFlightIndex]?.id) {
        // Get luggage value from updatedFlight to apply to all segments
        const luggageValue = updatedFlight?.luggage || 0;

        const mapSegmentsForSave = (segments: any[]) =>
          segments.map((segment: any, index: number) => ({
            segmentNumber: index + 1,
            flightNumber: segment.flightNumber || '',
            airline: extractCleanId(segment?.airline),
            luggageKG: luggageValue,
            from: {
              airport: segment?.from?.airport?.id || null,
              city: extractCleanId(segment?.from?.city),
              date: segment?.from?.date || '',
              hour: segment?.from?.hour || '',
            },
            to: {
              airport: segment?.to?.airport?.id || null,
              city: extractCleanId(segment?.to?.city),
              date: segment?.to?.date || '',
              hour: segment?.to?.hour || '',
            },
            durationMinutes: segment.durationMinutes || 0,
            class: updatedFlight?.class || 'economic',
          }));

        // Update only the departure flight
        const flightData = {
          flightType: flights[editingFlightIndex]?.flightType,
          flightNumber: updatedFlight?.flightNumber || '',
          segments: mapSegmentsForSave(updatedFlight?.segments || []),
          class: updatedFlight?.class || 'economic',
          baggage: updatedFlight?.luggage || 0,
        };

        // Final safety check before sending to API
        if (flightData.segments) {
          flightData.segments.forEach(segment => {
            // Ensure city values are strings, not objects
            if (segment.from?.city && typeof segment.from.city === 'object') {
              segment.from.city = extractCleanId(segment.from.city);
            }
            if (segment.to?.city && typeof segment.to.city === 'object') {
              segment.to.city = extractCleanId(segment.to.city);
            }
          });
        }

        // Update the form state immediately for better UI responsiveness
        const currentFlights = [...(form.getValues('servicesIncluded.flights') || [])];

        // Find and update the specific flight
        if (currentFlights[editingFlightIndex]) {
          currentFlights[editingFlightIndex] = {
            ...currentFlights[editingFlightIndex],
            ...flightData,
            id: flights[editingFlightIndex]?.id // Preserve the flight ID
          };

          // Update only the flights array in the form
          form.setValue('servicesIncluded.flights', currentFlights);
        }

        // Then make the API call
        await updateFlight(flights[editingFlightIndex].id, flightData);

        // Only refresh flight data
        await refetchOffer();
      }
    } catch (error) {
      console.error('Error saving flight:', error);
      toast({
        variant: 'error',
        description: 'Error saving flight. Please try again.',
      });
    } finally {
      setEditingFlightIndex(null);
      setIsFlightModalOpen(false);
    }
  };

  const mapSegments = (segments: any[]) => {
    return segments.map((segment: any, index: number) => ({
      segmentNumber: index + 1,
      flightNumber: segment.flightNumber || '',
      airline: segment?.airline?.id || '',
      luggageKG: segment.luggageKG ? Number(segment.luggageKG) : 0,
      from: {
        airport: segment?.from?.airport?.id || null,
        city: segment?.from?.city?.id || '',
        date: segment?.from?.date || '',
        hour: segment?.from?.hour || '',
      },
      to: {
        airport: segment?.to?.airport?.id || null,
        city: segment?.to?.city?.id || '',
        date: segment?.to?.date || '',
        hour: segment?.to?.hour || '',
      },
      durationMinutes: segment.durationMinutes || 0,
      class: segment?.class || '',
    }));
  };

  const handleFlightSelection = (selectedFlight: any, flightType: string) => {
    if (!selectedFlight) {
      return;
    }

    const existingFlights = form.getValues('servicesIncluded.flights') || [];

    // Update only the selected flight type (departure or return)
    const updatedFlights = existingFlights.map(flight =>
      flight.flightType === flightType
        ? {
          flightType,
          flightNumber: selectedFlight?.flightNumber || '',
          segments: mapSegments(selectedFlight?.segments || []),
          class: selectedFlight?.class || 'Economic',
          luggage: selectedFlight?.luggage || 0,
        }
        : flight,
    );

    // If no previous flight of this type existed, add the new one
    if (!existingFlights.some(f => f.flightType === flightType)) {
      updatedFlights.push({
        flightType,
        flightNumber: selectedFlight?.flightNumber || '',
        segments: mapSegments(selectedFlight?.segments || []),
        class: selectedFlight?.class || 'Economic',
        luggage: selectedFlight?.luggage || 0,
      });
    }

    // Update form value
    form.setValue('servicesIncluded.flights', updatedFlights);

    // Update UI state
    if (flightType === 'departure') {
      setSelectedDepartureFlight(selectedFlight);
    } else {
      setSelectedReturnFlight(selectedFlight);
    }
  };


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

  // Use a ref to store previous values for hotel tracking
  const previousHotelValuesRef = useRef({
    toCode: offer?.to?.code || '',
    startDate: offer?.startDate || null,
    endDate: offer?.endDate || null
  });

  // Use a ref to store previous values for toCode tracking
  const previousValuesRef = useRef({
    toCode: offer?.to?.code,
    originalToCode: offer?.to?.code, // Store the original destination code
    offerType: offer?.offerType, // Store the offer type
  });

  // Add a state to track if hotel selection has been reset
  const [hotelSelectionReset, setHotelSelectionReset] = useState(false);

  const fromCityWatch: string = form.watch('fromCode');
  const toCityWatch: string = form.watch('toCode');
  const startDateWatch: Date | null = form.watch('startDate');
  const endDateWatch: Date | null = form.watch('endDate');
  const offerTypeWatch: string = form.watch('offerType');

  // Add effect to monitor changes to cities and dates for flight handling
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
    const fromChanged = fromCode !== fromCityWatch;
    const toChanged = toCode !== toCityWatch;
    const startDateChanged = startDate !== startDateWatch;
    const endDateChanged = endDate !== endDateWatch;

    // If "from" or "to" changes, remove all flights
    if (fromChanged || toChanged) {
      // Clear flights from form
      form.setValue('servicesIncluded.flights', []);

      // Clear flights from UI state
      setSelectedDepartureFlight(null);
      setSelectedReturnFlight(null);

      // Clear flights from local state
      flights.length = 0;

      toast({ variant: 'error', description: 'From/To changed, all flights removed!' });
    }
    // If only "startDate" changed, remove only departure flight
    else if (startDateChanged && !endDateChanged) {
      if (hasDepartureFlight) {
        const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'departure');
        form.setValue('servicesIncluded.flights', updatedFlights);
        setSelectedDepartureFlight(null);
        // Remove departure flight from local state
        const departureIndex = flights.findIndex((f: any) => f.flightType === 'departure');
        if (departureIndex !== -1) {
          flights.splice(departureIndex, 1);
        }
        toast({ variant: 'error', description: 'Start date changed, departure flight removed!' });
      }
    }
    // If only "endDate" changed, remove only return flight
    else if (!startDateChanged && endDateChanged) {
      if (hasReturnFlight) {
        const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'inbound');
        form.setValue('servicesIncluded.flights', updatedFlights);
        setSelectedReturnFlight(null);
        // Remove return flight from local state
        const returnIndex = flights.findIndex((f: any) => f.flightType === 'inbound');
        if (returnIndex !== -1) {
          flights.splice(returnIndex, 1);
        }
        toast({ variant: 'error', description: 'End date changed, return flight removed!' });
      }
    }
    // If both "startDate" and "endDate" changed, remove both flights
    else if (startDateChanged && endDateChanged) {
      form.setValue('servicesIncluded.flights', []);
      setSelectedDepartureFlight(null);
      setSelectedReturnFlight(null);
      // Clear all flights from local state
      flights.length = 0;
      toast({ variant: 'error', description: 'Start and End dates changed, all flights removed!' });
    }

    // Update previous values
    previousValuesRefFlight.current = {
      fromCode: fromCityWatch,
      toCode: toCityWatch,
      startDate: startDateWatch,
      endDate: endDateWatch,
    };
  }, [fromCityWatch, toCityWatch, startDateWatch, endDateWatch, offerTypeWatch, form, toast, flights]);

  // Add effect to monitor changes to destination city and dates
  useEffect(() => {
    const toCodeCurrent = form.watch("toCode");
    const toCodePrevious = previousValuesRef.current.toCode;
    const offerType = form.watch("offerType");

    // Skip if we're still in initial loading phase
    if (isInitialLoad) {
      return;
    }

    // Check if destination has changed and offer type is hotel-related
    if (toCodePrevious && toCodePrevious !== toCodeCurrent && toCodeCurrent &&
      (offerType === 'hotelOnly' || offerType === 'fullPackage')) {
      // Clear hotel data
      form.setValue('servicesIncluded.hotel', {
        data: undefined,
        room: undefined
      });
      setSelectedHotel(null);
      setSearchedHotels([]);
      setHotelSelectionReset(true);
      // Reset searchIdRef to ensure a new search will be triggered when modal opens
      searchIdRef.current = null;
      toast({ variant: 'error', description: 'Destination changed! Please select a new hotel.' });
    }

    // Always update the current toCode reference
    previousValuesRef.current.toCode = toCodeCurrent;
  }, [form.watch('toCode'), isInitialLoad, form, toast]);

  // Add effect to monitor changes to dates for hotel data
  useEffect(() => {
    const offerType = form.watch("offerType");
    const startDate = form.watch("startDate");
    const endDate = form.watch("endDate");

    // Skip if we're still in initial loading phase
    if (isInitialLoad) {
      return;
    }

    // Check if dates have changed
    const startDateChanged = startDate !== previousHotelValuesRef.current.startDate;
    const endDateChanged = endDate !== previousHotelValuesRef.current.endDate;

    // If either date has changed and offer type is hotel-related
    if ((startDateChanged || endDateChanged) && (offerType === 'hotelOnly' || offerType === 'fullPackage')) {
      // Clear hotel data
      form.setValue('servicesIncluded.hotel', {
        data: undefined,
        room: undefined
      });
      setSelectedHotel(null);
      setSearchedHotels([]);
      setHotelSelectionReset(true);
      // Reset searchIdRef to ensure a new search will be triggered when modal opens
      searchIdRef.current = null;
      toast({ variant: 'error', description: 'Dates changed! Please select a new hotel.' });
    }

    // Update previous values
    previousHotelValuesRef.current = {
      toCode: form.watch("toCode"),
      startDate,
      endDate
    };
  }, [form.watch('startDate'), form.watch('endDate'), isInitialLoad, form, toast]);

  // Add effect to monitor changes to offer type
  useEffect(() => {
    const offerType = form.watch("offerType");
    const previousOfferType = previousValuesRef.current.offerType;

    // Skip if we're still in initial loading phase
    if (isInitialLoad) {
      return;
    }

    // If offer type changes to non-hotel type, clear hotel data
    if (previousOfferType && previousOfferType !== offerType &&
      (previousOfferType === 'hotelOnly' || previousOfferType === 'fullPackage') &&
      (offerType !== 'hotelOnly' && offerType !== 'fullPackage')) {
      // Clear hotel data
      form.setValue('servicesIncluded.hotel', {
        data: undefined,
        room: undefined
      });
      setSelectedHotel(null);
      setSearchedHotels([]);
      setHotelSelectionReset(true);
      // Reset searchIdRef to ensure a new search will be triggered when modal opens
      searchIdRef.current = null;
    }

    // Update previous offer type
    previousValuesRef.current.offerType = offerType;
  }, [form.watch('offerType'), isInitialLoad, form]);

  // Add effect to trigger hotel search when modal opens after reset
  useEffect(() => {
    if (isHotelModalOpen && hotelSelectionReset) {
      // Reset the flag
      setHotelSelectionReset(false);

      // Auto-trigger search with destination city
      const toCity = form.watch('toCode');
      if (toCity) {
        handleSearchHotels(toCity);
      }
    }
  }, [isHotelModalOpen, hotelSelectionReset]);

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
    const fromChanged = fromCode !== fromCityWatch;
    const toChanged = toCode !== toCityWatch;
    const startDateChanged = startDate !== startDateWatch;
    const endDateChanged = endDate !== endDateWatch;

    // If "from" or "to" changes, remove all flights
    if (fromChanged || toChanged) {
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
        form.setValue('servicesIncluded.flights', updatedFlights);
        // Reset selected return flight in UI
        setSelectedReturnFlight(null);
        toast({ variant: 'error', description: 'End date changed, return flight removed!' });
      }
    }
    // If both "startDate" and "endDate" changed, remove both flights
    else if (startDateChanged && endDateChanged) {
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
  }, [fromCityWatch, toCityWatch, startDateWatch, endDateWatch, offerTypeWatch, form, toast]);


  // Add validation before submission
  const validateBeforeSubmit = () => {
    const offerType = form.getValues('offerType');
    const servicesIncluded = form.getValues('servicesIncluded') || { hotel: { data: null }, flights: [] };
    const hotel = servicesIncluded?.hotel?.data;
    const flights = servicesIncluded.flights || [];

    // Hotel validation for hotel-only
    if (offerType === 'hotelOnly') {
      if (!hotel) {
        toast({
          variant: "error",
          description: "Hotel is required for hotel-only offers",
        });
        return false;
      }

      // Hotel-only offers should not have flight data
      if (flights && flights.length > 0) {
        toast({
          variant: "error",
          description: "Hotel-only offers should not include flight data",
        });
        return false;
      }
    }

    // Flight validation for flight-only
    if (offerType === 'flightOnly') {
      // Validate at least one flight exists
      if (!flights.length || !flights[0]) {
        toast({
          variant: "error",
          description: "At least one flight is required for flight-only offers",
        });
        return false;
      }

      // Flight-only offers should not have hotel data
      if (hotel) {
        toast({
          variant: "error",
          description: "Flight-only offers should not include hotel data",
        });
        return false;
      }
    }

    // Full package validation
    if (offerType === 'fullPackage') {
      // Validate hotel exists
      if (!hotel) {
        toast({
          variant: "error",
          description: "Hotel is required for full package offers",
        });
        return false;
      }

      // Validate at least one flight exists
      if (!flights.length || !flights[0]) {
        toast({
          variant: "error",
          description: "At least one flight is required for full package offers",
        });
        return false;
      }
    }

    return true;
  };


  const onSubmit = async (data: any) => {
    // Run additional validations
    if (!validateBeforeSubmit()) {
      return;
    }

    const { offerType, servicesIncluded } = data;

    // Clean up payload based on offer type
    if (offerType === "flightOnly") {
      delete servicesIncluded.hotel;
    } else if (offerType === "hotelOnly") {
      delete servicesIncluded.flights;
    }


    const updatedServicesIncluded = {
      ...servicesIncluded,
      flights: servicesIncluded?.flights?.map((f: any) => f.id),
    };

    const { ...rest } = {
      ...data,
      servicesIncluded: updatedServicesIncluded,
    };

    const payload = {
      ...rest,
    };
    await updateOffer({ id: offer?.id, data: payload });

    router.push(`/${locale}/panel/offers/${offerId}`);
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

  // Add searchIdRef for tracking hotel searches near other refs
  const searchIdRef = useRef<string | null>(null);


  // Improved hotel search function with better logging
  const handleSearchHotels = useCallback(async (searchQuery?: string, page: number = 1) => {
    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');
    const toCity = form.watch('toCode');

    if (!startDate || !endDate) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return null;
    }

    if (!toCity) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return null;
    }

    // Default to city label if no search query provided
    const cityLabel = toCity;

    // Use the search query as provided - the format is already handled in HotelDrawer
    // Format expected: "City label + search term" or just the city name
    const finalSearchQuery = searchQuery || cityLabel;

    const payload = {
      searchQuery: finalSearchQuery,
      arrival_date: dateFormatter(new Date(startDate)),
      departure_date: dateFormatter(new Date(endDate)),
      page
    };

    try {
      const response = await searchHotels(payload);
      console.log('Search hotels response:', response);

      // Process and store the response
      let hotelsData = [];
      if (response && typeof response === 'object') {
        if ('data' in response && Array.isArray(response.data)) {
          hotelsData = response.data;
        } else if (!Array.isArray(response)) {
          // Single hotel object case
          hotelsData = [response];
        } else {
          hotelsData = response;
        }
      }

      setSearchedHotels(hotelsData);
      return hotelsData;
    } catch (error: any) {
      console.error('Error searching hotels:', error);
      // Don't show toast if it's a 404 error
      if (error?.response?.status !== 404) {
        toast({
          variant: 'error',
          description: 'Error searching hotels',
        });
      }
      return null;
    }
  }, [form, searchHotels, toast, t]);
  /** when a hotel (and room) is chosen in the drawer */
  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;

    console.log('Hotel selected:', hotel);
    setSelectedHotel(hotel);

    // Only set the hotel ID in the form data
    form.setValue('servicesIncluded.hotel.data', hotel.id);

    // Set room details if available
    if (hotel.roomDetails) {
      form.setValue('servicesIncluded.hotel.room', hotel.roomDetails);
    }

    // Log for debugging
    console.log('Hotel selected, ID set in form:', hotel.id);
  }, [form]);

  // When opening hotel drawer, ensure auto-search if needed
  useEffect(() => {
    if (isHotelModalOpen && (hotelSelectionReset || searchedHotels.length === 0)) {
      // Create unique search identifier based on current values
      const searchId = `${form.watch('toCode')}_${dateFormatter(form.watch('startDate'))}_${dateFormatter(form.watch('endDate'))}`;

      // Only search if the parameters have changed since last search
      if (searchIdRef.current !== searchId) {
        // Update the search ID reference
        searchIdRef.current = searchId;
        console.log('Triggering hotel search with ID:', searchId);

        // Add small delay to prevent rapid successive API calls
        const timer = setTimeout(() => {
          const toCity = form.watch('toCode');
          if (toCity) {
            handleSearchHotels(toCity);
            // Reset the selection reset flag after search is triggered
            setHotelSelectionReset(false);
          }
        }, 300);

        return () => clearTimeout(timer);
      } else {
        console.log('Skipping duplicate hotel search, ID:', searchId);
      }
    }

    // Always return a cleanup function, even if empty
    return () => { };
  }, [isHotelModalOpen, hotelSelectionReset, searchedHotels.length, form, handleSearchHotels]);

  // Debug logging when hotel modal opens
  useEffect(() => {
    if (isHotelModalOpen) {
      console.log('EditOfferForm - Hotel Modal Values:', {
        fromCity: cities?.from?.find(c => c.code === form.watch('fromCode'))?.label ||
          offer?.from?.label ||
          form.watch('fromCode'),
        toCity: cities?.to?.find(c => c.code === form.watch('toCode'))?.label ||
          offer?.to?.label ||
          form.watch('toCode'),
        startDate: form.watch('startDate'),
        endDate: form.watch('endDate'),
        rawFromCode: form.watch('fromCode'),
        rawToCode: form.watch('toCode'),
        citiesFromData: cities?.from,
        citiesToData: cities?.to
      });
    }
  }, [isHotelModalOpen, form, cities, offer]);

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
                  fromCity={cities?.from?.find(c => c.code === form.watch('fromCode'))?.label ||
                    offer?.from?.label ||
                    form.watch('fromCode')}
                  toCity={cities?.to?.find(c => c.code === form.watch('toCode'))?.label ||
                    offer?.to?.label ||
                    form.watch('toCode')}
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
                  initialLuggage={
                    (flights[editingFlightIndex]?.segments && flights[editingFlightIndex]?.segments[0]?.luggageKG) || 0
                  }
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