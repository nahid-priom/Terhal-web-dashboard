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
import { useOfferFormConditions } from '@/components/hooks/offers/useOfferFormConditions';

interface EditOfferFormProps {
  offerId: string;
  locale: string;
}

const MAX_FILE_SIZE_MB = 2;

export default function EditOfferForm({ offerId, locale }: EditOfferFormProps) {
  const { data: offer, refetch: refetchOffer } = useOffer(offerId);
  const { mutateAsync: updateOffer } = useUpdateOffer();
  const router = useRouter();
  const { data: agencies } = useAgencies({ all: true });
  const { getCategories, categories } = useCategories();
  const { cities, getCities } = useCities();

  const { loading: flightLoading, flights: amadeusFlights, getFlights, updateFlight, addFlight } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();

  const { loading: uploadLoading, uploadSingle } = useFileUpload();

  const [role, setRole] = useState<string | null>(null);
  const t = useTranslations('translations');

  const [images, setImages] = useState<string[]>(offer?.images ?? []);
  const [imagesId, setImagesId] = useState<string[]>(offer?.imagesId ?? []);
  const flights = offer?.servicesIncluded?.flights || [];
  const [fromCityLabel, setFromCityLabel] = useState<string>(offer?.from?.label || '');
  const [toCityLabel, setToCityLabel] = useState<string>(offer?.to?.label || '');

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

  const didSearchRef = useRef({
    from: false,
    to: false
  });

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

  useEffect(() => {
    getCategories();

    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
  }, []);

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
      if (offer?.servicesIncluded?.hotel?.data && !selectedHotel) {
        setSelectedHotel({
          ...offer.servicesIncluded.hotel.data,
          room: offer.servicesIncluded.hotel.room
        });
      }
      if (offer?.servicesIncluded?.flights && !selectedDepartureFlight) {
        setSelectedDepartureFlight(offer.servicesIncluded.flights[0]);
      }
      if (offer?.servicesIncluded?.flights && !selectedReturnFlight) {
        setSelectedReturnFlight(offer.servicesIncluded.flights[1]);
      }

      const currentValues = form.getValues();

      if (offer?.from?.code && offer?.to?.code) {
        form.reset({
          ...currentValues,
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

      previousHotelValuesRef.current = {
        toCode: offer?.to?.code || '',
        startDate: offer?.startDate || null,
        endDate: offer?.endDate || null
      };

      previousValuesRef.current = {
        toCode: offer?.to?.code,
        originalToCode: offer?.to?.code,
        offerType: offer?.offerType,
      };
      if (offer.from) {
        didSearchRef.current.from = true;
        getCities('from', '', { ...offer.from, labelFr: offer.from.label });
      }
      if (offer.to) {
        didSearchRef.current.to = true;
        getCities('to', '', { ...offer.to, labelFr: offer.to.label });
      }
      if (offer?.images) {
        setImages(offer.images);
      }
      if (offer?.imagesId) {
        setImagesId(offer.imagesId);
      }

      setFromCityLabel(offer?.from?.label || '');
      setToCityLabel(offer?.to?.label || '');
    }
  }, [offer]);

  const handleEditFlight = async (index: number) => {
    setEditingFlightIndex(index);
    setIsFlightModalOpen(true);

    if (flights[index]) {
      const luggage = flights[index]?.segments?.[0]?.luggageKG ?? 0;

      flights[index] = {
        ...flights[index],
        luggage
      } as any;
      if (flights[index]) {
        flights[index].class = flights[index].class || 'economic';
      }
    }

    const uniqueIdentifier = `${index}_${Date.now()}`;
    setLastAmadeusData(uniqueIdentifier);

    if (flights && flights[index]) {
      try {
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
    const searchOperation = `${flightType}_${Date.now()}`;

    if (lastAmadeusData === searchOperation) {
      return;
    }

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

        const flightData = {
          flightType: flights[editingFlightIndex]?.flightType,
          flightNumber: updatedFlight?.flightNumber || '',
          segments: mapSegmentsForSave(updatedFlight?.segments || []),
          class: updatedFlight?.class || 'economic',
          baggage: updatedFlight?.luggage || 0,
        };

        if (flightData.segments) {
          flightData.segments.forEach(segment => {
            if (segment.from?.city && typeof segment.from.city === 'object') {
              segment.from.city = extractCleanId(segment.from.city);
            }
            if (segment.to?.city && typeof segment.to.city === 'object') {
              segment.to.city = extractCleanId(segment.to.city);
            }
          });
        }

        const currentFlights = [...(form.getValues('servicesIncluded.flights') || [])];

        if (currentFlights[editingFlightIndex]) {
          currentFlights[editingFlightIndex] = {
            ...currentFlights[editingFlightIndex],
            ...flightData,
            id: flights[editingFlightIndex]?.id
          };

          form.setValue('servicesIncluded.flights', currentFlights);
          if (flights[editingFlightIndex]?.flightType === 'inbound') {
            setSelectedReturnFlight({ ...updatedFlight, id: flights[editingFlightIndex]?.id });
          }
          else {
            setSelectedDepartureFlight({ ...updatedFlight, id: flights[editingFlightIndex]?.id });
          }
        }

        await updateFlight(flights[editingFlightIndex].id, flightData);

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

  const handleUpdateDeletedFlight = async (flightData: any, index: number) => {
    try {
      if (index !== null && flights.length > 0 && flights[index] && flights[index]?.id) {

        const currentFlights = [...(form.getValues('servicesIncluded.flights') || [])];

        if (currentFlights[index]) {
          currentFlights[index] = {
            ...currentFlights[index],
            ...flightData,
            id: flights[index]?.id
          };

          form.setValue('servicesIncluded.flights', currentFlights);
        }

        await updateFlight(flights[index].id, flightData);
      }
      if (!flights[index] || !flights[index]?.id) {
        const currentFlights = [...(form.getValues('servicesIncluded.flights') || [])];

        const newFlight = await addFlight(flightData);
        if (newFlight) {
          currentFlights[index] = {
            ...newFlight,
          };
        }
        form.setValue('servicesIncluded.flights', currentFlights);
      }
    } catch (error) {
      console.error('Error saving flight:', error);
      toast({
        variant: 'error',
        description: 'Error saving flight. Please try again.',
      });
    }
  };


  const mapSegments = useCallback((segments: any[]) => {
    return segments.map((segment: any, index: number) => {
      // Extract airline ID - handling different formats
      const airlineId = typeof segment?.airline === 'object'
        ? segment.airline?.id
        : (typeof segment?.airline === 'string' ? segment.airline : '');

      // Extract from city ID - handling different formats  
      const fromCityId = typeof segment?.from?.city === 'object'
        ? segment.from.city?.id
        : (typeof segment?.from?.city === 'string' ? segment.from.city : '');

      // Extract to city ID - handling different formats
      const toCityId = typeof segment?.to?.city === 'object'
        ? segment.to.city?.id
        : (typeof segment?.to?.city === 'string' ? segment.to.city : '');

      // Get luggage weight - ensure it's properly extracted
      const luggageKG = segment.luggageKG || 0;

      return {
        segmentNumber: index + 1,
        flightNumber: segment.flightNumber || '',
        airline: airlineId,
        luggageKG: luggageKG, // Ensure luggageKG is set
        from: {
          airport: segment?.from?.airport?.id || null,
          city: fromCityId,
          date: segment?.from?.date || '',
          hour: segment?.from?.hour || '',
        },
        to: {
          airport: segment?.to?.airport?.id || null,
          city: toCityId,
          date: segment?.to?.date || '',
          hour: segment?.to?.hour || '',
        },
        durationMinutes: segment.durationMinutes || 0,
        class: segment?.class || '',
      };
    });
  }, []);

  const handleFlightSelection = useCallback((selectedFlight: any, flightType: string) => {
    if (!selectedFlight) { return; }

    const luggageCount = selectedFlight.luggage || 0;

    const processedSegments = selectedFlight?.segments?.map((segment: any) => {
      return {
        ...segment,
        luggageKG: luggageCount,
        airline: {
          id: segment.airline?.id || segment.airline || '',
          ...segment.airline
        },
        from: {
          ...segment.from,
          city: {
            id: segment.from?.city?.id || segment.from?.city || '',
            ...segment.from?.city
          }
        },
        to: {
          ...segment.to,
          city: {
            id: segment.to?.city?.id || segment.to?.city || '',
            ...segment.to?.city
          }
        }
      };
    }) || [];
    const flightData = {
      flightType,
      flightNumber: selectedFlight?.flightNumber || '',
      segments: mapSegments(processedSegments),
      class: selectedFlight?.class || 'Economic',
      luggage: luggageCount,
    };

    // Get current flights array
    const currentFlights = form.getValues('servicesIncluded.flights') || [];

    // Instead of directly setting at specific index, update the array properly
    if (flightType === 'departure') {
      // Find existing departure flight index
      const departureIndex = currentFlights.findIndex((f: any) =>
        f && f.flightType === 'departure');

      if (departureIndex >= 0) {
        // Replace existing departure flight
        currentFlights[departureIndex] = flightData;
      } else {
        // Add new departure flight at index 0
        currentFlights.unshift(flightData);
      }

      setSelectedDepartureFlight(selectedFlight);
      handleUpdateDeletedFlight(flightData, departureIndex >= 0 ? departureIndex : 0);
    }
    else {
      // Find existing return flight index
      const returnIndex = currentFlights.findIndex((f: any) =>
        f && (f.flightType === 'inbound' || f.flightType === 'return'));

      if (returnIndex >= 0) {
        // Replace existing return flight
        currentFlights[returnIndex] = flightData;
      } else {
        // Add new return flight
        currentFlights.push(flightData);
      }

      setSelectedReturnFlight(selectedFlight);
      handleUpdateDeletedFlight(flightData, returnIndex >= 0 ? returnIndex : currentFlights.length - 1);
    }

    // Update the form with the entire flights array
    form.setValue('servicesIncluded.flights', currentFlights);
  }, [form, mapSegments]);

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

  const previousHotelValuesRef = useRef({
    toCode: offer?.to?.code || '',
    startDate: offer?.startDate || null,
    endDate: offer?.endDate || null
  });

  const previousValuesRef = useRef({
    toCode: offer?.to?.code,
    originalToCode: offer?.to?.code,
    offerType: offer?.offerType,
  });

  const [hotelSelectionReset, setHotelSelectionReset] = useState(false);

  useEffect(() => {
    if (isHotelModalOpen && hotelSelectionReset) {
      setHotelSelectionReset(false);

      const toCity = toCityLabel;
      if (toCity) {
        handleSearchHotels(toCity);
      }
    }
  }, [isHotelModalOpen, hotelSelectionReset]);

  const searchIdRef = useRef<string | null>(null);

  const handleSearchHotels = useCallback(async (searchQuery?: string, page: number = 1) => {
    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');
    console.log('toCityLabel---------------------------------', toCityLabel);
    const toCity = toCityLabel;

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

    // Use toCityLabel if available, otherwise use the code
    const cityLabel = toCityLabel || toCity;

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

      let hotelsData = [];
      if (response && typeof response === 'object') {
        if ('data' in response && Array.isArray(response.data)) {
          hotelsData = response.data;
        } else if (!Array.isArray(response)) {
          hotelsData = [response];
        } else {
          hotelsData = response;
        }
      }

      setSearchedHotels(hotelsData);
      return hotelsData;
    } catch (error: any) {
      console.error('Error searching hotels:', error);
      if (error?.response?.status !== 404) {
        toast({
          variant: 'error',
          description: 'Error searching hotels',
        });
      }
      return null;
    }
  }, [form, searchHotels, toast, t, toCityLabel]);

  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;

    setSelectedHotel(hotel);

    form.setValue('servicesIncluded.hotel.data', hotel.id);

    if (hotel.room) {
      form.setValue('servicesIncluded.hotel.room', hotel.room);
    }
  }, [form]);

  useEffect(() => {
    if (isHotelModalOpen && (hotelSelectionReset || searchedHotels.length === 0)) {
      const searchId = `${toCityLabel}_${dateFormatter(form.watch('startDate'))}_${dateFormatter(form.watch('endDate'))}`;

      if (searchIdRef.current !== searchId) {
        searchIdRef.current = searchId;
        console.log('Triggering hotel search with ID:', searchId);

        const timer = setTimeout(() => {
          const toCity = toCityLabel;
          if (toCity) {
            handleSearchHotels(toCity);
            setHotelSelectionReset(false);
          }
        }, 300);

        return () => clearTimeout(timer);
      } else {
        console.log('Skipping duplicate hotel search, ID:', searchId);
      }
    }

    return () => { };
  }, [isHotelModalOpen, hotelSelectionReset, searchedHotels.length, form, handleSearchHotels]);

  // Use the form conditions hook
  const { validateBeforeSubmit } = useOfferFormConditions({
    form,
    setSelectedHotel,
    setSelectedDepartureFlight,
    setSelectedReturnFlight,
    setSearchedHotels,
    setHotelSelectionReset,
    searchIdRef
  });

  const onSubmit = async (data: any) => {
    if (!validateBeforeSubmit()) {
      return;
    }

    const { offerType, servicesIncluded } = data;

    if (offerType === "flightOnly") {
      delete servicesIncluded.hotel;
    } else if (offerType === "hotelOnly") {
      delete servicesIncluded.flights;
    }

    // Ensure we only include valid flights with IDs
    const flightIds = servicesIncluded?.flights
      ?.filter((f: any) => f && f.id)
      ?.map((f: any) => f.id);

    const updatedServicesIncluded = {
      ...servicesIncluded,
      flights: flightIds,
    };

    const { ...rest } = {
      ...data,
      servicesIncluded: updatedServicesIncluded,
    };

    const payload = {
      ...rest,
      imagesId: imagesId,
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

  if (!offer) {
    return <div>Loading...</div>;
  }

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(onSubmit, (errors) => {
            if (errors) {
              console.log('errors', errors);
              // Function to recursively extract error messages from nested objects
              const extractErrorMessages = (obj: any, prefix = ''): string[] => {
                return Object.entries(obj).flatMap(([key, value]: [string, any]) => {
                  if (value.message) {
                    // Only handle hotel and flights errors
                    if (key === 'hotel' && prefix === 'servicesIncluded') {
                      return ['Please select a hotel!'];
                    }
                    if (key === 'flights' && prefix === 'servicesIncluded') {
                      return ['Please select at least one flight!'];
                    }

                    return [];
                  }

                  if (typeof value === 'object' && value !== null) {
                    return extractErrorMessages(value, prefix ? `${prefix}.${key}` : key);
                  }
                  return [];
                });
              };

              const errorMessages = extractErrorMessages(errors);

              // Show each error message in a separate toast with 3-second delay
              errorMessages.forEach((message, index) => {
                setTimeout(() => {
                  toast({
                    variant: "error",
                    description: message,
                  });
                }, index * 3000); // 3000ms = 3 seconds
              });
            }
          })}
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

                if (Object.keys(form.formState.errors).length > 0) {
                  console.log('Form has validation errors!', form);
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
                  onCitySelect={(label: string) => setFromCityLabel(label)}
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
                  onCitySelect={(label: string) => setToCityLabel(label)}
                />
              </div>
            </div>
          </div>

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
                  fromCity={fromCityLabel || cities?.from?.find(c => c.code === form.watch('fromCode'))?.label || offer?.from?.label}
                  toCity={toCityLabel || cities?.to?.find(c => c.code === form.watch('toCode'))?.label || offer?.to?.label}
                />
              </div>
            )}

          {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && form.watch('fromCode') && form.watch('toCode') && (
            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.flight')}
              </div>

              <div className="w-full lg:w-1/2">
                {selectedDepartureFlight && <div className="mb-3" key={selectedDepartureFlight?.id}>
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
                    {selectedDepartureFlight?.flightType === 'departure' && (
                      <div className="flex items-center gap-2">
                        <Departure />
                        <div className="text-2xl font-semibold text-[#497D83]">
                          {t('components.table.fields.departure')}
                        </div>
                      </div>
                    )}
                    {selectedDepartureFlight?.flightType === 'inbound' && (
                      <div className="flex items-center gap-2">
                        <Return />
                        <div className="text-2xl font-semibold text-[#497D83]">
                          {t('components.table.fields.return')}
                        </div>
                      </div>
                    )}

                    <div
                      className="hover:cursor-pointer"
                      onClick={() => handleEditFlight(0)}
                    >
                      <Edit borderColor="#F04438" />
                    </div>
                  </div>

                  <AmadeusAirlineCard key={selectedDepartureFlight?.id} data={selectedDepartureFlight} locale={locale} />
                </div>}
                {selectedReturnFlight && <div className="mb-3" key={selectedReturnFlight?.id}>
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
                    {selectedReturnFlight?.flightType === 'departure' && (
                      <div className="flex items-center gap-2">
                        <Departure />
                        <div className="text-2xl font-semibold text-[#497D83]">
                          {t('components.table.fields.departure')}
                        </div>
                      </div>
                    )}
                    {selectedReturnFlight?.flightType === 'inbound' && (
                      <div className="flex items-center gap-2">
                        <Return />
                        <div className="text-2xl font-semibold text-[#497D83]">
                          {t('components.table.fields.return')}
                        </div>
                      </div>
                    )}

                    <div
                      className="hover:cursor-pointer"
                      onClick={() => handleEditFlight(1)}
                    >
                      <Edit borderColor="#F04438" />
                    </div>
                  </div>

                  <AmadeusAirlineCard key={selectedReturnFlight?.id} data={selectedReturnFlight} locale={locale} />
                </div>}
                {/* {flights?.map((flight: any, index: number) => (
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
                ))} */}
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

              {form.watch('offerType') !== 'hotelOnly' && (
                <div className="w-full lg:w-1/2">
                  {!selectedDepartureFlight && (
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

                  {!selectedDepartureFlight && (
                    <div className="my-3 h-px w-full bg-[#497D83]"></div>
                  )}

                  {!selectedReturnFlight && (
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