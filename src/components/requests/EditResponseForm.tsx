"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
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
import AmadeusAirlineCard from "@/components/unauth/common/AmadeusAirlineCard";
import { dateFormatter } from "@/utils/date";
import CreateResponseSchema from "@/validations/CreateResponseSchema";
import { useHotelSearchBooking } from "@/components/hooks/hotels/useHotelSearchBooking";
import HotelSection from "@/components/offers/HotelSection";
import { Form } from "../common/form";
import { Label } from "../common/label";
import { Departure, Edit as EditIcon, Return } from "../icons";
import { useRequest } from "../hooks/requests/useRequest";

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
  console.log('lastAmadeusData', lastAmadeusData);
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const {
    loading: flightLoading,
    flights: amadeusFlights,
    getFlights,
    updateFlight,
    returnFlights: amadeusReturnFlights,
  } = useFlights();
  const { data: offer, refetch: refetchOffer } = useOffer(responseId);
  const { data: hotels } = useHotels(offer?.to?.code || "");
  const { data: request } = useRequest(requestId);
  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);
  const [isHotelSearchLoading, setIsHotelSearchLoading] = useState(false);
  const hotelSearch = useHotelSearchBooking();

  const t = useTranslations("translations");

  const flights = offer?.servicesIncluded?.flights || [];

  const form = useForm({
    resolver: yupResolver(CreateResponseSchema()),
    defaultValues: {
      name: offer?.name || "",
      description: offer?.description,
      expiredHours: offer?.expiredHours,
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
          room: offer?.servicesIncluded?.hotel?.room,
        },
      },
    },
  });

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
          room: offer.servicesIncluded.hotel.room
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
          expiredHours: currentValues.expiredHours || offer?.expiredHours,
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
    }
  }, [offer, hotels, selectedHotel]);

  const amadeusSearch = async (flightType: string = "departure") => {
    setLastAmadeusData(flightType);
    const from = offer?.from.code;
    const to = offer?.to.code;
    const startDate = offer?.startDate;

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
    let params: any = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(startDate as unknown as Date),
      adults: totalPassengers.toString(),
    };

    if (flightType === "inbound") {
      params = {
        originLocationCode: to,
        destinationLocationCode: from,
        departureDate: dateFormatter(startDate as unknown as Date),
        adults: totalPassengers.toString(),
      };
    }

    // Add timestamp to force new request each time
    params.timestamp = new Date().getTime();

    // Construct API query params
    params = new URLSearchParams(params);

    try {
      await getFlights(params.toString());
    } catch (error) {
      console.error("Error fetching flights:", error);
      toast({
        variant: "error",
        description: "error fetching data",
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
            class: updatedFlight?.class || 'economic',
          }));

        // Update only the departure flight
        const flightData = {
          flightType: flights[editingFlightIndex]?.flightType,
          flightNumber: updatedFlight?.flightNumber || "",
          segments: mapSegments(updatedFlight?.segments || []),
          class: updatedFlight?.class || 'economic',
          luggage: updatedFlight?.luggage || 0,
        };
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

  // Add validation before submission
  const validateBeforeSubmit = () => {
    const offerType = form.getValues('offerType');
    const servicesIncluded = form.getValues('servicesIncluded') || {};
    const hotel = servicesIncluded.hotel?.data;
    const flights = servicesIncluded.flights || [];
    const roundTrip = request?.roundTrip;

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
    };

    const { ...rest } = {
      ...data,
      servicesIncluded: updatedServicesIncluded,
    };

    const payload = {
      ...rest,
      request: requestId,
    };
    await updateOffer({ id: offer?.id, data: payload });

    router.push(`/${locale}/panel/requests/${requestId}`);
  };

  // Add hotel search function
  const handleSearchHotels = async (searchQuery?: string, page: number = 1) => {
    if (!offer?.to?.label) {
      toast({
        variant: "error",
        description: "Destination city is required",
      });
      return [];
    }

    if (!offer?.startDate || !offer?.endDate) {
      toast({
        variant: "error",
        description: "Start and end dates are required",
      });
      return [];
    }

    setIsHotelSearchLoading(true);

    const payload = {
      arrival_date: dateFormatter(offer.startDate as unknown as Date),
      departure_date: dateFormatter(offer.endDate as unknown as Date),
      searchQuery: searchQuery || "",
      page: page || 1,
    };

    try {
      const response = await hotelSearch.mutateAsync(payload);
      console.log('Search hotels response:', response);

      // Process and store the response
      let hotelsData = [];
      if (response && typeof response === 'object') {
        if ('data' in response && Array.isArray((response as any).data)) {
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
      console.error('Error searching hotels:', error);
      // Don't show toast if it's a 404 error
      if (error?.response?.status !== 404) {
        toast({
          variant: "error",
          description: "Error searching hotels",
        });
      }
      return [];
    } finally {
      setIsHotelSearchLoading(false);
    }
  };

  // Add hotel selection handler
  const handleHotelSelection = (hotel: any) => {
    if (!hotel) return;

    setSelectedHotel(hotel);

    // Update form with selected hotel data
    form.setValue('servicesIncluded.hotel.data', hotel.id);
    if (hotel.room) {
      form.setValue('servicesIncluded.hotel.room', hotel.room);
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
              <Button type="submit">
                <Check />
                <p>{t("common.buttons.save")}</p>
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

                  {/* {selectedHotel ? (
                    <div className="mb-4">
                      <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
                        <div className="text-lg font-semibold text-[#497D83]">
                          {selectedHotel.name || t("components.table.fields.hotel")}
                        </div>
                        <div
                          className="hover:cursor-pointer text-red-500"
                          onClick={() => setIsHotelModalOpen(true)}
                        >
                          <EditIcon />
                        </div>
                      </div>
                      <HotelCard data={{ data: selectedHotel, roomType: selectedHotel.roomType }} />
                    </div>
                  ) : (
                    <div className="mb-4 w-full">
                      <div className="flex items-center justify-between">
                        <SelectOption
                          form={form}
                          name="servicesIncluded.hotel.data"
                          label={t("components.table.fields.hotel_name")}
                          options={hotels || []}
                          displayValue={(hotel) => hotel.name}
                          valueKey="id"
                          placeholder="Search for a hotel"
                          searchable
                          searchKey="name"
                        />
                        <Button
                          className="mt-6 ml-2 flex items-center justify-center rounded-xl bg-[#5E9EA6] p-2 text-white"
                          type="button"
                          onClick={() => setIsHotelModalOpen(true)}
                        >
                          <Plus />
                          Add
                        </Button>
                      </div>
                    </div>
                  )} */}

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
                    startDate={new Date(offer?.startDate || "")}
                    endDate={new Date(offer?.endDate || "")}
                    fromCity={offer?.from?.label}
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
                        <AmadeusAirlineCard key={flight.id} data={flight} locale={locale} />
                      )}
                    </div>
                  ))}
                </div>

                <div className="w-full lg:w-1/2">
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

                  {!flights?.some(flight => flight.flightType === 'departure') &&
                    !flights?.some(flight => flight.flightType === 'inbound') &&
                    request?.roundTrip && (
                      <div className="my-3 h-px w-full bg-[#497D83]"></div>
                    )}

                  {!flights?.some(flight => flight.flightType === 'inbound') &&
                    request?.roundTrip && (
                      <FlightSection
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
                    isOpen={isFlightModalOpen}
                    onClose={() => setIsFlightModalOpen(false)}
                    title={t("components.table.fields.flight")}
                    locale={locale}
                    position={locale === "ar" ? "left" : "right"}
                    flights={amadeusFlights}
                    flightLoading={flightLoading}
                    onFlightSelect={(flight: any) => handleFlightSave(flight)}
                    initialClass={flights[editingFlightIndex]?.class || 'economic'}
                    initialLuggage={
                      (flights[editingFlightIndex]?.segments && flights[editingFlightIndex]?.segments[0]?.luggageKG) || 0
                    }
                    initialSelectedFlight={flights[editingFlightIndex]}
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
              />
            </div>
          </div>
          <div className="my-4 w-full lg:w-1/4">
            <div className="w-full">
              <Label>{t("components.table.fields.expiration_hours")}</Label>
              <Input
                placeholder="24 hours"
                {...form.register("expiredHours")}
              />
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
        </form>
      </Form>
    </div>
  );
}
