"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import type { ICreateOffer } from "@/apis/offers";
import { Checkbox } from "@/components/common/checkbox";
import DatePickerField from "@/components/common/datePickerField";
import { Input } from "@/components/common/input";
import { useToast } from "@/components/hooks/common/use-toast";
import { useFlights } from "@/components/hooks/flights/useFlights";
import { useCreateOffer } from "@/components/hooks/offers/useCreateOffer";
import { useRequest } from "@/components/hooks/requests";
import AmadeusFlightDrawer from "@/components/offers/AmadeusFlightDrawer";
import RequestCard from "@/components/requests/RequestCard";
import AmadeusAirlineCard from "@/components/unauth/common/AmadeusAirlineCard";
import { formatDateToLocalISOString } from "@/utils/dateUtils";
import CreateResponseSchema from "@/validations/CreateResponseSchema";
import HotelSection from "@/components/offers/HotelSection";
import { useHotelSearchBooking } from "@/components/hooks/hotels/useHotelSearchBooking";

import { Button } from "../common/button";
import { Form } from "../common/form";
import { Label } from "../common/label";
import { Departure, Plus, Return } from "../icons";
import CustomDatePicker from "@/components/common/dateRangePicker";
import MultiCheckboxGroup from "../common/MultiCheckboxGroup";
import { useCategories } from "../hooks/categories/useCategories";
import { toUTCDate } from "@/utils/date";

