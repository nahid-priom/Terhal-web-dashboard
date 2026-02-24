"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/common/button";
import { Checkbox } from "@/components/common/checkbox";
import { Input } from "@/components/common/input";
import { toast } from "@/components/hooks/common/use-toast";
import { useFlights } from "@/components/hooks/flights/useFlights";
import { useHotels } from "@/components/hooks/hotels/useHotels";
import { useOffer } from "@/components/hooks/offers/useOffer";
import { useUpdateOffer } from "@/components/hooks/offers/useUpdateOffer";
import AmadeusFlightDrawer from "@/components/offers/AmadeusFlightDrawer";
import FlightSection from "@/components/offers/FlightSection";
import { formatDateToLocalISOString } from "@/utils/dateUtils";
import CreateResponseSchema from "@/validations/CreateResponseSchema";
import { useHotelSearchBooking } from "@/components/hooks/hotels/useHotelSearchBooking";
import HotelSection from "@/components/offers/HotelSection";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../common/form";
import { Label } from "../common/label";
import { Departure, Edit as EditIcon, Return } from "../icons";
import { useRequest } from "../hooks/requests/useRequest";
import { useCities } from "../hooks/cities/useCities";
import { dateFormatterUTC } from "@/utils/date";
import FlightDetails from "../unauth/common/FlightDetails";
import { isEqual, normalizeRequestOfferForCompare } from "@/utils/Helpers";

