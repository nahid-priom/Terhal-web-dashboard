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
import { dateFormatter } from '@/utils/date';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Button } from '../common/button';
import { Form } from '../common/form';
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

  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { data: agencies } = useAgencies({ all: true });
  const { getCategories, categories } = useCategories();
  const { cities, getCities } = useCities();
  const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevToCodeRef = useRef<string | null>(null);
  const prevFromCodeRef = useRef<string | null>(null);
  const prevStartDateRef = useRef<Date | null>(null);
  const prevEndDateRef = useRef<Date | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getCategories();
  }, []);

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(t, role)),
    defaultValues: {
      name: '',
      returnHour: '0',
      hour: '0',
      startDate: new Date(),
      endDate: new Date(),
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
    },
  });

  useEffect(() => {
    getCities('both');
  }, []);

  // Add effect to reset hotel selection when destination or dates change
  useEffect(() => {
    const fromCode = form.watch('fromCode');
    const toCode = form.watch('toCode');
    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');

    // Check if these values have changed from their previous values
    if (
      (prevFromCodeRef.current !== null && prevFromCodeRef.current !== fromCode) ||
      (prevToCodeRef.current !== null && prevToCodeRef.current !== toCode) ||
      (prevStartDateRef.current !== null && prevStartDateRef.current !== startDate) ||
      (prevEndDateRef.current !== null && prevEndDateRef.current !== endDate)
    ) {
      console.log('Destination or dates changed, resetting hotel selection');
      // Reset the hotel selection
      setSelectedHotel(null);

      // Clear hotel data from the form
      form.setValue('servicesIncluded.hotel', { data: '' }, { shouldValidate: false });
    }

    // Update refs with current values
    prevFromCodeRef.current = fromCode;
    prevToCodeRef.current = toCode;
    prevStartDateRef.current = startDate;
    prevEndDateRef.current = endDate;
  }, [form.watch('fromCode'), form.watch('toCode'), form.watch('startDate'), form.watch('endDate')]);

  const MAX_FILE_SIZE_MB = 2;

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
        class: segment?.class || '',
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

    form.setValue(
      `servicesIncluded.flights[${flightType === 'departure' ? 0 : 1}]` as any,
      {
        flightType,
        flightNumber: selectedFlight?.flightNumber || '',
        segments: mapSegments(processedSegments),
        class: selectedFlight?.class || 'Economic',
        luggage: luggageCount, // Also add luggage at the flight level for consistency
      },
    );

    if (flightType === 'departure') {
      setSelectedDepartureFlight(selectedFlight);
    }
    else {
      setSelectedReturnFlight(selectedFlight);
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

    // Default to city label if no search query provided
    const cityLabel = toCityLabel || toCity;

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
  }, [form, searchHotels, toast, t, toCityLabel]);

  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;

    // Store the hotel in component state
    setSelectedHotel(hotel);

    // Store the hotel ID in the form
    form.setValue('servicesIncluded.hotel.data', hotel.id);


    // Store complete room details if available
    if (hotel.roomDetails) {
      // Save the room details to use in API submission
      (form.setValue as any)('servicesIncluded.hotel.room', hotel.roomDetails);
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
    if (data.fromCode === data.toCode) {
      toast({
        variant: 'error',
        description: 'Destination cannot be same as origin',
      });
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
      if (!data.servicesIncluded?.flights || data.servicesIncluded.flights.length === 0) {
        toast({
          variant: 'error',
          description: 'At least one flight is required for flight-only offers.',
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

      if (!hotelData || !flightsData) {
        toast({
          variant: 'error',
          description: 'Hotel data and at least one flight are required for full-package offers.'
        });
        return;
      }
    }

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
      }

      const payload = { ...data, images: avatars };
      console.log('payload', payload);
      await createOffer.mutateAsync(payload);

      router.push(`/${locale}/panel/offers`);

      toast({
        variant: 'success',
        description: 'Offer created successfully!',
      });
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
    if (isDepartureModalOpen) {
      departureAmadeusSearch();
    }
  }, [isDepartureModalOpen]);

  useEffect(() => {
    if (isReturnModalOpen) {
      returnAmadeusSearch();
    }
  }, [isReturnModalOpen]);

  const packageOptions = useMemo(
    () => [
      { value: PackageOptions.FULL_PACKAGE, label: t('components.table.fields.full_package') },
      { value: PackageOptions.FLIGHT_ONLY, label: t('components.table.fields.only_flight') },
      { value: PackageOptions.HOTEL_ONLY, label: t('components.table.fields.only_hotel') },
    ],
    [],
  );



  useEffect(() => {
    const from = form.watch('fromCode');
    const to = form.watch('toCode');

    if (from && to && from === to) {
      form.setError('toCode', {
        type: 'manual',
        message: 'Destination cannot be same as origin',
      });
    }
    else {
      form.clearErrors('toCode');
    }
  }, [form.watch('fromCode'), form.watch('toCode')]);

  // Reset flight selections and hotel when destination changes
  useEffect(() => {
    const toCode = form.watch('toCode');

    if (toCode && prevToCodeRef.current && toCode !== prevToCodeRef.current) {
      // Reset hotel and flights when destination changes
      form.setValue('servicesIncluded.hotel.data', '');
      form.setValue('servicesIncluded.flights', []);
      setSelectedHotel(null);
      setSelectedDepartureFlight(null);
      setSelectedReturnFlight(null);
      setSearchedHotels([]);
      toast({
        variant: 'error',
        description: 'Destination changed. Please select hotel and flights again.',
      });
    }

    prevToCodeRef.current = toCode;
  }, [form.watch('toCode')]);

  useEffect(() => {
    const fromCode = form.watch('fromCode');

    if (fromCode && prevFromCodeRef.current && fromCode !== prevFromCodeRef.current) {
      // Reset flights when origin changes
      form.setValue('servicesIncluded.flights', []);
      setSelectedDepartureFlight(null);
      setSelectedReturnFlight(null);
      toast({
        variant: 'error',
        description: 'Origin changed. Please select flights again.',
      });
    }

    prevFromCodeRef.current = fromCode;
  }, [form.watch('fromCode')]);

  // Reset flight selections when dates change
  useEffect(() => {
    const startDate = form.watch('startDate');

    if (startDate && prevStartDateRef.current && new Date(startDate).getTime() !== new Date(prevStartDateRef.current).getTime()) {
      // Reset departure flight and hotel when start date changes
      const flights = form.getValues('servicesIncluded.flights') as any[] || [];
      if (flights[0]) {
        // Just remove the departure flight entirely and keep only the return flight if it exists
        const newFlights = flights.length > 1 ? [flights[1]] : [];
        form.setValue('servicesIncluded.flights', newFlights);
        setSelectedDepartureFlight(null);
        toast({
          variant: 'error',
          description: 'Departure date changed. Please select departure flight again.',
        });
      }

      // Only reset hotel data if there's a significant date change (more than 1 day)
      const dateDiff = Math.abs(new Date(startDate).getTime() - new Date(prevStartDateRef.current).getTime());
      const daysDiff = Math.floor(dateDiff / (1000 * 60 * 60 * 24));

      if (daysDiff > 1) {
        // Reset hotel data when start date changes significantly
        form.setValue('servicesIncluded.hotel.data', '');
        setSelectedHotel(null);
        setSearchedHotels([]);
        toast({
          variant: 'error',
          description: 'Dates changed significantly. Please select hotel and room again.',
        });
      } else {
        // For small date changes, just notify but don't reset
        toast({
          variant: 'error',
          description: 'Travel dates changed. You might need to verify room availability.',
        });
      }
    }

    prevStartDateRef.current = startDate;
  }, [form.watch('startDate')]);

  useEffect(() => {
    const endDate = form.watch('endDate');

    if (endDate && prevEndDateRef.current && new Date(endDate).getTime() !== new Date(prevEndDateRef.current).getTime()) {
      // Reset return flight when end date changes
      const flights = form.getValues('servicesIncluded.flights') as any[] || [];
      if (flights[1]) {
        // Keep only the departure flight and remove the return flight
        const newFlights = flights.length > 0 ? [flights[0]] : [];
        form.setValue('servicesIncluded.flights', newFlights);
        setSelectedReturnFlight(null);
        toast({
          variant: 'error',
          description: 'Return date changed. Please select return flight again.',
        });
      }

      // Only reset hotel data if there's a significant date change (more than 1 day)
      const dateDiff = Math.abs(new Date(endDate).getTime() - new Date(prevEndDateRef.current).getTime());
      const daysDiff = Math.floor(dateDiff / (1000 * 60 * 60 * 24));

      if (daysDiff > 1) {
        // Reset hotel data when end date changes significantly
        form.setValue('servicesIncluded.hotel.data', '');
        setSelectedHotel(null);
        setSearchedHotels([]);
        toast({
          variant: 'error',
          description: 'Dates changed significantly. Please select hotel and room again.',
        });
      } else {
        // For small date changes, just notify but don't reset
        toast({
          variant: 'error',
          description: 'Travel dates changed. You might need to verify room availability.',
        });
      }
    }

    prevEndDateRef.current = endDate;
  }, [form.watch('endDate')]);

  // Update city labels when cities change or selection changes
  useEffect(() => {
    const fromCode = form.watch('fromCode');
    const toCode = form.watch('toCode');

    if (fromCode) {
      const city = cities?.from?.find(city => city.code === fromCode);
      if (city) {
        setFromCityLabel(locale === 'ar' ? city.labelAr : city.label);
      }
    }

    if (toCode) {
      const city = cities?.to?.find(city => city.code === toCode);
      if (city) {
        setToCityLabel(locale === 'ar' ? city.labelAr : city.label);
      }
    }
  }, [form.watch('fromCode'), form.watch('toCode'), cities?.from, cities?.to, locale]);

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="pb-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log('Form Validation Errors:', errors);
          })}
          >
            <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6  py-3">
              <div className="text-lg font-semibold text-secondary-500">{t('pages.offer.title')}</div>
              <Button
                type="submit"
                variant="default"
                size="default"
              >
                {t('common.buttons.create')}
              </Button>
            </div>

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
                    <div className="w-full lg:w-1/4">
                      <SelectOption
                        form={form}
                        name="category"
                        label="Category"
                        options={categories}
                        displayValue={category => locale === 'ar' ? category.nameAr : category.nameEn}
                        valueKey="id"
                        placeholder="Select a category"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="">
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.travel_destination')}
                </div>
                <div className="w-full">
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
              </div>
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
                    <div className="w-full lg:w-1/4">
                      <DatePickerField
                        label={t('components.table.fields.end_date')}
                        name="endDate"
                        form={form}
                        locale={locale}
                        minDate={form.watch('startDate') ? new Date(form.watch('startDate')) : new Date()}
                      />
                    </div>
                  </div>
                </div>
              </div>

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

              {(form.watch('offerType') === 'hotelOnly' || form.watch('offerType') === 'fullPackage') && form.watch('fromCode') && form.watch('toCode') && (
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

                    {selectedDepartureFlight && (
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
          </form>
        </Form>
      </div>
    </div>
  );
}