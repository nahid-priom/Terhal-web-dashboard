"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import type { ICreateOffer } from "@/apis/offers";
import type { AccommodationPreferences, FlightPreferences } from "@/apis/request";
import { Checkbox } from "@/components/common/checkbox";
import DatePickerField from "@/components/common/datePickerField";
import { Input } from "@/components/common/input";
import { useToast } from "@/components/hooks/common/use-toast";
import { useFlights } from "@/components/hooks/flights/useFlights";
import { useCreateOffer } from "@/components/hooks/offers/useCreateOffer";
import { useRequest } from "@/components/hooks/requests";
import AmadeusFlightDrawer from "@/components/offers/AmadeusFlightDrawer";
import RequestCard from "@/components/requests/RequestCard";
import RequestPreferencesSummaryCard from "@/components/requests/RequestPreferencesSummaryCard";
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
import { dateFormatterUTC, toUTCDate } from "@/utils/date";
import { getDestinationPrimary } from "@/utils/Helpers";
import { useCities } from "../hooks/cities/useCities";
import { ICity } from "@/apis/cities";
import FlightDetails from "../unauth/common/FlightDetails";
import { Edit, Edit2 } from "lucide-react";

export default function CreateResponse({
  requestId,
  locale,
}: {
  requestId: string;
  locale: string;
}) {
  const createOffer = useCreateOffer("new response");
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
  const [showLoadMore, setShowLoadMore] = useState(true);
  const [preferencesApplied, setPreferencesApplied] = useState(false);
  /** Default hotel star from request preferences; used for initial hotel search when drawer opens */
  const [defaultHotelStarRating, setDefaultHotelStarRating] = useState<number | undefined>(undefined);
  const hotelSearch = useHotelSearchBooking();
  const { cities, getCities } = useCities();
  const { mutateAsync: searchHotels, isPending: isHotelSearchLoading } =
    useHotelSearchBooking();

  // Pass request info to validation schema context when creating the form
  const form = useForm({
    resolver: yupResolver(CreateResponseSchema(t)),
    mode: "onSubmit",
    defaultValues: {},
    context: {
      $requestInfo: {
        offerType: request?.offerType,
        roundTrip: request?.roundTrip,
      },
      $offerType: request?.offerType,
    },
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

  /** Map request preferences to form/search defaults (flight route type, hotel star). Run on load and on "Copy to form". */
  const applyRequestPreferencesToForm = useCallback(() => {
    if (!request) return;
    const acc = request.accommodationPreferences;
    const fl = request.flightPreferences;

    if (fl?.flightTypes?.length) {
      const first = fl.flightTypes[0];
      if (first === "direct" || first === "transit") {
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.setItem("flight_route_type", first);
        }
      }
    }

    if (acc?.hotelStar) {
      const starNum = acc.hotelStar === "5_star" ? 5 : acc.hotelStar === "4_star" ? 4 : undefined;
      if (starNum !== undefined) {
        setDefaultHotelStarRating(starNum);
      }
    }

    setPreferencesApplied(true);
  }, [request]);

  /** One-time auto-apply of request preferences when request loads (so first flight/hotel search uses them) */
  const hasAutoAppliedPrefsRef = useRef(false);
  useEffect(() => {
    if (!request || hasAutoAppliedPrefsRef.current) return;
    const hasAcc =
      request.accommodationPreferences &&
      (request.accommodationPreferences.hotelStar ||
        (Array.isArray(request.accommodationPreferences.accommodationType) &&
          request.accommodationPreferences.accommodationType.length > 0) ||
        (request.accommodationPreferences.roomPreferences?.length ?? 0) > 0 ||
        (request.accommodationPreferences.locationPreferences?.length ?? 0) > 0 ||
        request.accommodationPreferences.hotelRating);
    const hasFl =
      request.flightPreferences &&
      ((request.flightPreferences.flightTypes?.length ?? 0) > 0 ||
        (request.flightPreferences.departureTimes?.length ?? 0) > 0 ||
        (request.flightPreferences.ticketClass?.length ?? 0) > 0);
    if (hasAcc || hasFl) {
      hasAutoAppliedPrefsRef.current = true;
      applyRequestPreferencesToForm();
    }
  }, [request, applyRequestPreferencesToForm]);

  // ----------------------------
  // ✅ NEW: Reset selected flights when dates change
  // ----------------------------
  const watchedStartDate = useWatch({ control: form.control, name: "startDate" });
  const watchedEndDate = useWatch({ control: form.control, name: "endDate" });

  const lastDatesRef = useRef<{ startKey: string; endKey: string } | null>(null);

  const toDateKey = (val: any) => {
    if (!val) return "";
    const d = val instanceof Date ? val : new Date(val);
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().split("T")[0]; // yyyy-mm-dd
  };

  useEffect(() => {
    // Effective dates used by flight search / offer payload
    const effectiveStart =
      request?.dateOption === "MONTH_DURATION"
        ? watchedStartDate
        : request?.startDate || watchedStartDate;

    const effectiveEnd =
      request?.dateOption === "MONTH_DURATION"
        ? watchedEndDate
        : request?.endDate || watchedEndDate;

    const startKey = toDateKey(effectiveStart) ?? "";
    const endKey = toDateKey(effectiveEnd) ?? "";

    // If we don't have any meaningful dates yet, don't do anything.
    if (!startKey && !endKey) return;

    // Initialize baseline once (no toast, no reset on first set)
    if (!lastDatesRef.current) {
      lastDatesRef.current = { startKey, endKey };
      return;
    }

    const prev = lastDatesRef.current;
    const changed = prev.startKey !== startKey || prev.endKey !== endKey;

    if (!changed) return;

    lastDatesRef.current = { startKey, endKey };

    const currentFlights = form.getValues("servicesIncluded.flights") || [];
    const hasSelectedFlights =
      !!selectedDepartureFlight || !!selectedReturnFlight || currentFlights.length > 0;

    if (!hasSelectedFlights) return;

    // Clear selected flights in UI + form
    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);
    form.setValue("servicesIncluded.flights", [], {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });

    toast({
      variant: "error",
      description: "Dates changed. Please choose another flight.",
    });
  }, [
    request?.dateOption,
    request?.startDate,
    request?.endDate,
    watchedStartDate,
    watchedEndDate,
    selectedDepartureFlight,
    selectedReturnFlight,
    form,
    toast,
  ]);
  // ----------------------------
  // NEW: Reset selected hotel when dates change
  // ----------------------------
  const hotelLastDatesRef = useRef<{ startKey: string; endKey: string } | null>(null);

  useEffect(() => {
    // Effective dates used by hotel search / offer payload
    const effectiveStart =
      request?.dateOption === "MONTH_DURATION"
        ? watchedStartDate
        : request?.startDate || watchedStartDate;

    const effectiveEnd =
      request?.dateOption === "MONTH_DURATION"
        ? watchedEndDate
        : request?.endDate || watchedEndDate;

    const startKey = toDateKey(effectiveStart) ?? "";
    const endKey = toDateKey(effectiveEnd) ?? "";

    if (!startKey && !endKey) return;

    // Initialize baseline once (don’t clear on first set)
    if (!hotelLastDatesRef.current) {
      hotelLastDatesRef.current = { startKey, endKey };
      return;
    }

    const prev = hotelLastDatesRef.current;
    const changed = prev.startKey !== startKey || prev.endKey !== endKey;
    if (!changed) return;

    hotelLastDatesRef.current = { startKey, endKey };

    // If no hotel selected, nothing to clear
    const hasSelectedHotel =
      !!selectedHotel ||
      !!form.getValues("servicesIncluded.hotel.data") ||
      (form.getValues("servicesIncluded.hotel.rooms") || []).length > 0;

    if (!hasSelectedHotel) return;

    // Clear hotel in UI + form
    setSelectedHotel(null);
    setSelectedRooms([]);

    form.setValue(
      "servicesIncluded.hotel",
      { data: undefined, rooms: [] },
      { shouldDirty: true, shouldTouch: true, shouldValidate: true }
    );

    // Optional: also clear searched results so drawer starts fresh
    setSearchedHotels([]);
    setShowLoadMore(true);

    toast({
      variant: "error",
      description: "Dates changed. Please choose another hotel.",
    });
  }, [
    request?.dateOption,
    request?.startDate,
    request?.endDate,
    watchedStartDate,
    watchedEndDate,
    selectedHotel,
    form,
    toast,
  ]);

  // Add validation before submission
  const validateBeforeSubmit = () => {
    const { offerType, roundTrip } = request || {};
    const servicesIncluded = form.getValues("servicesIncluded") || {};
    const hotel = servicesIncluded.hotel?.data;
    const hotelRooms = servicesIncluded.hotel?.rooms || [];
    const flights = servicesIncluded.flights || [];
    const expireDuration = form.getValues("expireDuration");

    // Validate expireDuration
    if (!expireDuration || expireDuration < 10 || expireDuration > 1440) {
      toast({
        variant: "error",
        description:
          "Expiration time is required and must be between 10 and 1440 minutes",
      });
      return false;
    }

    // Hotel validation for hotel-only
    if (offerType === "hotelOnly") {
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
    if (offerType === "flightOnly") {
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
    if (offerType === "fullPackage") {
      // Validate at least one flight exists
      if ((!hotel && !flights.length) || !flights[0]) {
        setTimeout(() => {
          toast({
            variant: "error",
            description:
              "Hotel And At least one flight is required for full package offers",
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

  const onSubmit = async (data: any) => {
    if (!validateBeforeSubmit()) return;

    const { from, to, startDate, endDate, offerType } = request || {};
    const { description, expireDuration, totalPrice, servicesIncluded } = data;

    const hasHotel = servicesIncluded?.hotel?.data;
    const selectedRooms = servicesIncluded?.hotel?.rooms || [];

    if (
      (offerType === "hotelOnly" || offerType === "fullPackage") &&
      hasHotel &&
      selectedRooms.length === 0
    ) {
      toast({
        variant: "error",
        description: "Please select at least one hotel room before proceeding.",
      });
      setSelectedHotel(null);
      return;
    }

    // Handle available room types and counts
    if (selectedRooms.length > 0) {
      const availableRoomTypes = selectedRooms.map(
        (room: any) => room.type || room.roomName || "Unknown"
      );
      const roomAvailability = selectedRooms.reduce(
        (acc: Record<string, number>, room: any) => {
          acc[room.type || room.roomName] = room.count || 1;
          return acc;
        },
        {}
      );

      servicesIncluded.hotel.availableRoomTypes = availableRoomTypes;
      servicesIncluded.hotel.roomAvailability = roomAvailability;
    }

    const payload: ICreateOffer & {
      accommodationPreferences?: AccommodationPreferences | null;
      flightPreferences?: FlightPreferences | null;
    } = {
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
        hotel: servicesIncluded.hotel
          ? {
            data: servicesIncluded.hotel.data,
            room: selectedRooms,
            availableRoomTypes: servicesIncluded.hotel.availableRoomTypes,
            roomAvailability: servicesIncluded.hotel.roomAvailability,
          }
          : undefined,
        flights: servicesIncluded.flights || [],
      },
      images: [],
      status: "active",
      request: requestId,
      isRefundable: data.isRefundable || false,
    };

    if (request?.accommodationPreferences) {
      payload.accommodationPreferences = request.accommodationPreferences;
    }
    if (request?.flightPreferences) {
      payload.flightPreferences = request.flightPreferences;
    }
    //  تجهيز الفئات والصور
    if (Array.isArray(data.category)) {
      payload.category = data.category
        .map((c: any) =>
          typeof c === "object" && c !== null ? String(c.id ?? "") : String(c)
        )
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

  const handleFlightSelection = (
    selectedFlight: any,
    flightType: string,
    pieces?: number
  ) => {
    if (!selectedFlight) {
      return;
    }

    const mapSegments = (segments: any[]) =>
      segments.map((segment: any, index: number) => ({
        ...segment,
        segmentNumber: index + 1,
        flightNumber: segment.flightNumber || "",
        airline: segment?.airline?.id || "",
        luggageKG: selectedFlight.luggage || 0,
        pieces:
          typeof pieces === "number" && pieces > 0
            ? pieces
            : segment?.pieces || 0,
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
        class:
          typeof segment?.class === "string" ? segment.class.toLowerCase() : "",
      }));

    // Update only the departure flight
    form.setValue(
      `servicesIncluded.flights[${flightType === "departure" ? 0 : 1
      }]` as any,
      {
        id: selectedFlight?.id,
        amadeusOffer: selectedFlight?.amadeusOffer || null,
        flightType,
        flightNumber: selectedFlight?.flightNumber || "",
        segments: mapSegments(selectedFlight?.segments || []),
        class:
          typeof selectedFlight?.class === "string"
            ? selectedFlight.class.toLowerCase()
            : "economy",
        luggage: selectedFlight?.luggage || 0,
        pieces: selectedFlight?.pieces || 0,
        carryOnPieces: selectedFlight?.carryOnPieces || 0,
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
    const startDate = new Date(
      request?.startDate || form.getValues("startDate") || new Date()
    )
      .toISOString()
      .split("T")[0];
    const endDate = new Date(
      request?.endDate || form.getValues("endDate") || new Date()
    )
      .toISOString()
      .split("T")[0];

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
    const flight_route_type = sessionStorage.getItem("flight_route_type");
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
      ...(flight_route_type && { flightTransit: flight_route_type }),
    };

    let waitingToast: { dismiss: () => void } | null = null;
    try {
      waitingToast = toast({
        description: "Searching flights... This may take up to few seconds.",
      });
      await getFlights(new URLSearchParams(params).toString());
    } catch (error: any) {
      console.error("Error fetching flights:", error);
      const errorMessage = error?.message?.includes("timeout")
        ? "Flight search is taking longer than expected. Please try again."
        : "error fetching data";
      toast({
        variant: "error",
        description: errorMessage,
      });
    }
  };

  const returnAmadeusSearch = async () => {
    const from = request?.from.code;
    const to = request?.to.code;
    const startDate = new Date(
      request?.endDate || form.getValues("endDate") || new Date()
    )
      .toISOString()
      .split("T")[0];
    const flight_route_type = sessionStorage.getItem("flight_route_type");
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
      ...(flight_route_type && { flightTransit: flight_route_type }),
    };

    let waitingToast: { dismiss: () => void } | null = null;
    try {
      waitingToast = toast({
        description: "Searching flights... This may take up to few seconds",
      });
      await getReturnFlights(new URLSearchParams(params).toString());
    } catch (error: any) {
      console.error("Error fetching flights:", error);
      const errorMessage = error?.message?.includes("timeout")
        ? "Flight search is taking longer than expected. Please try again."
        : "error fetching data";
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
    if (!isReady || !request?.month || !request?.durationInDays) return;

    const today = new Date();
    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    // 1) Determine year safely
    let year: number;

    if (typeof request.year === "number") {
      year = request.year;
      console.log({ year });
    } else {
      // Infer only if year is truly missing
      const firstOfMonth = new Date(currentYear, request.month - 1, 1);
      year = firstOfMonth < todayStart ? currentYear + 1 : currentYear;
    }

    // 2) Determine start date
    let startDate: Date;

    if (request.month === currentMonth && year === currentYear) {
      // Same month & same year → start from today
      startDate = todayStart;
    } else {
      // Otherwise → first day of that month/year
      startDate = new Date(year, request.month - 1, 1);
    }

    // 3) End date by duration
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + request.durationInDays - 1);

    form.setValue("startDate", toUTCDate(startDate));
    form.setValue("endDate", toUTCDate(endDate));
  }, [isReady, request, form]);

  const selectedCategories = form.watch("category") || [];

  const isUmrahSelected = selectedCategories.some((cat: any) => {
    // case 1: category is full object
    if (typeof cat === "object" && cat?.nameEn) {
      return (
        cat.nameEn.toLowerCase() === "umrah" ||
        cat.nameEn.toLowerCase() === "omrah"
      );
    }

    // case 2: category is ID → resolve it from categories list
    const resolved = categories?.find((c: any) => c.id === cat);
    return (
      resolved?.nameEn?.toLowerCase() === "umrah" ||
      resolved?.nameEn?.toLowerCase() === "omrah"
    );
  });

  const JEDDAH_CITY = {
    id: "675024a1e9d329e9ee301f27",
    label: "Jeddah",
    labelAr: "جدة",
    code: "JED",
    isVisible: true,
    country: {
      id: "67502496e9d329e9ee2f3398",
      label: "saudi arabia",
      labelAr: "المملكة العربية السعودية",
      code: "SA",
    },
  };
  const TAIF_CITY = {
    id: "67bdf2a2e02fe7e84b3a3283",
    label: "Taif",
    labelAr: "الطائف",
    code: "TIF",
    isVisible: true,
    country: {
      id: "67502496e9d329e9ee2f3398",
      label: "saudi arabia",
      labelAr: "المملكة العربية السعودية",
      code: "SA",
    },
  };

  const umrahCities = useMemo(() => {
    if (!isUmrahSelected) return [];

    return [JEDDAH_CITY, TAIF_CITY];
  }, [isUmrahSelected]);

  const handleSearchHotels = async (
    searchQuery?: string,
    page: number = 1,
    rating?: number
  ) => {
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

    // Drawer "To" label (same as shown in HotelDrawer header)
    const drawerToLabel = [request?.to?.label, request?.to?.country?.label].filter(Boolean).join(' ').trim() || '';
    const destinationPrimary = getDestinationPrimary(drawerToLabel);
    const trimmed = searchQuery?.trim() ?? '';
    const city = destinationPrimary?.trim() || '';

    let finalSearchQuery = '';
    if (trimmed && city) {
      finalSearchQuery = `${trimmed} ${city}`;
    } else if (city) {
      finalSearchQuery = city;
    } else {
      finalSearchQuery = trimmed;
    }

    const ratings: Record<number, string> = {
      1: "ONE",
      2: "TWO",
      3: "THREE",
      4: "FOUR",
      5: "FIVE",
    };

    const payload = {
      searchQuery: finalSearchQuery,
      arrival_date: new Date(startDate).toISOString().split("T")[0] ?? "",
      departure_date: new Date(endDate).toISOString().split("T")[0] ?? "",
      page,
      ...(rating && { star_ratings: [ratings[rating]] }),
    };

    try {
      const response = (await searchHotels(payload)) as any[];

      setSearchedHotels(response);

      if (!response?.length || response.length <= 10) {
        setShowLoadMore(false);
      } else {
        setShowLoadMore(true);
      }
      // Process and store the response
      let hotelsData = [];
      if (response && typeof response === "object") {
        if ("data" in response && Array.isArray((response as any).data)) {
          hotelsData = (response as any).data;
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
      console.error("Error searching hotels:", error);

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
                {createOffer.isPending
                  ? t("common.buttons.creating")
                  : t("common.buttons.create")}
              </Button>
            </div>

            <div className="px-6">
              <RequestCard data={request} locale={locale} />

              <RequestPreferencesSummaryCard
                accommodationPreferences={request?.accommodationPreferences ?? undefined}
                flightPreferences={request?.flightPreferences ?? undefined}
                locale={locale}
                onCopyToForm={() => {
                  applyRequestPreferencesToForm();
                  toast({
                    variant: "success",
                    description: t("components.table.fields.preferencesCopied"),
                  });
                }}
                copyApplied={preferencesApplied}
              />

              <div className="mt-5 flex w-full gap-4 lg:w-1/2">
                <div className="w-1/2">
                  {isReady && request && (
                    <CustomDatePicker
                      selectedYear={request?.year}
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

              {/* status of the offer refundable or non-refundable */}
              <div className="flex items-center gap-2 my-3 border-b border-[#E4E7EC] py-3">
                <div>
                  <Checkbox
                    id="isRefund"
                    checked={!!Boolean(form.watch("isRefundable"))}
                    onCheckedChange={(checked) => {
                      form.setValue("isRefundable", Boolean(checked), {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      });
                    }}
                  />
                </div>
                <label htmlFor="isRefund" className="!m-0">
                  {t("components.table.fields.is_refundable")}
                </label>
              </div>

              {(request?.offerType === "fullPackage" ||
                request?.offerType === "hotelOnly") && (
                  <div>
                    <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                      {t("components.table.fields.hotel")}
                      {(request?.offerType === "hotelOnly" ||
                        request?.offerType === "fullPackage") && (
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
                        startDate={request?.startDate || form.watch("startDate")}
                        endDate={request?.endDate || form.watch("endDate")}
                        fromCity={request?.from?.label || ""}
                        toCity={request?.to?.label || ""}
                        hotelCity={
                          [request?.to?.label, request?.to?.country?.label]
                            .filter(Boolean)
                            .join(", ")
                            .trim() || undefined
                        }
                        hotelCityId={request?.to?.code ?? ""}
                        toCityLocked={true}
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
                      {(request?.offerType === "flightOnly" ||
                        request?.offerType === "fullPackage") && (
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
                              {(request?.offerType === "flightOnly" ||
                                request?.offerType === "fullPackage") && (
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
                              } else if (request?.dateOption === "MONTH_DURATION") {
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
                            {selectedDepartureFlight ?
                              <>
                                <Edit />
                              </> :
                              <>
                                <Plus />
                                {t("common.buttons.addFlight")}
                              </>}
                          </Button>
                        </div>
                        {selectedDepartureFlight && (
                          <FlightDetails
                            key={selectedDepartureFlight?.id}
                            flight={selectedDepartureFlight}
                            locale={locale}
                            t={t}
                          />
                        )}
                        {!selectedDepartureFlight &&
                          (request?.offerType === "flightOnly" ||
                            request?.offerType === "fullPackage") && (
                            <p className="mb-3 text-xs text-red-500">
                              Departure flight is required
                            </p>
                          )}

                        <AmadeusFlightDrawer
                          offerData={{ endDate: null, fromCode: null, startDate: null, toCode: null }}
                          type=""
                          isOpen={isDepartureModalOpen}
                          onClose={setIsDepartureModalOpen}
                          position={locale === "ar" ? "left" : "right"}
                          title={t("common.buttons.searchByAmadeus")}
                          locale={locale}
                          flights={amadeusFlights}
                          flightLoading={flightLoading}
                          handleSearch={departureAmadeusSearch}
                          onSaveFlight={(flight, classType, luggageCount, pieces) =>
                            handleFlightSelection(
                              {
                                ...flight,
                                class: classType,
                                luggage: luggageCount,
                                pieces,
                              },
                              "departure"
                            )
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
                                {request?.roundTrip &&
                                  (request?.offerType === "flightOnly" ||
                                    request?.offerType === "fullPackage") && (
                                    <span className="ml-1 text-red-500">*</span>
                                  )}
                              </div>
                            </div>

                            <Button
                              type="button"
                              onClick={() => setIsReturnModalOpen(true)}
                              disabled={!selectedDepartureFlight}
                            >
                              {selectedReturnFlight ?
                                <>
                                  <Edit />
                                </> :
                                <>
                                  <Plus />
                                  {t("common.buttons.addFlight")}
                                </>
                              }
                            </Button>
                          </div>
                          {selectedReturnFlight && (
                            <FlightDetails
                              key={selectedReturnFlight?.id}
                              flight={selectedReturnFlight}
                              locale={locale}
                              t={t}
                            />
                          )}
                          {!selectedReturnFlight &&
                            selectedDepartureFlight &&
                            request?.roundTrip &&
                            request?.offerType === "fullPackage" && (
                              <p className="mb-3 text-xs text-red-500">
                                Return flight is required
                              </p>
                            )}
                          <AmadeusFlightDrawer
                            offerData={{ endDate: null, fromCode: null, startDate: null, toCode: null }}
                            type=''
                            isOpen={isReturnModalOpen}
                            onClose={setIsReturnModalOpen}
                            position={locale === "ar" ? "left" : "right"}
                            title={t("common.buttons.searchByAmadeus")}
                            locale={locale}
                            flights={amadeusReturnFlights}
                            flightLoading={returnFlightLoading}
                            handleSearch={returnAmadeusSearch}
                            onSaveFlight={(flight, classType, luggageCount) =>
                              handleFlightSelection(
                                { ...flight, class: classType, luggage: luggageCount },
                                "inbound"
                              )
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
                    className="rtl:font-english-medium"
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
                    className="rtl:font-english-medium"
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