export default function EditResponseForm({
  responseId,
  locale,
  requestId,
}: {
  responseId: string;
  locale: string;
  requestId: string;
}) {
  const { mutateAsync: updateOffer } = useUpdateOffer();
  const router = useRouter();
  const [isFlightModalOpen, setIsFlightModalOpen] = useState(false);
  const [editingFlightIndex, setEditingFlightIndex] = useState<number | null>(null);
  const [lastAmadeusData, setLastAmadeusData] = useState<string>("");
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const { loading: flightLoading, flights: amadeusFlights, getFlights, updateFlight, addFlight } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();

  const { mutateAsync: searchHotels, isPending: isHotelSearchLoading } = useHotelSearchBooking();
  const { data: offer, refetch: refetchOffer } = useOffer(responseId);
  const { data: hotels } = useHotels(offer?.to?.code || "");
  const { data: request } = useRequest(requestId);
  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);
  // const [isHotelSearchLoading, setIsHotelSearchLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // const hotelSearch = useHotelSearchBooking();
  const { cities, getCities } = useCities();
  const [fromCityLabel, setFromCityLabel] = useState<string>('');
  const [toCityLabel, setToCityLabel] = useState<string>('');
  const t = useTranslations("translations");
  const [showLoadMore, setShowLoadMore] = useState(true)
  const flights = offer?.servicesIncluded?.flights || [];

  const form = useForm({
    resolver: yupResolver(CreateResponseSchema(t)),
    mode: "onBlur",
    defaultValues: {
      name: offer?.name || "",
      description: offer?.description,
      expireDuration: offer?.expireDuration,
      totalPrice: offer?.totalPrice,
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
          pieces: (flight as any)?.pieces || 0,
          segments: flight.segments?.map((segment: any) => ({
            segmentNumber: segment.segmentNumber || undefined,
            flightNumber: segment.flightNumber || undefined,
            airline: segment.airline?.id || "",
            luggageKG: segment.luggageKG ? Number(segment.luggageKG) : 0,
            pieces: (flight as any)?.pieces || (segment as any)?.pieces || 0,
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
          rooms: offer?.servicesIncluded?.hotel?.room || offer?.servicesIncluded?.hotel?.rooms,
        },
      },
    },
  });



  const originalRequestOfferRef = useRef<any>(null);
  useEffect(() => {
    if (offer && !originalRequestOfferRef.current) {
      originalRequestOfferRef.current = {
        name: offer.name,
        description: offer.description,
        expireDuration: offer.expireDuration,
        totalPrice: offer.totalPrice,
        status: offer.status,
        offerType: offer.offerType,
        from: offer.from?.id,
        to: offer.to?.id,
        startDate: offer.startDate,
        endDate: offer.endDate,
        price: offer.price,
        servicesIncluded: {
          flights: offer.servicesIncluded?.flights?.map((f: any) => f.id),
          hotel: {
            room:
              offer.servicesIncluded?.hotel?.room ||
              offer.servicesIncluded?.hotel?.rooms,
          },
        },
      };
    }
  }, [offer]);

  useEffect(() => {
    if (offer) {
      // Initialize selected flights from offer data
      const flights = offer?.servicesIncluded?.flights || [];
      const departureFlight = flights.find(f => f.flightType === 'departure');
      const returnFlight = flights.find(f => f.flightType === 'inbound');

      if (departureFlight) {
        setSelectedDepartureFlight(departureFlight);
      }
      if (returnFlight) {
        setSelectedReturnFlight(returnFlight);
      }

      // First initialize selectedHotel if it exists in the offer
      if (offer?.servicesIncluded?.hotel?.data && !selectedHotel) {
        // For initial render, set selectedHotel directly from offer data
        setSelectedHotel({
          ...offer.servicesIncluded.hotel.data,
          rooms: offer.servicesIncluded?.hotel?.room || offer.servicesIncluded.hotel.rooms
        });
      }

      // Only proceed with form reset if hotels are loaded
      if (hotels && hotels.length > 0) {
        // Get current form values to preserve any unsaved changes
        const currentValues = form.getValues();

        form.reset({
          // Keep existing form values for fields the user might have changed
          ...currentValues,
          // Only update the offer data that's needed but don't override user changes
          name: currentValues.name || offer?.name || "",
          description: currentValues.description || offer?.description,
          expireDuration: currentValues.expireDuration || offer?.expireDuration,
          totalPrice: currentValues.totalPrice || offer?.totalPrice,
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
              pieces: (flight as any)?.pieces || 0,
              segments: flight.segments?.map((segment: any) => ({
                segmentNumber: segment.segmentNumber || undefined,
                flightNumber: segment.flightNumber || undefined,
                airline: segment.airline?.id || "",
                luggageKG: segment.luggageKG ? Number(segment.luggageKG) : 0,
                pieces: (flight as any)?.pieces || (segment as any)?.pieces || 0,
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
              rooms: currentValues.servicesIncluded?.hotel?.rooms && (currentValues.servicesIncluded?.hotel?.rooms?.length || 0) > 0 ? currentValues.servicesIncluded?.hotel?.rooms : offer.servicesIncluded?.hotel?.room && offer.servicesIncluded?.hotel?.room.length > 0 ? offer.servicesIncluded?.hotel?.room : offer?.servicesIncluded?.hotel?.rooms,
            },
          },
        });


      }
    }
  }, [offer, hotels, selectedHotel]);


  const amadeusSearch = async (flightType: string = "departure") => {
    setLastAmadeusData(flightType);
    const from = offer?.from.code;
    const to = offer?.to.code;
    const startDate = offer?.startDate;
    const endDate = offer?.endDate;

    // Calculate total passengers by summing adults, children, and infants
    const adultCount = request?.travelers?.adult ?? 0;
    const childrenCount = request?.travelers?.children ?? 0;
    const infantCount = request?.travelers?.infant ?? 0;
    const totalPassengers = adultCount + childrenCount + infantCount;

    // Validate required fields
    if (!from || !to || !startDate) {
      toast({
        variant: "error",
        description: "Please fill all fields",
      });
      return;
    }

    // Ensure startDate is a valid Date object
    const startDateObj = new Date(startDate);
    if (isNaN(startDateObj.getTime())) {
      toast({
        variant: "error",
        description: "Invalid start date",
      });
      return;
    }
    const flight_route_type = sessionStorage.getItem('flight_route_type')
    let params: any = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: formatDateToLocalISOString(startDateObj),
      adults: totalPassengers.toString(),
      ...(flight_route_type && { flightTransit: flight_route_type })
    };

    if (flightType === "inbound") {
      params = {
        originLocationCode: to,
        destinationLocationCode: from,
        departureDate: formatDateToLocalISOString(startDateObj),
        adults: totalPassengers.toString(),
        ...(flight_route_type && { flightTransit: flight_route_type })
      };
    }

    // Add timestamp to force new request each time
    params.timestamp = new Date().getTime();

    // Construct API query params
    params = new URLSearchParams(params);

    let waitingToast: { dismiss: () => void } | null = null;
    try {
      waitingToast = toast({
        description: 'Searching flights... This may take up to few seconds.',
      });
      if (flightType === 'departure') {
        await getFlights(params.toString());
      } else {
        await getReturnFlights(params.toString())
      }
    } catch (error: any) {
      console.error("Error fetching flights:", error);
      const errorMessage = error?.message?.includes('timeout')
        ? 'Flight search is taking longer than expected. Please try again.'
        : 'error fetching data';
      toast({
        variant: "error",
        description: errorMessage,
      });
    }
  };

  const departureAmadeusSearch = async () => {
    await amadeusSearch("departure");
  };

  const returnAmadeusSearch = async () => {
    await amadeusSearch("inbound");
  };

  const handleFlightSelection = (selectedFlight: any, flightType: string) => {
    if (!selectedFlight) {
      return;
    }
    console.log({ selectedFlight })
    const existingFlights = form.getValues('servicesIncluded.flights') || [];

    // Update only the selected flight type (departure or return)
    const updatedFlights = existingFlights.map((flight: any) =>
      flight.flightType === flightType
        ? {
          amadeusOffer: selectedFlight?.amadeusOffer || null,
          flightType,
          flightNumber: selectedFlight?.flightNumber || '',
          segments: mapSegments(
            (selectedFlight?.segments || []).map((s: any) => ({
              ...s,
              pieces: (typeof selectedFlight?.pieces === 'number' && selectedFlight.pieces > 0)
                ? selectedFlight.pieces
                : (s?.pieces || 0),
            }))
          ),
          class: selectedFlight?.class || 'economy',
          luggage: selectedFlight?.luggage || 0,
          pieces: (selectedFlight as any)?.pieces || 0,
          carryOnPieces: selectedFlight?.carryOnPieces || 0,
        }
        : { ...flight },
    );

    // If no previous flight of this type existed, add the new one
    if (!existingFlights.some(f => f.flightType === flightType)) {
      updatedFlights.push({
        amadeusOffer: selectedFlight?.amadeusOffer || null,
        flightType,
        flightNumber: selectedFlight?.flightNumber || '',
        segments: mapSegments(
          (selectedFlight?.segments || []).map((s: any) => ({
            ...s,
            pieces: (typeof selectedFlight?.pieces === 'number' && selectedFlight.pieces > 0)
              ? selectedFlight.pieces
              : (s?.pieces || 0),
          }))
        ),
        class: selectedFlight?.class || 'economy',
        luggage: selectedFlight?.luggage || 0,
        pieces: selectedFlight?.pieces || 0,
        carryOnPieces: selectedFlight?.carryOnPieces || 0,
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

  const mapSegments = (segments: any[]) => {
    return segments.map((segment: any, index: number) => ({
      ...segment,
      segmentNumber: index + 1,
      flightNumber: segment.flightNumber || '',
      airline: segment?.airline?.id || '',
      luggageKG: segment.luggageKG ? Number(segment.luggageKG) : 0,
      pieces: (typeof segment?.pieces === 'number') ? segment.pieces : (parseInt(segment?.pieces) || 0),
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
        flights[index].class = flights[index].class || 'economy';
      }
    }

    // Always reset lastAmadeusData and make the API call when editing a flight
    setLastAmadeusData("");

    // Then trigger the Amadeus search, force it by using a timestamp to avoid caching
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

  const handleFlightSave = async (updatedFlight: any) => {

    try {
      delete updatedFlight.id;
      if (
        editingFlightIndex !== null &&
        flights.length > 0 &&
        flights[editingFlightIndex] &&
        flights[editingFlightIndex]?.id
      ) {
        const mapSegments = (segments: any[]) =>
          segments.map((segment: any, index: number) => ({
            segmentNumber: index + 1,
            flightNumber: segment.flightNumber || "",
            airline: segment?.airline?.id || "",
            luggageKG: updatedFlight?.luggage || 0,
            pieces:
              (typeof updatedFlight?.pieces === 'number')
                ? updatedFlight.pieces
                : (typeof segment?.pieces === 'number')
                  ? segment.pieces
                  : (parseInt((segment as any)?.pieces) || 0),
            from: {
              airport: segment?.from?.airport?.id || null,
              city: segment?.from?.city?.id || "",
              date: segment?.from?.date || "",
              hour: segment?.from?.hour || "",
            },
            to: {
              airport: segment?.to?.airport?.id || null,
              city: segment?.to?.city?.id || "",
              date: segment?.to?.date || "",
              hour: segment?.to?.hour || "",
            },
            durationMinutes: segment.durationMinutes || 0,
            class: updatedFlight?.class || 'economy',
          }));

        // Update only the departure flight
        const flightData = {
          amadeusOffer: flights[editingFlightIndex]?.amadeusOffer || null,
          flightType: flights[editingFlightIndex]?.flightType,
          flightNumber: updatedFlight?.flightNumber || "",
          segments: mapSegments(updatedFlight?.segments || []),
          class: updatedFlight?.class || 'economy',
          luggage: updatedFlight?.luggage || 0,
          pieces: (typeof updatedFlight?.pieces === 'number')
            ? updatedFlight.pieces
            : (updatedFlight?.segments?.[0]?.pieces || 0),
          carryOnPieces: updatedFlight?.carryOnPieces || 0,
        };
        if (flights[editingFlightIndex]?.flightType === 'departure') {

          setSelectedDepartureFlight(flightData);
        } else {
          setSelectedReturnFlight(flightData);

        }
        await updateFlight(flights[editingFlightIndex]?.id, flightData);

        // Update only the flights in the form state without refetching the entire offer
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

        // Only refresh flight data
        await refetchOffer();
      }
    } catch (error) {
      console.error("Error saving flight:", error);
    } finally {
      setEditingFlightIndex(null);
      setIsFlightModalOpen(false);
    }
  };


  const handleSearchHotels = async (searchQuery?: string, page: number = 1, rating?: number) => {
    const startDate = request?.startDate || form.getValues("startDate");
    const endDate = request?.endDate || form.getValues("endDate");

    if (!request?.to?.label) {
      toast({
        variant: "error",
        description: "Destination city is required",
      });
      return [];
    }

    if (!startDate || !endDate) {
      toast({
        variant: "error",
        description: t("validationMessages.please_fill_all_fields"),
      });
      return [];
    }

    // Keep the same variables
    const cityName = request?.to?.label || '';
    const countryName = request?.to?.country?.label || '';

    // --------------------------------------------
    //  FIXED: Proper Unified Search Query Format  
    // --------------------------------------------

    let finalSearchQuery = "";

    if (searchQuery && searchQuery.trim().length > 0) {
      const trimmed = searchQuery.trim().toLowerCase();
      const cityLower = cityName.toLowerCase();
      const countryLower = countryName.toLowerCase();

      // لو الـ user كتب city أو country جوه searchQuery → نشيلهم
      let hotelName = trimmed;
      hotelName = hotelName.replace(cityLower, '').trim();
      hotelName = hotelName.replace(countryLower, '').trim();
      hotelName = hotelName.replace(/\s+/g, ' ').trim();

      // لو فيه اسم فندق
      if (hotelName.length > 0) {
        finalSearchQuery = `${cityName} - ${countryName} - ${hotelName}`;
      } else {
        finalSearchQuery = `${cityName} - ${countryName}`;
      }

    } else {
      // مفيش searchQuery → city + country فقط
      finalSearchQuery = `${cityName} - ${countryName}`;
    }

    // Special case for Kuwait
    if (finalSearchQuery.includes('kuwait city kuwait') || finalSearchQuery.includes('kuwait city - kuwait')) {
      if (searchQuery && searchQuery.trim().length > 0) {
        const trimmed = searchQuery.trim();
        finalSearchQuery = `${trimmed} - kuwait, kuwait`
      } else {
        finalSearchQuery = 'kuwait kuwait'
      }
    }

    console.log({ cityName, countryName, finalSearchQuery });

    const ratings: Record<number, string> = {
      1: 'ONE',
      2: "TWO",
      3: "THREE",
      4: "FOUR",
      5: "FIVE"
    };

    const payload = {
      searchQuery: finalSearchQuery,
      arrival_date: formatDateToLocalISOString(new Date(startDate)),
      departure_date: formatDateToLocalISOString(new Date(endDate)),
      page,
      ...(rating && { star_ratings: [ratings[rating]] }),
    };

    try {
      const response = await searchHotels(payload) as any[];


      if (!response?.length || response.length <= 10) {
        setShowLoadMore(false);
      } else {
        setShowLoadMore(true);
      }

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
      console.log({ hotelsData });
      return hotelsData;

    } catch (error: any) {
      console.error('Error searching hotels:', error);

      if (error?.response?.status !== 404) {
        toast({
          variant: "error",
          description: "Error searching hotels",
        });
      }
      return [];
    }
  };


  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;
    form.setValue('servicesIncluded.hotel', {
      data: undefined,
      rooms: [],
    });

    setSelectedHotel(hotel);

    form.setValue('servicesIncluded.hotel.data', hotel.id);

    if (Array.isArray(hotel.rooms) && hotel.rooms.length > 0) {
      form.setValue('servicesIncluded.hotel.rooms', hotel.rooms);


    }
    console.log({ hotelSelected: form.watch('servicesIncluded.hotel') })
  }, [form]);



  // Add validation before submission
  const validateBeforeSubmit = () => {
    const offerType = form.getValues('offerType');
    const servicesIncluded = form.getValues('servicesIncluded') || {};
    const hotel = servicesIncluded.hotel?.data;
    const hotelRooms = servicesIncluded.hotel?.rooms;
    console.log({ hotelRooms })
    const flights = servicesIncluded.flights || [];
    const roundTrip = request?.roundTrip;
    const expireDuration = form.getValues('expireDuration');

    // Validate expireDuration
    if (!expireDuration || expireDuration < 10 || expireDuration > 1440) {
      toast({
        variant: "error",
        description: "Expiration time is required and must be between 10 and 1440 minutes",
      });
      return false;
    }
    console.log({ servicesIncluded });
    // Hotel validation for hotel-only and full package
    if (offerType === 'hotelOnly' || offerType === 'fullPackage') {
      if (!hotel) {
        toast({
          variant: "error",
          description: "Hotel is required",
        });
        return false;
      }

      if (!hotelRooms?.length) {
        toast({
          variant: "error",
          description: "Please select at least one room for the hotel",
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

      // For flightOnly, we don't require a return flight even if roundTrip is true
    }

    // Full package validation
    if (offerType === 'fullPackage') {
      // Validate at least one flight exists
      if (!flights.length || !flights[0]) {
        toast({
          variant: "error",
          description: "At least one flight is required for full package offers",
        });
        return false;
      }

      // Only validate return flight if roundTrip is true for full packages
      if (roundTrip && !flights.some(flight => flight.flightType === 'inbound')) {
        toast({
          variant: "error",
          description: "Return flight is required for round trip packages",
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

    setIsSubmitting(true);

    try {
      const { offerType, servicesIncluded } = data;

      // Clean up payload based on offer type
      if (offerType === "flightOnly") {
        delete servicesIncluded.hotel;
      } else if (offerType === "hotelOnly") {
        delete servicesIncluded.flights;
      }

      if (data.price) {
        delete (data.price as Partial<typeof data.price>).adult;
        delete (data.price as Partial<typeof data.price>).children;
        delete (data.price as Partial<typeof data.price>).infant;

        // Check if price object is now empty
        if (Object.keys(data.price).length === 0) {
          (data as Partial<typeof data>).price = undefined;
        }
      }

      const updatedServicesIncluded = {
        ...servicesIncluded,
        flights: servicesIncluded?.flights?.map((f: any) => f.id),
        hotel: {
          ...servicesIncluded.hotel,
          room: servicesIncluded?.hotel?.room
        }
      };

      const { ...rest } = {
        ...data,
        servicesIncluded: updatedServicesIncluded,
      };

      const payload = {
        ...rest,
        request: requestId,
        quantity:
          (request?.travelers?.adult || 0) +
          (request?.travelers?.children || 0) +
          (request?.travelers?.infant || 0),
      };
      await updateOffer({ id: offer?.id, data: payload });

      router.push(`/${locale}/panel/requests/${requestId}`);
    } catch (error) {
      console.error("Error updating offer:", error);
      toast({
        variant: "error",
        description: "Error updating offer. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t("components.table.fields.edit_response")}</div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                type="button"
                onClick={() =>
                  router.push(`/${locale}/panel/requests/${requestId}`)
                }
              >
                <p>{t("common.buttons.cancel")}</p>
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                <p>{isSubmitting ? t("common.buttons.saving") || "Saving..." : t("common.buttons.save")}</p>
              </Button>
            </div>
          </div>

          {(offer?.offerType === "fullPackage" ||
            offer?.offerType === "hotelOnly") && (
              <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                  {t("components.table.fields.hotel")}
                </div>

                <div className="w-full lg:w-2/4 lg:min-w-[450px]">
                  <div className="mb-5 hidden items-center rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal">
                    <Checkbox name="withoutHotel" />
                    <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                      {t("components.table.fields.without_hotel")}
                    </Label>
                  </div>

                  <HotelSection
                    title={t("components.table.fields.hotel")}
                    isOpen={isHotelModalOpen}
                    setIsOpen={setIsHotelModalOpen}
                    selectedHotel={selectedHotel}
                    onHotelSelect={handleHotelSelection}
                    showLoadMore={showLoadMore}
                    hotels={searchedHotels}
                    isLoading={isHotelSearchLoading}
                    handleSearch={handleSearchHotels}
                    locale={locale}
                    startDate={new Date(offer?.startDate || "")}
                    endDate={new Date(offer?.endDate || "")}
                    fromCity={fromCityLabel}
                    toCity={offer?.to?.label}
                  />
                </div>
              </div>
            )}

          {(offer?.offerType === "fullPackage" ||
            offer?.offerType === "flightOnly") && (
              <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                  {t("components.table.fields.flight")}
                </div>

                <div className="w-full lg:w-1/2">
                  {flights?.map((flight: any, index: number) => (
                    <div className="mb-3" key={flight.id}>
                      <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
                        {flight.flightType === "departure" && (
                          <div className="flex items-center gap-2">
                            <Departure />
                            <div className="text-2xl font-semibold text-[#497D83]">
                              {t("components.table.fields.departure")}
                            </div>
                          </div>
                        )}
                        {flight.flightType === "inbound" && request?.roundTrip && (
                          <div className="flex items-center gap-2">
                            <Return />
                            <div className="text-2xl font-semibold text-[#497D83]">
                              {t("components.table.fields.return")}
                            </div>
                          </div>
                        )}

                        <div
                          className="hover:cursor-pointer text-red-500"
                          onClick={() => handleEditFlight(index)}
                        >
                          <EditIcon />
                        </div>
                      </div>
                      {/* Only render return flight card if roundTrip is true */}
                      {(flight.flightType !== "inbound" || request?.roundTrip) && (
                        <FlightDetails key={flight.id} t={t} flight={flight} locale={locale} />
                      )}
                    </div>
                  ))}
                </div>

                <div className="w-full lg:w-1/2">
                  {!flights?.some(flight => flight.flightType === 'departure') && (
                    <FlightSection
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

                  {!flights?.some(flight => flight.flightType === 'departure') &&
                    !flights?.some(flight => flight.flightType === 'inbound') &&
                    request?.roundTrip && (
                      <div className="my-3 h-px w-full bg-[#497D83]"></div>
                    )}

                  {!flights?.some(flight => flight.flightType === 'inbound') &&
                    request?.roundTrip && (
                      <FlightSection
                        offerData={{ endDate: null, fromCode: null, startDate: null, toCode: null }}
                        title={t('components.table.fields.return')}
                        isOpen={isReturnModalOpen}
                        setIsOpen={setIsReturnModalOpen}
                        selectedFlight={selectedReturnFlight}
                        onFlightSelect={(flight: any) => handleFlightSelection(flight, 'inbound')}
                        flights={amadeusReturnFlights}
                        flightLoading={flightLoading}
                        handleSearch={returnAmadeusSearch}
                        type="return"
                        locale={locale}
                      />
                    )}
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
                    flights={editingFlightIndex == 0 ? amadeusFlights : amadeusReturnFlights}
                    flightLoading={editingFlightIndex == 0 ? flightLoading : returnFlightLoading}
                    onSaveFlight={handleFlightSave}
                    handleSearch={editingFlightIndex == 0 ? departureAmadeusSearch : returnAmadeusSearch}
                    initialClass={form.getValues('servicesIncluded.flights')?.[editingFlightIndex]?.class || 'economy'}
                    initialLuggage={
                      (form.getValues('servicesIncluded.flights')?.[editingFlightIndex]?.segments?.[0]?.luggageKG) || 0
                    }

                    initialSelectedFlight={editingFlightIndex === 0 ? selectedDepartureFlight : selectedReturnFlight}
                  />
                )}

              </div>
            )}

          <div className="my-4 w-full lg:w-1/4">
            <div className="w-full">
              <Label>{t("components.table.fields.total_price")}</Label>
              <Input
                placeholder={t("components.table.fields.enterPrice")}
                {...form.register("totalPrice")}
                className="rtl:font-english-medium"
              />
            </div>
          </div>
          <div className="my-4 w-full lg:w-1/4">
            <FormField
              control={form.control}
              name="expireDuration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("components.table.fields.expiration_time")}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={t("components.table.fields.minutes")}
                      value={field.value || ""}
                      className="rtl:font-english-medium"
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "") {
                          field.onChange(0);
                          form.clearErrors("expireDuration");
                        } else {
                          const numValue = Number(value);
                          if (!isNaN(numValue)) {
                            field.onChange(numValue);
                            // Clear error if value is valid
                            if (numValue >= 10 && numValue <= 1440) {
                              form.clearErrors("expireDuration");
                            }
                          }
                        }
                      }}
                      onBlur={field.onBlur}
                    />
                  </FormControl>
                  <p className="text-xs  text-muted-foreground">
                    {t("components.table.fields.expiration_time_help")}
                  </p>
                  <FormMessage className="text-red-500" />
                </FormItem>
              )}
            />
          </div>

          <div className="my-4 w-full lg:w-1/2 ">
            <Label>{t("components.table.fields.specialNote")}</Label>
            <textarea
              placeholder={t("components.table.fields.description")}
              rows={5}
              {...form.register("description")}
              className="mt-3 w-full rounded-lg border border-gray-300 p-3 text-sm "
            ></textarea>
          </div>
        </form>
      </Form>
    </div>
  );
}