export default function CreateResponse({
  requestId,
  locale,
}: {
  requestId: string;
  locale: string;
}) {
  const createOffer = useCreateOffer('new response');
  const {
    loading: flightLoading,
    flights: amadeusFlights,
    getFlights,
  } = useFlights();
  const {
    loading: returnFlightLoading,
    returnFlights: amadeusReturnFlights,
    getReturnFlights,
  } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] =
    useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const { data: request } = useRequest(requestId);
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations("translations");
  const [selectedRooms, setSelectedRooms] = useState<any[]>([]);
  const { getCategories, categories } = useCategories();
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);
  const [isHotelSearchLoading, setIsHotelSearchLoading] = useState(false);
  const hotelSearch = useHotelSearchBooking();

  // Pass request info to validation schema context when creating the form
  const form = useForm({
    resolver: yupResolver(CreateResponseSchema(t)),
    mode: "onBlur",
    defaultValues: {},
    context: {
      $requestInfo: {
        offerType: request?.offerType,
        roundTrip: request?.roundTrip
      },
      $offerType: request?.offerType
    }
  });

  const {
    formState: { errors },
  } = form;

  // Update form context when request data changes
  useEffect(() => {
    if (request) {
      form.clearErrors();
      // Re-create the form with updated context
      form.reset(form.getValues(), {
        keepValues: true,
        keepDirty: true,
        keepErrors: false,
        keepIsSubmitted: false,
        keepTouched: false,
        keepIsValid: false,
        keepSubmitCount: false,
      });
    }
  }, [request, form]);

  // Add validation before submission
  const validateBeforeSubmit = () => {
    const { offerType, roundTrip } = request || {};
    const servicesIncluded = form.getValues('servicesIncluded') || {};
    const hotel = servicesIncluded.hotel?.data;
    const hotelRooms = servicesIncluded.hotel?.rooms || [];
    const flights = servicesIncluded.flights || [];
    const expireDuration = form.getValues('expireDuration');

    // Validate expireDuration
    if (!expireDuration || expireDuration < 10 || expireDuration > 1440) {
      toast({
        variant: "error",
        description: "Expiration time is required and must be between 10 and 1440 minutes",
      });
      return false;
    }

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

      // For flightOnly, we don't require a return flight even if roundTrip is true
      if (roundTrip && !flights[1]) {
        toast({
          variant: "error",
          description: "Return flight is required for round trip packages",
        });
        return false;
      }
    }

    // Full package validation
    if (offerType === 'fullPackage') {
      // Validate at least one flight exists
      if (!hotel && !flights.length || !flights[0]) {
        setTimeout(() => {
          toast({
            variant: "error",
            description: "Hotel And At least one flight is required for full package offers",
          });
        }, 3000); // Show this message after 3 seconds
        return false;
      }

      // Validate hotel exists
      if (!hotel) {
        toast({
          variant: "error",
          description: "Hotel is required for full package offers",
        });
        return false;
      }

      // Validate hotel room exists
      if (!hotelRooms.length) {
        toast({
          variant: "error",
          description: "Please select at least one room for the hotel",
        });
        form.setValue("servicesIncluded.hotel.data", undefined);
        form.setValue("servicesIncluded.hotel.rooms", []);
        setSelectedHotel(null);
        return false;
      }



      // Validate return flight for round trips in full packages only
      if (roundTrip && !flights[1]) {
        toast({
          variant: "error",
          description: "Return flight is required for round trip packages",
        });
        return false;
      }
    }

    return true;
  };

  // const onSubmit = async (data: any) => {
  //   // Run additional validations
  //   if (!validateBeforeSubmit()) {
  //     return;
  //   }

  //   const { from, to, startDate, endDate, offerType } = request || {};
  //   const { description, expireDuration, totalPrice, servicesIncluded } = data;

  //   const payload: ICreateOffer = {
  //     name: "offer",
  //     from: from?.id ?? "",
  //     to: to?.id ?? "",
  //     startDate:
  //       request?.dateOption === "MONTH_DURATION"
  //         ? form.getValues("startDate")
  //         : startDate,
  //     endDate:
  //       request?.dateOption === "MONTH_DURATION"
  //         ? form.getValues("endDate")
  //         : endDate,
  //     expireDuration: Number(expireDuration) ?? {},
  //     totalPrice: Number(totalPrice) ?? {},
  //     description: description ?? "",
  //     price: {
  //       adult: Number(totalPrice) ?? {},
  //       children: Number(totalPrice) ?? {},
  //       infant: Number(totalPrice) ?? {},
  //     },
  //     quantity:
  //       (request?.travelers?.adult || 0) +
  //       (request?.travelers?.children || 0) +
  //       (request?.travelers?.infant || 0),
  //     offerType,
  //     servicesIncluded: {
  //       ...servicesIncluded,
  //       hotel: servicesIncluded.hotel ? {
  //         data: servicesIncluded.hotel?.data,
  //         rooms: servicesIncluded.hotel?.rooms
  //       } : undefined,
  //       flights: servicesIncluded.flights || [],
  //     },
  //     images: [],
  //     status: "active",
  //     request: requestId,
  //   };

  //   // Clean up services included based on offerType
  //   if (offerType === "flightOnly") {
  //     delete payload.servicesIncluded.hotel;
  //   } else if (offerType === "hotelOnly") {
  //     delete payload.servicesIncluded.flights;
  //     delete payload.from;
  //   }

  //   if (payload.price) {
  //     delete (payload.price as Partial<typeof payload.price>).adult;
  //     delete (payload.price as Partial<typeof payload.price>).children;
  //     delete (payload.price as Partial<typeof payload.price>).infant;

  //     // Check if price object is now empty
  //     if (Object.keys(payload.price).length === 0) {
  //       (payload as Partial<typeof payload>).price = undefined;
  //     }
  //   }

  //   try {
  //     await createOffer.mutateAsync(payload);
  //     router.push(`/${locale}/panel/requests/${requestId}`);
  //     // toast({
  //     //   variant: "success",
  //     //   description: "Response created successfully!",
  //     // });
  //   } catch (error: any) {
  //     console.error("Error creating Response:", error);
  //     toast({
  //       variant: "error",
  //       description:
  //         error?.response?.data?.errors?.[0] ||
  //         error?.message ||
  //         "Something went wrong while creating the Response.",
  //     });
  //   }
  // };
  const onSubmit = async (data: any) => {
    if (!validateBeforeSubmit()) return;

    const { from, to, startDate, endDate, offerType } = request || {};
    const { description, expireDuration, totalPrice, servicesIncluded } = data;

    const hasHotel = servicesIncluded?.hotel?.data;
    const selectedRooms = servicesIncluded?.hotel?.rooms || [];

    if ((offerType === 'hotelOnly' || offerType === 'fullPackage') && hasHotel && selectedRooms.length === 0) {
      toast({
        variant: 'error',
        description: 'Please select at least one hotel room before proceeding.',
      });
      setSelectedHotel(null);
      return;
    }

    // Handle available room types and counts
    if (selectedRooms.length > 0) {
      const availableRoomTypes = selectedRooms.map((room: any) => room.type || room.roomName || 'Unknown');
      const roomAvailability = selectedRooms.reduce((acc: Record<string, number>, room: any) => {
        acc[room.type || room.roomName] = room.count || 1;
        return acc;
      }, {});

      servicesIncluded.hotel.availableRoomTypes = availableRoomTypes;
      servicesIncluded.hotel.roomAvailability = roomAvailability;
    }

    const payload: ICreateOffer = {
      name: "offer",
      from: from?.id ?? "",
      to: to?.id ?? "",
      startDate:
        request?.dateOption === "MONTH_DURATION"
          ? form.getValues("startDate")
          : startDate,
      endDate:
        request?.dateOption === "MONTH_DURATION"
          ? form.getValues("endDate")
          : endDate,
      expireDuration: Number(expireDuration) ?? {},
      totalPrice: Number(totalPrice) ?? {},
      description: description ?? "",
      price: {
        adult: Number(totalPrice) ?? {},
        children: Number(totalPrice) ?? {},
        infant: Number(totalPrice) ?? {},
      },
      quantity:
        (request?.travelers?.adult || 0) +
        (request?.travelers?.children || 0) +
        (request?.travelers?.infant || 0),
      offerType,
      servicesIncluded: {
        ...servicesIncluded,
        hotel: servicesIncluded.hotel ? {
          data: servicesIncluded.hotel.data,
          room: selectedRooms,
          availableRoomTypes: servicesIncluded.hotel.availableRoomTypes,
          roomAvailability: servicesIncluded.hotel.roomAvailability
        } : undefined,
        flights: servicesIncluded.flights || [],
      },
      images: [],
      status: "active",
      request: requestId,
      isRefundable: data.isRefundable || false
    };
    //  تجهيز الفئات والصور
    if (Array.isArray(data.category)) {
      payload.category = data.category
        .map((c: any) => (typeof c === 'object' && c !== null ? String(c.id ?? '') : String(c)))
        .filter(Boolean);
    }

    // Remove unnecessary data
    if (offerType === "flightOnly") {
      delete payload.servicesIncluded.hotel;
    } else if (offerType === "hotelOnly") {
      delete payload.servicesIncluded.flights;
      delete payload.from;
    }

    try {
      await createOffer.mutateAsync(payload);
      router.push(`/${locale}/panel/requests/${requestId}`);
      toast({
        variant: "success",
        description: "Response created successfully!",
      });
    } catch (error: any) {
      console.error("Error creating Response:", error);
      toast({
        variant: "error",
        description:
          error?.response?.data?.errors?.[0] ||
          error?.message ||
          "Something went wrong while creating the Response.",
      });
    }
  };

  const handleFlightSelection = (selectedFlight: any, flightType: string) => {
    if (!selectedFlight) {
      return;
    }

    const mapSegments = (segments: any[]) =>
      segments.map((segment: any, index: number) => ({
        segmentNumber: index + 1,
        flightNumber: segment.flightNumber || "",
        airline: segment?.airline?.id || "",
        luggageKG: selectedFlight.luggage || 0,
        pieces: (typeof selectedFlight?.pieces === 'number' && selectedFlight.pieces > 0)
          ? selectedFlight.pieces
          : (segment?.pieces || 0),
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
        class: typeof segment?.class === 'string' ? segment.class.toLowerCase() : "",
      }));

    // Update only the departure flight
    form.setValue(
      `servicesIncluded.flights[${flightType === "departure" ? 0 : 1}]` as any,
      {
        flightType,
        flightNumber: selectedFlight?.flightNumber || "",
        segments: mapSegments(selectedFlight?.segments || []),
        class: typeof selectedFlight?.class === 'string' ? selectedFlight.class.toLowerCase() : "economy",
        luggage: selectedFlight?.luggage || 0,
        pieces: selectedFlight?.pieces || 0,
      }
    );
    if (flightType === "departure") {
      setSelectedDepartureFlight(selectedFlight);
    } else {
      setSelectedReturnFlight(selectedFlight);
    }
  };

  const departureAmadeusSearch = async () => {
    const from = request?.from.code;
    const to = request?.to.code;
    const startDate = request?.startDate || form.getValues("startDate");
    const endDate = request?.endDate || form.getValues("endDate");

    // Sum all traveler types for total passengers
    const adults = request?.travelers?.adult || 0;
    const children = request?.travelers?.children || 0;
    const infants = request?.travelers?.infant || 0;
    const totalPassengers = adults + children + infants;

    // Validate required fields and date order
    if (!from || !to || !startDate) {
      toast({
        variant: "error",
        description: t("validationMessages.please_fill_all_fields"),
      });
      return;
    }
    const flight_route_type = sessionStorage.getItem('flight_route_type')
    if (endDate && new Date(startDate) > new Date(endDate)) {
      toast({
        variant: "error",
        description: t("validationMessages.start_date_must_be_before_end_date"),
      });
      return;
    }

    const params: any = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: formatDateToLocalISOString(new Date(startDate)),
      adults: totalPassengers, // Use the total passengers count
      ...(flight_route_type && { flightTransit: flight_route_type })
    };

    let waitingToast: { dismiss: () => void } | null = null;
    try {
      waitingToast = toast({
        description: 'Searching flights... This may take up to 5 minutes.',
      });
      await getFlights(new URLSearchParams(params).toString());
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

  const returnAmadeusSearch = async () => {
    const from = request?.from.code;
    const to = request?.to.code;
    const startDate = request?.endDate || form.getValues("endDate");
    const flight_route_type = sessionStorage.getItem('flight_route_type')
    // Sum all traveler types for total passengers
    const adults = request?.travelers?.adult || 0;
    const children = request?.travelers?.children || 0;
    const infants = request?.travelers?.infant || 0;
    const totalPassengers = adults + children + infants;

    if (!from || !to || !startDate) {
      toast({
        variant: "error",
        description: t("validationMessages.please_fill_all_fields"),
      });
      return;
    }

    const params: any = {
      originLocationCode: to,
      destinationLocationCode: from,
      departureDate: formatDateToLocalISOString(new Date(startDate)),
      adults: totalPassengers, // Use the total passengers count
      ...(flight_route_type && { flightTransit: flight_route_type })
    };

    let waitingToast: { dismiss: () => void } | null = null;
    try {
      waitingToast = toast({
        description: 'Searching flights... This may take up to 5 minutes.',
      });
      await getReturnFlights(new URLSearchParams(params).toString());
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

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (
      request?.dateOption === "MONTH_DURATION" &&
      request?.month &&
      request?.durationInDays
    ) {
      setIsReady(true);
    }
  }, [request]);

  useEffect(() => {
    if (isReady && request) {
      const today = new Date();
      const year = today.getFullYear();
      const startDate = new Date(year, request.month - 1);

      // If current month, use today as start date, otherwise use first available date of selected month
      const initialStartDate =
        request.month === today.getMonth() + 1 ? today : startDate;
      const initialEndDate = new Date(initialStartDate);
      initialEndDate.setDate(
        initialStartDate.getDate() + request.durationInDays - 1
      );

      form.setValue("startDate", toUTCDate(initialStartDate));
      form.setValue("endDate", toUTCDate(initialEndDate));
    }
  }, [isReady, request, form]);

  const handleSearchHotels = async (searchQuery?: string, page: number = 1) => {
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

    setIsHotelSearchLoading(true);

    // Get city and country information from request data
    const cityName = request?.to?.label || '';
    const countryName = request?.to?.country?.label || '';

    // Format searchQuery as: ${city} - ${country} - ${name}(optional)
    let finalSearchQuery = `${cityName} - ${countryName}`;
    if (searchQuery && searchQuery.trim()) {
      // Check if searchQuery already contains city and country format
      const hasDashFormat = searchQuery.includes(' - ');
      if (hasDashFormat) {
        // If it already has the format, use it as is
        finalSearchQuery = searchQuery.trim();
      } else {
        // Check if searchQuery contains city or country names to avoid duplication
        const searchQueryLower = searchQuery.toLowerCase().trim();
        const cityNameLower = cityName.toLowerCase();
        const countryNameLower = countryName.toLowerCase();

        // If searchQuery contains city or country names, format it properly
        if (searchQueryLower.includes(cityNameLower) || searchQueryLower.includes(countryNameLower)) {
          // If it contains city/country but doesn't have proper dashes, format it
          if (!searchQuery.includes(' - ')) {
            // Extract hotel name by removing city and country
            let hotelName = searchQuery.trim();
            if (searchQueryLower.includes(cityNameLower)) {
              hotelName = hotelName.replace(new RegExp(cityName, 'gi'), '').trim();
            }
            if (searchQueryLower.includes(countryNameLower)) {
              hotelName = hotelName.replace(new RegExp(countryName, 'gi'), '').trim();
            }
            // Clean up extra spaces
            hotelName = hotelName.replace(/\s+/g, ' ').trim();

            if (hotelName) {
              finalSearchQuery = `${cityName} - ${countryName} - ${hotelName}`;
            } else {
              finalSearchQuery = `${cityName} - ${countryName}`;
            }
          } else {
            finalSearchQuery = searchQuery.trim();
          }
        } else {
          // If it's just a hotel name, append it to the city-country format
          finalSearchQuery = `${cityName} - ${countryName} - ${searchQuery.trim()}`;
        }
      }
    }

    const payload = {
      arrival_date: formatDateToLocalISOString(new Date(startDate)),
      departure_date: formatDateToLocalISOString(new Date(endDate)),
      searchQuery: finalSearchQuery,
      page: page || 1,
    };

    try {
      const response = await hotelSearch.mutateAsync(payload);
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
      setIsHotelSearchLoading(false);
      return hotelsData;
    } catch (error: any) {
      console.error('Error searching hotels:', error);
      setIsHotelSearchLoading(false);
      // Don't show toast if it's a 404 error
      if (error?.response?.status !== 404) {
        toast({
          variant: "error",
          description: "Error searching hotels",
        });
      }
      return [];
    }
  };
  const handleHotelSelection = (hotel: any) => {
    if (!hotel) return;

    setSelectedHotel(hotel);
    form.setValue("servicesIncluded.hotel.data", hotel.id);

    // Handle multi-room selection
    const rooms = hotel.rooms || hotel.room || [];

    if (Array.isArray(rooms)) {
      setSelectedRooms(rooms);
      form.setValue("servicesIncluded.hotel.rooms", rooms);
    } else if (rooms && typeof rooms === "object") {
      setSelectedRooms([rooms]);
      form.setValue("servicesIncluded.hotel.rooms", [rooms]);
    }
  };

  // const handleHotelSelection = (hotel: any) => {
  //   if (!hotel) return;

  //   // Store the hotel in component state
  //   setSelectedHotel(hotel);

  //   // Store the hotel ID in the form
  //   form.setValue('servicesIncluded.hotel.data', hotel.id);

  //   // Store complete room details if available
  //   if (hotel.room) {
  //     // Use type assertion to bypass TypeScript errors
  //     (form.setValue as any)('servicesIncluded.hotel.room', hotel.room);
  //   }
  // };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className=" pb-6">
        <Form {...form}>
          <form
            className="w-full space-y-8"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6  py-3">
              <div>Create Response</div>
              <Button type="submit" disabled={createOffer.isPending}>
                {createOffer.isPending ? t("common.buttons.creating") : t("common.buttons.create")}
              </Button>
            </div>

            <div className="px-6">
              <RequestCard data={request} locale={locale} />

              <div className="mt-5 flex w-full gap-4 lg:w-1/2">
                <div className="w-1/2">
                  {isReady && request && (
                    <CustomDatePicker
                      selectedMonth={request?.month}
                      duration={request?.durationInDays}
                      onChange={(range) => {
                        form.setValue("startDate", range.startDate);
                        form.setValue("endDate", range.endDate);
                      }}
                    />
                  )}
                </div>

                {request?.dateOption === "EXACT_DATES" && (
                  <>
                    <div className="w-1/2">
                      {!request?.startDate && (
                        <DatePickerField
                          label={t("components.table.fields.start_date")}
                          name="startDate"
                          form={form}
                          locale={locale}
                          minDate={new Date()}
                        />
                      )}
                    </div>

                    <div className="w-1/2">
                      {!request?.endDate && (
                        <DatePickerField
                          label={t("components.table.fields.end_date")}
                          name="endDate"
                          form={form}
                          locale={locale}
                          minDate={form.watch("startDate") || new Date()}
                        />
                      )}
                    </div>
                  </>
                )}
              </div>
              <div className='my-4  pb-4 '>
                <div
                  className="text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.category')}
                </div>
                <div className="w-full border-b border-[#E4E7EC]">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/2">
                      <MultiCheckboxGroup
                        form={form}
                        name="category"
                        // label={t('components.table.fields.category')}
                        options={categories || []}
                        displayValue={(category: any) => (locale === 'ar' ? category.nameAr : category.nameEn)}
                        valueKey="id"
                      />
                    </div>
                  </div>
                </div>
              </div>
              {/* status of the offer refundable or non-refundable */}
              <div className="flex items-center gap-2 my-3 border-b border-[#E4E7EC] py-3">
                <div>
                  <Checkbox
                    id='isRefund'
                    checked={!!Boolean(form.watch('isRefundable'))}
                    onCheckedChange={(checked) => {
                      form.setValue('isRefundable', Boolean(checked), {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      })
                    }}
                  />
                </div>
                <label htmlFor='isRefund' className="!m-0">{t('components.table.fields.is_refundable')}</label>
              </div>
              {(request?.offerType === "fullPackage" ||
                request?.offerType === "hotelOnly") && (
                  <div>
                    <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                      {t("components.table.fields.hotel")}
                      {(request?.offerType === "hotelOnly" || request?.offerType === "fullPackage") && (
                        <span className="ml-1 text-red-500">*</span>
                      )}
                    </div>
                    <div className="w-full lg:w-1/2">
                      <HotelSection
                        title={t("components.table.fields.hotel")}
                        isOpen={isHotelModalOpen}
                        setIsOpen={setIsHotelModalOpen}
                        selectedHotel={selectedHotel}
                        onHotelSelect={handleHotelSelection}
                        hotels={searchedHotels}
                        isLoading={isHotelSearchLoading}
                        handleSearch={handleSearchHotels}
                        locale={locale}
                        startDate={form.watch("startDate") || request?.startDate}
                        endDate={form.watch("endDate") || request?.endDate}
                        fromCity={request?.from?.label || ""}
                        toCity={request?.to?.label || ""}
                      />
                      {errors.servicesIncluded?.hotel?.data && (
                        <p className="mt-1 text-xs text-red-500">
                          Hotel is required
                        </p>
                      )}
                    </div>
                  </div>
                )}

              {(request?.offerType === "fullPackage" ||
                request?.offerType === "flightOnly") && (
                  <div className="">
                    <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                      {t("components.table.fields.flight")}
                      {(request?.offerType === "flightOnly" || request?.offerType === "fullPackage") && (
                        <span className="ml-1 text-red-500">*</span>
                      )}
                    </div>

                    <div className="mb-5 hidden  w-full items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2">
                      <Checkbox name="withoutHotel" />
                      <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                        {t("components.table.fields.without_flight")}
                      </Label>
                    </div>

                    <div className="w-full lg:w-1/2">
                      {/* Departure Modal */}
                      <div>
                        <div className="my-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Departure />
                            <div className="text-2xl font-semibold text-[#497D83]">
                              {t("components.table.fields.departure")}
                              {(request?.offerType === "flightOnly" || request?.offerType === "fullPackage") && (
                                <span className="ml-1 text-red-500">*</span>
                              )}
                            </div>
                          </div>
                          <Button
                            type="button"
                            onClick={() => {
                              if (request.dateOption === "EXACT_DATES") {
                                if (!request?.startDate || !request?.endDate) {
                                  toast({
                                    variant: "error",
                                    description: t(
                                      "validationMessages.please_fill_all_fields"
                                    ),
                                  });
                                  return;
                                }
                              } else if (
                                request?.dateOption === "MONTH_DURATION"
                              ) {
                                if (
                                  !form.getValues("startDate") ||
                                  !form.getValues("endDate")
                                ) {
                                  toast({
                                    variant: "error",
                                    description: t(
                                      "validationMessages.please_fill_all_fields"
                                    ),
                                  });
                                  return;
                                }
                              }
                              setIsDepartureModalOpen(true);
                            }}
                          >
                            <Plus />
                            {t("common.buttons.addFlight")}
                          </Button>
                        </div>
                        {selectedDepartureFlight && (
                          <AmadeusAirlineCard
                            key={selectedDepartureFlight?.id}
                            data={selectedDepartureFlight}
                            locale={locale}
                          />
                        )}
                        {!selectedDepartureFlight && (request?.offerType === "flightOnly" || request?.offerType === "fullPackage") && (
                          <p className="mb-3 text-xs text-red-500">
                            Departure flight is required

                          </p>
                        )}

                        <AmadeusFlightDrawer
                          isOpen={isDepartureModalOpen}
                          onClose={setIsDepartureModalOpen}
                          position={locale === "ar" ? "left" : "right"}
                          title={t("common.buttons.searchByAmadeus")}
                          locale={locale}
                          flights={amadeusFlights}
                          flightLoading={flightLoading}
                          handleSearch={departureAmadeusSearch}
                          onFlightSelect={(flight, classType, luggageCount) =>
                            handleFlightSelection({ ...flight, class: classType, luggage: luggageCount }, "departure")
                          }
                        />
                      </div>

                      {/* Divider */}
                      <div className="my-3 h-px w-full bg-[#497D83]"></div>

                      {/* Return Modal */}
                      {request?.roundTrip && (
                        <div>
                          <div className="my-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Return />
                              <div className="text-2xl font-semibold text-[#497D83]">
                                {t("components.table.fields.return")}
                                {request?.roundTrip && (request?.offerType === "flightOnly" || request?.offerType === "fullPackage") && (
                                  <span className="ml-1 text-red-500">*</span>
                                )}
                              </div>
                            </div>

                            <Button
                              type="button"
                              onClick={() => setIsReturnModalOpen(true)}
                              disabled={!selectedDepartureFlight}
                            >
                              <Plus />
                              {t("common.buttons.addFlight")}
                            </Button>
                          </div>
                          {selectedReturnFlight && (
                            <AmadeusAirlineCard
                              key={selectedReturnFlight?.id}
                              data={selectedReturnFlight}
                              locale={locale}
                            />
                          )}
                          {!selectedReturnFlight && selectedDepartureFlight && request?.roundTrip && request?.offerType === 'fullPackage' && (
                            <p className="mb-3 text-xs text-red-500">
                              Return flight is required
                            </p>
                          )}
                          <AmadeusFlightDrawer
                            isOpen={isReturnModalOpen}
                            onClose={setIsReturnModalOpen}
                            position={locale === "ar" ? "left" : "right"}
                            title={t("common.buttons.searchByAmadeus")}
                            locale={locale}
                            flights={amadeusReturnFlights}
                            flightLoading={returnFlightLoading}
                            handleSearch={returnAmadeusSearch}
                            onFlightSelect={(flight, classType, luggageCount) =>
                              handleFlightSelection({ ...flight, class: classType, luggage: luggageCount }, "inbound")
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

              <div className="my-4 w-full lg:w-1/4">
                <div className="w-full">
                  <Label>{t("components.table.fields.total_price")}</Label>
                  <Input
                    placeholder={t("components.table.fields.enterPrice")}
                    {...form.register("totalPrice")}
                    error={errors.totalPrice}
                    className="rtl:font-['GOTHAM']"
                  />
                </div>
              </div>

              <div className="my-4 w-full lg:w-1/4">
                <div className="w-full">
                  <Label>{t("components.table.fields.expiration_time")}</Label>
                  <Input
                    type="number"
                    placeholder={t("components.table.fields.minutes")}
                    {...form.register("expireDuration")}
                    error={errors.expireDuration}
                    className="rtl:font-['GOTHAM']"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === "") {
                        form.setValue("expireDuration", 0);
                        form.clearErrors("expireDuration");
                      } else {
                        const numValue = Number(value);
                        if (!isNaN(numValue)) {
                          form.setValue("expireDuration", numValue);
                          // Clear error if value is valid
                          if (numValue >= 10 && numValue <= 1440) {
                            form.clearErrors("expireDuration");
                          }
                        }
                      }
                    }}
                  />
                  <p className="text-sm text-muted-foreground">
                    {t("components.table.fields.expiration_time_help")}
                  </p>
                </div>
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
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
