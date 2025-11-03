'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import ImageUploadSection from '@/components/common/imageUploadSection';
import SelectOption from '@/components/common/selectOption';
import MultiCheckboxGroup from '@/components/common/MultiCheckboxGroup';
import { useAgencies } from '@/components/hooks/agencies';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useCities } from '@/components/hooks/cities/useCities';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useCreateOffer } from '@/components/hooks/offers/useCreateOffer';
import { useHotelSearchBooking } from '@/components/hooks/hotels/useHotelSearchBooking';
import DestinationSelect from '@/components/offers/DestinationSelect';
import HotelSection from '@/components/offers/HotelSection';
import { PackageOptions } from '@/types/packageOptionsEnum';
import { dateFormatter, dateFormatterUTC } from '@/utils/date';
import CreateOfferSchema from '@/validations/CreateOfferSchema';
import { useOfferFormConditions } from '@/components/hooks/offers/useOfferFormConditions';

import { Button } from '../common/button';
import { Form, FormField, FormItem, FormLabel, FormControl } from '../common/form';
import { Checkbox } from '../common/checkbox';
import { useFileUpload } from '../hooks/files/useUpload';

const FlightSection = dynamic(
  () => import('@/components/offers/FlightSection'),
  {
    ssr: false,
  },
);

export default function CreateOfferForm(props: any) {
  const locale = props.props;

  const createOffer = useCreateOffer();
  const { mutateAsync: searchHotels, isPending: isHotelSearchLoading } = useHotelSearchBooking();
  const roomTypes = [{
    id: '1',
    en: 'single',
    ar: 'فردية'
  }, {
    id: '2',
    en: "double",
    ar: 'زوجية'
  }, {
    id: '3',
    en: "triple",
    ar: "ثلاثية"
  }, {
    id: '4',
    en: 'quad',
    ar: "رباعية"
  }]
  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { data: agencies } = useAgencies({ all: true });
  const { getCategories, categories } = useCategories();
  const { cities, getCities } = useCities();
  const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const [selectedFlight, setSelectedFlight] = useState<any>(null);
  console.log('selectedFlight', selectedFlight);
  const [avatars, setAvatars] = useState<string[]>([]);
  const [images, setImages] = useState<Array<string | { filePath: string; id?: string }>>([]);
  const [role, setRole] = useState<string | null>(null);
  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);
  const [fromCityLabel, setFromCityLabel] = useState<string>('');
  const [toCityLabel, setToCityLabel] = useState<string>('');
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations('translations');
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedRoomTypes, setSelectedRoomTypes] = useState<{ type: string; count: number }[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_FILE_SIZE_MB = 2;
  const packageOptions = useMemo(
    () => [
      { value: PackageOptions.FULL_PACKAGE, label: t('components.table.fields.full_package') },
      { value: PackageOptions.FLIGHT_ONLY, label: t('components.table.fields.only_flight') },
      { value: PackageOptions.HOTEL_ONLY, label: t('components.table.fields.only_hotel') },
    ],
    [],
  );

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getCategories();
  }, []);

  const form = useForm<any>({
    resolver: yupResolver(CreateOfferSchema(t, role)),
    defaultValues: {
      name: '',
      nameAr: '',
      returnHour: '0',
      hour: '0',
      roundTrip: false,
      startDate: new Date(),
      endDate: null,
      quantity: undefined,
      price: {
        adult: undefined,
        children: undefined,
        infant: undefined,
      },
      servicesIncluded: {
        flights: [
        ],
        hotel: {
          data: '',
        },
      },
      // initialize multi-select category as empty array
      category: [],
      isRefundable: false
    },
  });

  useEffect(() => {
    getCities('both');
  }, []);

  useOfferFormConditions({
    form,
    setSelectedHotel,
    setSelectedDepartureFlight,
    setSelectedReturnFlight,
    setSearchedHotels
  });

  const uploadFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > MAX_FILE_SIZE_MB) {
          toast({
            variant: "error",
            description: "File size exceeds 2MB. Please upload a smaller file."
          });
          return;
        }

        const formData = new FormData();
        formData.append('file', file);

        try {
          const uploadResp = await uploadSingle(formData);
          if (uploadResp) {
            const localUrl = URL.createObjectURL(file);
            // Add image as an object with filePath and id properties
            setImages(prev => [...prev, { filePath: localUrl, id: uploadResp.id }]);
            setAvatars(prev => [...prev, uploadResp.id]);
          }
        } catch (error) {
          console.error('Error uploading file:', error);
          toast({
            variant: "error",
            description: "Failed to upload image."
          });
        }
      }
    },
    [toast, uploadSingle],
  );
  const handleRoomTypeCountChange = (type: string, count: number) => {
    setSelectedRoomTypes(prev => {
      const existing = prev.find(r => r.type === type);
      if (count === 0) {
        // remove the room type if count = 0
        return prev.filter(r => r.type !== type);
      }
      if (existing) {
        return prev.map(r => r.type === type ? { ...r, count } : r);
      }
      return [...prev, { type, count }];
    });
  };


  const handleContainerClick = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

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
        class: typeof segment?.class === 'string' ? segment.class.toLowerCase() : '',
      };
    });
  }, []);

  const handleFlightSelection = useCallback((selectedFlight: any, flightType: string) => {
    if (!selectedFlight) { return; }

    // Log flight data to inspect the structure
    console.log('Selected flight data:', selectedFlight);

    // Get luggage count from the flight data
    const luggageCount = selectedFlight.luggage || 0;

    // Ensure segments have proper IDs before mapping
    const processedSegments = selectedFlight?.segments?.map((segment: any) => {
      return {
        ...segment,
        // Add luggage count to each segment
        luggageKG: luggageCount,
        airline: {
          // Ensure airline has an id property
          id: segment.airline?.id || segment.airline || '',
          // Keep other airline properties
          ...segment.airline
        },
        from: {
          ...segment.from,
          city: {
            // Ensure from city has an id property
            id: segment.from?.city?.id || segment.from?.city || '',
            // Keep other city properties
            ...segment.from?.city
          }
        },
        to: {
          ...segment.to,
          city: {
            // Ensure to city has an id property
            id: segment.to?.city?.id || segment.to?.city || '',
            // Keep other city properties
            ...segment.to?.city
          }
        }
      };
    }) || [];

    // Get current flights array
    const currentFlights = form.getValues('servicesIncluded.flights') || [];

    // Create new flight object
    const newFlight = {
      flightType,
      flightNumber: selectedFlight?.flightNumber || '',
      segments: mapSegments(processedSegments),
      class: typeof selectedFlight?.class === 'string' ? selectedFlight.class.toLowerCase() : 'economy',
      luggage: luggageCount,
      pieces: selectedFlight?.pieces || 1,
    };

    // Update flights array
    let updatedFlights: any[];
    if (flightType === 'departure') {
      // For departure, replace or add at index 0
      updatedFlights = [newFlight, ...currentFlights.filter((f: any) => f.flightType === 'inbound')];
    } else {
      // For inbound, keep departure flight and add/update inbound
      const departureFlight = currentFlights.find((f: any) => f.flightType === 'departure');
      updatedFlights = departureFlight ? [departureFlight, newFlight] : [newFlight];
    }

    // Set the updated flights array
    form.setValue('servicesIncluded.flights', updatedFlights);

    if (flightType === 'departure') {
      setSelectedDepartureFlight(selectedFlight);
      setSelectedFlight(selectedFlight);
    }
    else {
      setSelectedReturnFlight(selectedFlight);
      setSelectedFlight(selectedFlight);
    }
  }, [form, mapSegments]);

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

    // Get city and country information
    const cityLabel = toCityLabel || toCity;

    // Find the selected city from cities data to get country information
    const selectedCity = cities?.to?.find(city => city.id === toCity) ||
      cities?.from?.find(city => city.id === toCity);

    // Extract city name and country name separately
    let cityName = '';
    let countryName = '';

    if (selectedCity) {
      cityName = selectedCity.label || '';
      countryName = selectedCity.country?.label || '';
    } else {
      // Fallback: try to extract from cityLabel if it contains both city and country
      const parts = cityLabel.split(' ');
      if (parts.length > 1) {
        // For multi-word countries like "united arab emirates", "united states", etc.
        // Check if the last 2-3 words form a common country pattern
        const lastTwoWords = parts.slice(-2).join(' ').toLowerCase();
        const lastThreeWords = parts.slice(-3).join(' ').toLowerCase();

        // Common multi-word country patterns
        const multiWordCountries = [
          'united arab emirates',
          'united states',
          'united kingdom',
          'south africa',
          'new zealand',
          'sri lanka',
          'costa rica',
          'dominican republic',
          'puerto rico',
          'el salvador',
          'saudi arabia',
          'united states of america'
        ];

        if (multiWordCountries.includes(lastThreeWords)) {
          countryName = parts.slice(-3).join(' ');
          cityName = parts.slice(0, -3).join(' ');
        } else if (multiWordCountries.includes(lastTwoWords)) {
          countryName = parts.slice(-2).join(' ');
          cityName = parts.slice(0, -2).join(' ');
        } else {
          // Default: assume last part is country, rest is city
          countryName = parts[parts.length - 1];
          cityName = parts.slice(0, -1).join(' ');
        }
      } else {
        cityName = cityLabel;
      }
    }

    // Format searchQuery as: ${city} - ${country} - ${name}(optional)
    let finalSearchQuery = `${cityName} - ${countryName}`;
    if (searchQuery && searchQuery.trim()) {
      // Check if searchQuery already contains city and country format
      const hasDashFormat = searchQuery.includes(' - ');
      if (hasDashFormat) {
        // If it already has the format, use it as is
        finalSearchQuery = searchQuery.trim();
      }
    }

    const payload = {
      searchQuery: finalSearchQuery,
      arrival_date: dateFormatterUTC(new Date(startDate)),
      departure_date: dateFormatterUTC(new Date(endDate)),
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
  }, [form, searchHotels, toast, t, toCityLabel, cities]);

  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;

    // Clear previous hotel and room data
    form.setValue('servicesIncluded.hotel', {
      data: undefined,
      room: undefined,
    });

    // Store the hotel in component state
    setSelectedHotel(hotel);

    // Store the hotel ID in the form
    form.setValue('servicesIncluded.hotel.data', hotel.id);

    // Store complete room details if available
    if (hotel.room) {
      // Save the room details to use in API submission
      form.setValue('servicesIncluded.hotel.room', hotel.room);
    }
  }, [form]);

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
  }, [form, getFlights, toast, t]);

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
  }, [form, getReturnFlights, toast, t]);

  const handleDelete = useCallback((image: string | any) => {
    // Handle both string images and image objects with filePath
    const imageToRemove = typeof image === 'string' ? image : image?.filePath;
    setImages(prevImages => prevImages.filter(img => {
      const imgSrc = typeof img === 'string' ? img : img?.filePath;
      return imgSrc !== imageToRemove;
    }));
    // Also remove from avatars if needed
    if (typeof image !== 'string' && image?.id) {
      setAvatars(prevAvatars => prevAvatars.filter(id => id !== image.id));
    }
  }, []);
  const onSubmit = useCallback(async (data: any) => {
    // Only check if fromCode equals toCode for non-hotel-only offers
    if (data.offerType !== 'hotelOnly' && data.fromCode === data.toCode) {
      toast({
        variant: 'error',
        description: 'Destination cannot be same as origin',
      });
      return;
    }


    // Check if hotel is selected but no room is selected
    if ((data.offerType === 'hotelOnly' || data.offerType === 'fullPackage') &&
      data.servicesIncluded?.hotel?.data &&
      !data.servicesIncluded?.hotel?.room) {
      toast({
        variant: 'error',
        description: 'Please select a hotel room before proceeding.',
      });
      // Clear the selected hotel
      setSelectedHotel(null);


      return;
    }

    // Log flight data to help with debugging
    console.log('Flight data before submission:', data.servicesIncluded?.flights);

    if (data.offerType === 'hotelOnly') {
      delete data.servicesIncluded.flights;
      if (!data.servicesIncluded?.hotel?.data) {
        toast({
          variant: 'error',
          description: 'Hotel data is required for hotel-only offers.',
        });
        return;
      }
      if (data.servicesIncluded?.flights?.length > 0) {
        toast({
          variant: 'error',
          description: 'Hotel-only offers should not include flights.',
        });
        return;
      }
    }

    if (data.offerType === 'flightOnly') {
      delete data.servicesIncluded.hotel;
      const hasDepartureFlight = data.servicesIncluded.flights.some((flight: any) => flight.flightType === 'departure');
      const hasReturnFlight = data.servicesIncluded.flights.some((flight: any) => flight.flightType === 'inbound' || flight.flightType === 'return');
      console.log('hasDepartureFlight', hasDepartureFlight);

      if (!data.servicesIncluded?.flights || data.servicesIncluded.flights.length === 0) {
        toast({
          variant: 'error',
          description: 'At least one flight is required for flight-only offers.',
        });
        return;
      }

      // Check if round trip is required but return flight is missing
      if (data.roundTrip && !hasReturnFlight) {
        toast({
          variant: 'error',
          description: 'Return flight is required for round trip offers.',
        });
        return;
      }

      if (data.servicesIncluded?.hotel?.data) {
        toast({
          variant: 'error',
          description: 'Flight-only offers should not include a hotel.',
        });
        return;
      }
    }

    if (data.offerType === 'fullPackage') {
      const hotelData = data.servicesIncluded?.hotel?.data;
      const flightsData = data.servicesIncluded?.flights && data.servicesIncluded.flights.length > 0;
      const hasReturnFlight = data.servicesIncluded.flights.some((flight: any) => flight.flightType === 'inbound' || flight.flightType === 'return');

      if (!hotelData) {
        toast({
          variant: 'error',
          description: 'Hotel data is required for full-package offers.'
        });
        return;
      }
      if (!flightsData) {
        toast({
          variant: 'error',
          description: 'At least one flight is required for full-package offers.'
        });
        return;
      }

      // Check if round trip is required but return flight is missing
      if (data.roundTrip && !hasReturnFlight) {
        toast({
          variant: 'error',
          description: 'Return flight is required for round trip offers.',
        });
        return;
      }
    }

    let hasError = false;
    if (data.offerType === 'flightOnly' || data.offerType === 'fullPackage') {
      const hasDepartureFlight = data.servicesIncluded.flights.some((flight: any) => flight.flightType === 'departure');
      console.log('hasDepartureFlight', hasDepartureFlight);
      if (!hasDepartureFlight) {
        toast({
          variant: 'error',
          description: 'At least one departure flight is required for flight-only offers.',
        });
        hasError = true;
      }
    }

    if (hasError) {
      return;
    }

    form.setValue('servicesIncluded.hotel.data', '');
    //submit the room types and count available in the offer
    // Build availableRoomTypes (array of strings) and roomAvailability (object)
    const availableRoomTypes = selectedRoomTypes.map(room => room.type);
    const roomAvailability = selectedRoomTypes.reduce((acc: Record<string, number>, room) => {
      acc[room.type] = room.count;
      return acc;
    }, {});

    // Assign both values safely
    data.servicesIncluded.hotel.availableRoomTypes = availableRoomTypes;
    data.servicesIncluded.hotel.roomAvailability = roomAvailability;
    // form.setValue('data?.servicesIncluded?.hotel?.availableRoomTypes', availableRoomTypes);
    // form.setValue('roomAvailability', roomAvailability);
    console.log('data', data);

    try {
      // Store city labels
      const fromLabel = fromCityLabel || data.fromCode;
      const toLabel = toCityLabel || data.toCode;

      // Keep the codes for flights but use different property names
      const fromCityCode = data.fromCode;
      const toCityCode = data.toCode;

      // Add both labels and codes to the payload
      data.fromLabel = fromLabel;
      data.toLabel = toLabel;
      data.fromCityCode = fromCityCode; // Keep code for flights
      data.toCityCode = toCityCode;   // Keep code for flights

      // Remove the original code properties as they're replaced with the ones above
      delete data.fromCode;
      delete data.toCode;

      if (!data?.servicesIncluded?.hotel?.data) {
        delete data?.servicesIncluded.hotel;
      }
      // Make sure to keep room if they exist
      else if (data?.servicesIncluded?.hotel?.room) {
        // Ensure the room are included in the payload
        console.log('Room details being sent:', data.servicesIncluded.hotel.room);
      }

      if (data.offerType === 'hotelOnly') {
        delete data.servicesIncluded.flights;
      }
      else if (data.offerType === 'flightOnly') {
        delete data.servicesIncluded.hotel;
        // For one-way flights, set endDate to null
        if (data.roundTrip === false) {
          data.endDate = null;
        }
      }

      // Ensure flight-level pieces and luggage are present and numeric
      if (Array.isArray(data?.servicesIncluded?.flights)) {
        data.servicesIncluded.flights = data.servicesIncluded.flights.map((flight: any) => ({
          ...flight,
          pieces: typeof flight?.pieces === 'number' ? flight.pieces : (parseInt(flight?.pieces) || 1),
          luggage: typeof flight?.luggage === 'number' ? flight.luggage : (parseInt(flight?.luggage) || 0),
        }));
      }

      // Normalize categories to array of string IDs (guard against any objects)
      if (Array.isArray(data.category)) {
        data.category = data.category
          .map((c: any) => (typeof c === 'object' && c !== null) ? String(c.id ?? '') : String(c))
          .filter((c: string) => c);
      }

      const payload = { ...data, images: avatars };
      console.log('payload', payload);
      await createOffer.mutateAsync(payload);

      router.push(`/${locale}/panel/offers`);

      // toast({
      //   variant: 'success',
      //   description: 'Offer created successfully!',
      // });
    }
    catch (error: any) {
      console.error('Error creating offer:', error);
      toast({
        variant: 'error',
        description: error?.message || 'Something went wrong while creating the offer.',
      });
    }
  }, [avatars, createOffer, locale, router, toast, fromCityLabel, toCityLabel]);

  useEffect(() => {
    const subscription = form.watch((values) => {
      // Only validate fromCode equals toCode for non-hotel-only offers
      if (values.offerType !== 'hotelOnly' && values.fromCode && values.toCode && values.fromCode === values.toCode) {
        form.setError('toCode', {
          type: 'manual',
          message: 'Destination cannot be same as origin',
        });
      }
      else {
        form.clearErrors('toCode');
      }

      // Set roundTrip to false when offer type is hotelOnly
      if (values.offerType === 'hotelOnly' && values.roundTrip !== false) {
        form.setValue('roundTrip', false);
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

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="pb-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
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


            <div className="px-6">
              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.offer_name')}
                </div>
                <div className="w-full">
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
                    <div className="w-full lg:w-1/4">
                      <FloatingInputField
                        label={t('components.table.fields.offer_name_ar')}
                        placeholder=" "
                        form={form}
                        name="nameAr"
                        locale={locale}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.offer_price')}
                </div>

                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('components.table.fields.adult_price')}
                        placeholder=" "
                        form={form}
                        name="price.adult"
                        locale={locale}
                        className='rtl:font-["GOTHAM"]'
                      />
                    </div>
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('components.table.fields.children_price')}
                        placeholder=" "
                        form={form}
                        name="price.children"
                        locale={locale}
                        className='rtl:font-["GOTHAM"]'
                      />
                    </div>
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('components.table.fields.infant_price')}
                        placeholder=" "
                        form={form}
                        name="price.infant"
                        locale={locale}
                        className='rtl:font-["GOTHAM"]'
                      />
                    </div>
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('components.table.fields.quantity')}
                        placeholder=" "
                        form={form}
                        name="quantity"
                        locale={locale}
                        type="number"
                        className='rtl:font-["GOTHAM"]'
                      />
                    </div>
                  </div>
                </div>
              </div>
              {/* Note field */}
              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.note')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/2">
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-gray-700 mb-1">
                          {t('components.table.fields.note')}
                        </label>
                        <textarea
                          {...form.register('note')}
                          placeholder={t('components.table.fields.note_placeholder')}
                          rows={4}
                          className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        {form.formState.errors.note && (
                          <p className="text-red-500 text-xs mt-1">
                            {form.formState.errors.note.message?.toString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* type of package */}
              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.package_type')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <SelectOption
                        form={form}
                        name="offerType"
                        label={t('components.table.fields.type_of_package')}
                        options={packageOptions}
                        displayValue={option => option.label}
                        valueKey="value"
                        placeholder=" "
                      />
                    </div>
                  </div>
                </div>
              </div>
              {role === 'admin' && (
                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.agency')}
                  </div>

                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/4">
                        <SelectOption
                          form={form}
                          name="agency"
                          label={t('components.table.fields.agency')}
                          options={agencies?.data || []}
                          displayValue={agency => (
                            <div className="flex items-center gap-2">
                              <img
                                src={agency?.avatar?.filePath || ''}
                                alt=""
                                className="size-8 rounded-full border"
                              />
                              <div>
                                <p className="font-medium">{agency.agencyName}</p>

                              </div>
                            </div>
                          )}
                          valueKey="id"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.category')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/2">
                      <MultiCheckboxGroup
                        form={form}
                        name="category"
                        label={t('components.table.fields.category')}
                        options={categories || []}
                        displayValue={(category: any) => (locale === 'ar' ? category.nameAr : category.nameEn)}
                        valueKey="id"
                      />
                    </div>
                  </div>
                </div>
              </div>


              {/* room types in case of offer includes hotel package */}
              {form.watch('offerType') && (form.watch('offerType') === 'hotelOnly' || form.watch('offerType') === 'fullPackage') && (<>

                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.room_types')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/2">
                        <div className="flex flex-col gap-4">
                          {roomTypes.map(rt => {
                            const current = selectedRoomTypes.find(r => r.type === rt.en)?.count || 0;
                            return (
                              <div
                                key={rt.id}
                                className="flex items-center justify-between border border-gray-200 rounded-xl p-3"
                              >
                                <span className="font-medium">
                                  {locale === 'ar' ? rt.ar : rt.en}
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleRoomTypeCountChange(rt.en, Math.max(current - 1, 0))}
                                    className="px-3 py-1 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                                  >
                                    −
                                  </button>
                                  <span className="w-6 text-center">{current}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRoomTypeCountChange(rt.en, current + 1)}
                                    className="px-3 py-1 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              </>)}
              {form.watch('offerType') && (
                <>
                  {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && (
                    <div className="my-4 border-b border-[#E4E7EC] py-4 text-base font-medium leading-6 text-[#1A1A1E]">
                      <div className="my-2 flex items-center gap-3">
                        <FormField
                          control={form.control}
                          name="roundTrip"
                          render={({ field }) => (
                            <FormItem className="flex items-center gap-2">
                              <FormControl>
                                <Checkbox
                                  checked={!!field.value}
                                  onCheckedChange={(checked) => field.onChange(checked === true)}
                                />
                              </FormControl>
                              <FormLabel className="!m-0">{t('components.table.fields.round_trip')}</FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
              {/* status of the offer refundable or non-refundable */}
              <div className="flex items-center gap-2 my-3">
                <div>
                  <Checkbox
                    id='isRefund'
                    checked={!!Boolean(form.watch('isRefundable'))}
                    onCheckedChange={(checked) => {
                      form.setValue('isRefundable', checked, {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      })
                    }}
                  />
                </div>
                <label htmlFor='isRefund' className="!m-0">{t('components.table.fields.is_refundable')}</label>
              </div>
              {form.watch('offerType') && (
                <div className="">
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.travel_destination')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      {form.watch('offerType') !== 'hotelOnly' && (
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
                      )}
                      <div className={`w-full ${form.watch('offerType') === 'hotelOnly' ? 'lg:w-1/4' : 'lg:w-1/4'}`}>
                        <DestinationSelect
                          form={form}
                          name="toCode"
                          cities={cities?.to?.filter(city => city.id !== form.watch('fromCode')) || []}
                          locale={locale}
                          getCities={(search: string) => getCities('to', search)}
                          label={form.watch('offerType') === 'hotelOnly' ? t('components.table.fields.destination') : t('components.table.fields.to_where')}
                          onCitySelect={(label: string) => setToCityLabel(label)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {form.watch('offerType') && (
                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.travel_date')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/4">
                        <DatePickerField
                          label={t('components.table.fields.start_date')}
                          name="startDate"
                          form={form}
                          locale={locale}
                          minDate={new Date()}
                        />
                      </div>
                      {!(form.watch('offerType') === 'flightOnly' && form.watch('roundTrip') === false) && (
                        <div className="w-full lg:w-1/4">
                          <DatePickerField
                            label={t('components.table.fields.end_date')}
                            name="endDate"
                            form={form}
                            locale={locale}
                            minDate={form.watch('startDate') ? new Date(form.watch('startDate')) : new Date()}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.images')}
                </div>
                <div className="mb-4 flex w-fit items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                  </svg>
                  Formats: PNG, JPG, JPEG • Max size: 2MB
                </div>
                <ImageUploadSection
                  images={images}
                  onUpload={uploadFile}
                  onContainerClick={handleContainerClick}
                  fileInputRef={fileInputRef}
                  loading={uploadLoading}
                  onDelete={handleDelete}
                />
              </div>


              {((form.watch('offerType') === 'hotelOnly' && form.watch('toCode')) || (form.watch('offerType') === 'fullPackage' && form.watch('fromCode') && form.watch('toCode'))) && (
                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] items-center pb-4 flex justify-between text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.hotel')}
                  </div>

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
                      fromCity={fromCityLabel}
                      toCity={toCityLabel}
                    />
                  </div>
                </div>
              )}

              {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && form.watch('fromCode') && form.watch('toCode') && (
                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.flight')}
                  </div>

                  <div className="w-full lg:w-1/2">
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

                    <div className="my-3 h-px w-full bg-[#497D83]"></div>

                    {form.watch('roundTrip') !== false && (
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
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6  py-3">
              <div className="text-lg font-semibold text-secondary-500">{t('pages.offer.title')}</div>
              <Button
                type="submit"
                variant="default"
                size="default"
                className='cursor-pointer!'
              >
                {t('common.buttons.create')}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}