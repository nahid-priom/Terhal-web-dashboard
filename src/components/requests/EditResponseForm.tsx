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
import SelectOption from "@/components/common/selectOption";
import { toast } from "@/components/hooks/common/use-toast";
import { useFlights } from "@/components/hooks/flights/useFlights";
import { useHotels } from "@/components/hooks/hotels/useHotels";
import { useOffer } from "@/components/hooks/offers/useOffer";
import { useUpdateOffer } from "@/components/hooks/offers/useUpdateOffer";
import AmadeusFlightDrawer from "@/components/offers/AmadeusFlightDrawer";
import AmadeusAirlineCard from "@/components/unauth/common/AmadeusAirlineCard";
import { dateFormatter } from "@/utils/date";
import CreateResponseSchema from "@/validations/CreateResponseSchema";

import { Form } from "../common/form";
import { Label } from "../common/label";
import { Departure, Edit, Return } from "../icons";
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
  const [editingFlightIndex, setEditingFlightIndex] = useState<number | null>(
    null
  );
  const [lastAmadeusData, setLastAmadeusData] = useState<string>("");
  const {
    loading: flightLoading,
    flights: amadeusFlights,
    getFlights,
    updateFlight,
  } = useFlights();
  const { data: offer, refetch: refetchOffer } = useOffer(responseId);
  const { data: hotels } = useHotels(offer?.to?.code || "");
  const { data: request } = useRequest(requestId);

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
          carryOnIncluded: flight?.carryOnIncluded, // Default as there's no data mapping provided
          baggageIncluded: flight?.baggageIncluded, // Default as there's no data mapping provided
          nonExchangeable: flight?.nonExchangeable, // Default as there's no data mapping provided
          nonRefundable: flight?.nonRefundable, // Default as there's no data mapping provided
          flightType: flight.flightType || "",
          segments: flight.segments?.map((segment) => ({
            segmentNumber: segment.segmentNumber || undefined,
            flightNumber: segment.flightNumber || undefined,
            airline: segment.airline?.id || "", // Assuming airline name is required
            luggageKG: segment.luggageKG, // Assuming luggageKG is required
            from: {
              date: segment.from?.date || "", // Assuming date is required
              hour: segment.from?.hour || "", // Assuming hour is required
              city: segment.from?.city?.id || "", // Assuming city is required
            },
            to: {
              date: segment.to?.date || "", // Assuming date is required
              hour: segment.to?.hour || "", // Assuming hour is required
              city: segment.to?.city?.id || "", // Assuming city is required
            },
            departureTime: undefined, // Default as there's no data mapping provided
            arrivalTime: undefined, // Default as there's no data mapping provided
            durationMinutes: segment.durationMinutes || undefined,
            class: segment.class || "", // Assuming class is required
          })),
        })),
        hotel: {
          data: offer?.servicesIncluded?.hotel?.data?.id,
          roomType: offer?.servicesIncluded?.hotel?.roomType,
        },
      },
    },
  });

  useEffect(() => {
    if (offer && hotels && hotels.length > 0) {
      form.reset({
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
            segments: flight.segments?.map((segment) => ({
              segmentNumber: segment.segmentNumber || undefined,
              flightNumber: segment.flightNumber || undefined,
              airline: segment.airline?.id || "", // Assuming airline name is required
              luggageKG: segment.luggageKG, // Assuming luggageKG is required
              from: {
                date: segment.from?.date || "", // Assuming date is required
                hour: segment.from?.hour || "", // Assuming hour is required
                city: segment.from?.city?.id || "", // Assuming city is required
              },
              to: {
                date: segment.to?.date || "", // Assuming date is required
                hour: segment.to?.hour || "", // Assuming hour is required
                city: segment.to?.city?.id || "", // Assuming city is required
              },
              departureTime: undefined, // Default as there's no data mapping provided
              arrivalTime: undefined, // Default as there's no data mapping provided
              durationMinutes: segment.durationMinutes || undefined,
              class: segment.class || "", // Assuming class is required
            })),
          })),
          hotel: {
            data: offer?.servicesIncluded?.hotel?.data?.id,
            roomType: offer?.servicesIncluded?.hotel?.roomType,
          },
        },
      });
    }
  }, [offer, hotels]);

  const amadeusSearch = async (flightType: string = "departure") => {
    if (lastAmadeusData === flightType) {
      return;
    }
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
        description: t("validationMessages.please_fill_all_fields"),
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

    // Construct API query params
    params = new URLSearchParams(params);

    try {
      // setLoading(true);
      await getFlights(params.toString());
    } catch (error) {
      console.error("Error fetching flights:", error);
      toast({
        variant: "error",
        description: "error fetching data",
      });
    } finally {
      // setLoading(false);
    }
  };

  const handleEditFlight = async (index: number) => {
    setEditingFlightIndex(index);
    setIsFlightModalOpen(true);
    if (flights) {
      await amadeusSearch(flights[index]?.flightType);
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
            luggageKG: segment.luggageKG || 0,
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
            class: segment?.class || "",
          }));

        // Update only the departure flight
        const flightData = {
          flightType: flights[editingFlightIndex]?.flightType,
          flightNumber: updatedFlight?.flightNumber || "",
          segments: mapSegments(updatedFlight?.segments || []),
          class: updatedFlight?.class || "Economic",
        };
        await updateFlight(flights[editingFlightIndex]?.id, flightData);
        await refetchOffer();
      }
    } catch (error) {
      console.error("Error saving flight:", error);
    } finally {
      setEditingFlightIndex(null);
      setIsFlightModalOpen(false);
    }
  };

  const onSubmit = async (data: any) => {
    const { offerType, servicesIncluded } = data;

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

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>Edit Response</div>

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
                  <div className="mb-5 hidden items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal">
                    <Checkbox name="withoutHotel" />
                    <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                      {t("components.table.fields.without_hotel")}
                    </Label>
                  </div>
                  <div className="mb-4 w-full">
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
                  </div>
                </div>
              </div>
            )}

          {(offer?.offerType === "fullPackage" ||
            offer?.offerType === "flightOnly") && (
              <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                  {t("components.table.fields.flight")}
                </div>

                <div className="mb-5 hidden  w-full items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2">
                  <Checkbox name="withoutHotel" />
                  <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                    {t("components.table.fields.without_flight")}
                  </Label>
                </div>

                <div>
                  {flights.map((field: any, index: number) => (
                    <div className="mb-3 w-full lg:w-1/2" key={field.id}>
                      <div className="mb-3 flex w-full items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3 ">
                        {field.flightType === "departure" && (
                          <div className="flex items-center gap-2">
                            <Departure />
                            <div className="text-2xl font-semibold text-[#497D83]  ">
                              {t("components.table.fields.departure")}
                            </div>
                          </div>
                        )}

                        {field.flightType === "inbound" && (
                          <div className="flex items-center gap-2">
                            <Return />
                            <div className="text-2xl font-semibold text-[#497D83]  ">
                              {t("components.table.fields.return")}
                            </div>
                          </div>
                        )}

                        {flights.length > 0 && (
                          <div
                            className="hover:cursor-pointer"
                            onClick={() => handleEditFlight(index)}
                          >
                            <Edit borderColor="#F04438" />
                          </div>
                        )}
                      </div>
                      <div>
                        <AmadeusAirlineCard
                          key={field?.id}
                          data={field}
                          locale={locale}
                        />
                      </div>
                    </div>
                  ))}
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
                    onFlightSelect={handleFlightSave}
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
