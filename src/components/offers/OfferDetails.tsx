"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { useToast } from "@/components/hooks/common/use-toast";

import { useOffer } from "@/components/hooks/offers/useOffer";
import { useRemoveOffer } from "@/components/hooks/offers/useRemoveOffer";
import { useUpdateOffer } from "@/components/hooks/offers/useUpdateOffer";
import {
  dateFormatterWithMonthLocale,
  dateWithMonthFormatterLocale,
} from "@/utils/locale-date";

import { Button } from "../common/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "../common/dialog";
import { Switch } from "../common/switch";
import { Airplane, AirplaneOutline, Edit } from "../icons";
import { TrashIcon } from "../icons/Icons";
import OfferInfoCard from "./OfferInfoCard";
import { useCurrentUserAgencyPermissions } from "../hooks/agencies/useCurrentUserAgencyPermissions";
import HotelCard from "@/components/unauth/common/HotelCard";
import { minsToHoursMinutes } from "@/utils/Helpers";
import FlightDuration from "./FlightDuration";



export default function OfferDetails({
  offerId,
  locale,
  page = ""
}: {
  offerId: string;
  locale: string;
  page?: string;
}) {
  const { data: offer, isLoading: offerLoading } = useOffer(offerId);
  const { mutateAsync: updateOffer } = useUpdateOffer();
  const { mutate: removeOffer, isPending: isDeleting } = useRemoveOffer();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const t = useTranslations("translations");
  const { data: permissions } = useCurrentUserAgencyPermissions({
    enabled: role === "agency"
  });
  const { toast } = useToast();

  // Use existing keys from locales to satisfy MessageKeys typing
  const OFFER_TYPE_LABEL_KEYS = {
    hotelOnly: 'components.table.fields.hotelOnly',
    flightOnly: 'components.table.fields.flightOnly',
    fullPackage: 'components.table.fields.fullPackage',
  } as const satisfies Record<string, Parameters<typeof t>[0]>;

  const handleCardClick = (image: any) => {
    setSelectedImage(image);
  };

  const handleStatusToggle = async () => {
    if (!offer) {
      return;
    }

    if (offer.status === "soldOut") {
      toast({
        variant: "error",
        description: locale === "ar" ? "تم البيع" : "This offer is sold out",
      });
      return;
    }

    if (role !== "admin" && !permissions?.canEditOffers) {
      toast({
        variant: "error",
        description: role === "admin" ? "" : permissions?.reason,
      });
      return;
    }

    setIsUpdatingStatus(true);
    try {
      await updateOffer({
        id: offerId,
        data: { status: offer.status === "active" ? "deactive" : "active" },
      });
    } catch (error) {
      console.error("Error updating offer status:", error);
      toast({
        variant: "error",
        description: "Error updating offer status",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDeleteOffer = () => {
    removeOffer(offerId, {
      onSuccess: () => {
        router.push(`/${locale}/panel/offers`);
      },
      onError: (error: any) => {
        console.error("Error deleting offer:", error);
      },
    });
  };

  const handleEditClick = () => {
    if (offer?.status === "soldOut") {
      toast({
        variant: "error",
        description: locale === "ar" ? "تم البيع" : "This offer is sold out",
      });
      return;
    }

    if (role !== "admin" && !permissions?.canEditOffers) {
      toast({
        variant: "error",
        description: role === "admin" ? "" : permissions?.reason,
      });
      return;
    }

    router.push(`/${locale}/panel/offers/${offerId}/edit`);
  };

  const handleNoPermissionAction = () => {
    toast({
      variant: "error",
      description: permissions?.reason || 'You are not allowed to deactivate this offer',
    });
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "agency");
  }, []);

  const offerTypeLabelKey = offer?.offerType
    ? OFFER_TYPE_LABEL_KEYS[offer.offerType as keyof typeof OFFER_TYPE_LABEL_KEYS]
    : undefined;

  const isRoundTrip = (offer as any)?.roundTrip === true;
  const showEndDate = offer?.offerType !== 'flightOnly' || isRoundTrip;

  return (
    <Dialog>
      <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
        <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
          <div> {locale === 'ar' ? (offer?.nameAr ?? offer?.name ?? "") : (offer?.name ?? "")}</div>
          {(page !== 'invoice_details' && page !== 'booking_details') && <div className="flex flex-row flex-wrap items-center justify-center gap-3">
            {(role === "admin" || permissions?.canEditOffers) ? (
              <Button variant="outline" onClick={handleEditClick}>
                <Edit />
                {t("common.buttons.edit")}
              </Button>
            ) : (
              <Button variant="outline" onClick={handleNoPermissionAction}>
                <Edit />
                {t("common.buttons.edit")}
              </Button>
            )}

            {role === 'admin' && <DialogTrigger>
              <Button asChild variant="dangerOutline" disabled={offerLoading || isDeleting}>
                <span>
                  <TrashIcon borderColor="#F04438" />
                  {t("common.buttons.delete")}
                </span>
              </Button>
            </DialogTrigger>
            }

            {(role === "admin" || permissions?.canEditOffers) ? (

              <Button asChild variant="outline">
                <div className="flex justify-start items-center gap-2">
                  {offer?.status === "active"
                    ? t("common.buttons.active")
                    : t("common.buttons.deactive")}
                  <Switch
                    checked={offer?.status === "active"}
                    onCheckedChange={handleStatusToggle}
                    disabled={isUpdatingStatus}
                  />
                </div>
              </Button>
            ) : (
              <Button asChild variant="outline" onClick={handleNoPermissionAction}>
                <div className="flex justify-start items-center gap-2">
                  {offer?.status === "active"
                    ? t("common.buttons.active")
                    : t("common.buttons.deactive")}
                  <Switch
                    checked={offer?.status === "active"}
                    disabled={isUpdatingStatus}
                  />
                </div>
              </Button>
            )}
          </div>}
        </div>

        <div className="px-6 pb-6 pt-8">
          <div className="mt-2 w-full space-y-4">
            <p className="text-base font-medium text-[#1A1A1E]">
              {t("components.table.fields.offer_name")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.offer_name")}
                message={offer?.name ?? ""}
              />
            </div>

            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.offer_name_ar")}
                message={offer?.nameAr ?? ""}
              />
            </div>
          </div>

          {role === "admin" ? (
            <div className="mt-2 w-full space-y-4">
              <p className="text-[16px] font-medium">
                {t("components.table.fields.agency")}
              </p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="w-full min-w-[100px] lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.agency_name")}
                  message={offer?.agency?.agencyName ?? ""}
                />
              </div>
            </div>
          ) : null}

          <div className="mt-2 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.category")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/2">
              {Array.isArray(offer?.category) && offer?.category?.length ? (
                <div className="flex flex-wrap gap-2">
                  {offer.category.map((cat: any) => (
                    <OfferInfoCard
                      key={cat.id}
                      title={t("components.table.fields.category")}
                      message={locale === "ar" ? cat?.nameAr : (cat?.nameEn ?? "")}
                    />
                  ))}
                </div>
              ) : (
                <div className="w-full min-w-[100px] lg:w-1/4">
                  <OfferInfoCard
                    title={t("components.table.fields.category")}
                    message={
                      locale === "ar"
                        ? offer?.category?.[0]?.nameAr
                        : (offer?.category?.[0]?.nameEn ?? "")
                    }
                  />
                </div>
              )}
            </div>
          </div>
          <div className="mt-2 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.offer_price")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.adult_type")}
                  message={`${offer?.price?.adult} ${t("common.buttons.kd")}`}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.children_type")}
                  message={`${offer?.price?.children} ${t("common.buttons.kd")}`}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.infant_type")}
                  message={`${offer?.price?.infant} ${t("common.buttons.kd")}`}
                />
              </div>
            </div>
          </div>

          <div className="mt-2 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.quantity")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={''}
                message={`${offer?.quantity ?? '-'}`}
              />
            </div>
          </div>
          <div className="mt-2 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {"Minimum persons count"}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={''}
                message={`${offer?.personsCount ?? '-'}`}
              />
            </div>
          </div>


          {/* images */}
          <div className="mt-2 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.images")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-row flex-wrap items-center justify-start gap-4">
              {offer?.images?.map((image: any, i) => (
                <div
                  key={i}
                  onClick={() => handleCardClick(image)}
                  className="text-dark flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
                >
                  <Image
                    src={image?.filePath || ""}
                    alt={offer?.name || ""}
                    width={100}
                    height={100}
                    className="size-full rounded-[10px] object-cover"
                    unoptimized
                  />
                </div>
              ))}

              <Dialog open={!!selectedImage} onOpenChange={closeModal}>
                <DialogPortal>
                  <DialogContent className="bg-white">
                    {selectedImage && (
                      <div className="flex items-center justify-center">
                        <Image
                          src={selectedImage}
                          alt="Selected Image"
                          width={700}
                          height={700}
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                  </DialogContent>
                </DialogPortal>
              </Dialog>
            </div>
          </div>
          {/* videos */}
          <div className="flex w-full flex-row flex-wrap items-center justify-start gap-4">
            {offer?.videos?.map((video: any, i: number) => (
              <div
                key={i}
                onClick={() => handleCardClick(video)}
                className="relative flex size-[120px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB] overflow-hidden"
              >
                <video
                  src={video?.filePath || ""}
                  className="size-full object-cover rounded-[10px]"
                  muted
                  playsInline
                />
                {/* <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white text-xs font-medium opacity-0 hover:opacity-100 transition">
                  {t("common.buttons.preview")}
                </div> */}
              </div>
            ))}

            {/* Video Modal Preview */}
            <Dialog open={!!selectedImage} onOpenChange={closeModal}>
              <DialogPortal>
                <DialogContent className="bg-white">
                  {selectedImage && selectedImage?.filePath?.match(/\.(mp4|webm|ogg)$/i) ? (
                    <div className="flex items-center justify-center">
                      <video
                        src={selectedImage.filePath}
                        controls
                        autoPlay
                        className="max-h-[80vh] w-auto rounded-lg"
                      />
                    </div>
                  ) : selectedImage ? (
                    <div className="flex items-center justify-center">
                      <Image
                        src={selectedImage.filePath || ""}
                        alt="Selected Media"
                        width={700}
                        height={700}
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  ) : null}
                </DialogContent>
              </DialogPortal>
            </Dialog>
          </div>
          {/* package */}
          <div className="mt-2 w-full space-y-4">
            <p className="text-base font-medium text-[#1A1A1E]">
              {t("components.table.fields.package_type")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.package")}
                message={offerTypeLabelKey ? t(offerTypeLabelKey) : (offer?.offerType ?? '')}
              />
            </div>

            {offer?.offerType !== 'hotelOnly' && (
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.round_trip")}
                  message={isRoundTrip ? t("components.table.fields.yes") : t("components.table.fields.no")}
                />
              </div>
            )}
          </div>
          {/* destination */}
          <div className="mt-2 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.travel_destination")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              {offer?.offerType !== "hotelOnly" && (
                <div className="w-full lg:w-1/4">
                  <OfferInfoCard
                    title={t("components.table.fields.from_where")}
                    message={
                      locale === "ar"
                        ? `${offer?.from?.country?.labelAr} - ${offer?.from?.labelAr}`
                        : `${offer?.from?.country?.label} - ${offer?.from?.label}`
                    }
                  />
                </div>
              )}
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={offer?.offerType === "hotelOnly" ? "Destination" : t("components.table.fields.to_where")}
                  message={
                    locale === "ar"
                      ? `${offer?.to?.country?.labelAr} - ${offer?.to?.labelAr}`
                      : `${offer?.to?.country?.label} - ${offer?.to?.label}`
                  }
                />
              </div>
            </div>
          </div>
          {/* travel date */}
          <div className="mt-2 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.travel_date")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">

              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.start_date")}
                  message={dateWithMonthFormatterLocale(
                    (offer?.startDate ??
                      new Date().toString()) as unknown as Date,
                    locale
                  )}
                />
              </div>
              {showEndDate && (
                <div className="w-full lg:w-1/4">
                  <OfferInfoCard
                    title={t("components.table.fields.end_date")}
                    message={dateWithMonthFormatterLocale(
                      (offer?.endDate ??
                        new Date().toString()) as unknown as Date,
                      locale
                    )}
                  />
                </div>
              )}
              {/* Expired Date */}
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.expired_date")}
                  message={dateWithMonthFormatterLocale(
                    (offer?.expiredDate ??
                      new Date().toString()) as unknown as Date,
                    locale
                  )}

                />
              </div>
            </div>
          </div>
          {/* hotel selected */}
          {(offer?.offerType === "hotelOnly" ||
            offer?.offerType === "fullPackage") && (
              <div>
                <div className="my-4 border-b border-[#E4E7EC] text-base font-medium leading-6 text-[#1A1A1E]">
                  {t("components.table.fields.hotel")}
                </div>

                <div className="w-full lg:w-1/2">
                  <HotelCard
                    data={{
                      data: offer?.servicesIncluded?.hotel?.data,
                      rooms: offer?.servicesIncluded?.hotel?.room || offer?.servicesIncluded?.hotel?.rooms
                    }}
                  />
                </div>
              </div>
            )}

          {(offer?.offerType === "flightOnly" ||
            offer?.offerType === "fullPackage") && (
              <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                  {t("components.table.fields.flight")}
                </div>

                <div className="w-full lg:w-1/2">
                  {offer?.servicesIncluded?.flights
                    ?.map((flight: any) => (
                      <div className="py-6" key={flight.id}>
                        <div className="mb-3 text-lg font-medium text-[#3D3D3D]">
                          {flight.flightType === "departure"
                            ? t("components.table.fields.departure_flight")
                            : t("components.table.fields.inbound_flight")}
                        </div>

                        <div className="mb-3 rounded-2xl border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                          <div className="mb-2 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                            <div className="flex items-center gap-2">
                              <div className="size-[33px] rounded-full">
                                <img
                                  className="size-full rounded-full"
                                  src={flight?.segments[0]?.airline?.avatar}
                                  alt=""
                                />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {locale === "ar"
                                    ? flight?.segments[0]?.airline?.nameAr
                                    : flight?.segments[0]?.airline?.name}
                                </div>
                                <div className="text-xs font-normal text-[#5D5D5D]">
                                  {flight?.segments?.length - 1}{" "}
                                  {t("components.table.fields.layovers")}
                                </div>
                              </div>
                            </div>

                            <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

                            <div className="flex w-full items-center">
                              <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.from")}
                                </div>
                                <div className="text-base font-medium text-[#353535]">
                                  {locale === "ar"
                                    ? flight?.segments[0]?.from?.city?.labelAr
                                    : flight?.segments[0]?.from?.city?.label}
                                </div>
                              </div>

                              <div className="relative w-2/3">
                                <div
                                  className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                        after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
                                >
                                  {locale === 'ar' ? <div className="rtl:rotate-180">
                                    <Airplane />
                                  </div> : <Airplane />}
                                </div>
                                <div className="text-center text-sm font-normal text-[#888888]">
                                  {flight?.segments[0]?.from?.hour}
                                </div>
                              </div>

                              <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.to")}
                                </div>
                                <div className="text-base font-medium text-[#353535]">
                                  {locale === "ar"
                                    ? flight?.segments[flight.segments.length - 1]?.to?.city?.labelAr
                                    : flight?.segments[flight.segments.length - 1]?.to?.city?.label}
                                </div>
                              </div>
                            </div>
                            <FlightDuration
                              mins={flight?.segments.reduce((total: any, segment: any) => total + (segment.durationMinutes || 0), 0)} />

                            <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                              <div className="flex gap-1 flex-col justify-center items-center">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.flight_type")}
                                </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.class === "economy"
                                    ? `${t("components.table.fields.economy")}`
                                    : flight?.class === "premium_economy"
                                      ? `${t("components.table.fields.premium_economy")}`
                                      : flight?.class === "business"
                                        ? `${t("components.table.fields.business")}`
                                        : flight?.class === "first_class"
                                          ? `${t("components.table.fields.first_class")}`
                                          : flight?.class}
                                </div>
                              </div>

                              <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>

                              <div className="flex gap-1 flex-col justify-center items-center">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.luggage_count")} (kg)
                                </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.segments[0]?.luggageKG}
                                </div>
                              </div>
                              <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                              <div className="flex gap-1 flex-col justify-center items-center">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.pieces")}
                                </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.pieces || flight?.segments[0]?.pieces || 0}
                                </div>
                              </div>
                              <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                              <div className="flex gap-1 flex-col justify-center items-center">
                                <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.carry_on')}: </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.carryOnPieces ? flight.carryOnPieces : flight?.segments?.[0]?.carryOnPieces || 0}
                                </div>
                              </div >
                            </div>

                          </div>

                          <div className="px-3 py-4">
                            {flight?.segments?.map((segment: any, index: any) => (
                              <div key={index}>

                                <div className="mb-3">
                                  <div className="text-xs font-normal text-[#888888]">
                                    {dateFormatterWithMonthLocale(
                                      (segment?.from?.date ??
                                        new Date().toString()) as unknown as Date,
                                      locale
                                    )}
                                  </div>
                                  <div className="text-lg font-medium text-[#353535]">
                                    {segment.from.hour}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize">
                                    {locale === "ar"
                                      ? segment.from?.city?.labelAr
                                      : segment.from?.city?.label}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize my-1">
                                    {locale === "ar"
                                      ? segment.from?.airport?.nameAr
                                      : segment.from?.airport?.name}
                                  </div>


                                </div>

                                <div className="">
                                  <div className="text-xs font-normal text-[#888888]">
                                    {dateFormatterWithMonthLocale(
                                      (segment?.to?.date ??
                                        new Date().toString()) as unknown as Date,
                                      locale
                                    )}
                                  </div>
                                  <div className="text-lg font-medium text-[#353535]">
                                    {segment.to.hour}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize">
                                    {locale === "ar"
                                      ? segment.to?.city?.labelAr
                                      : segment.to?.city?.label}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize my-1">
                                    {locale === "ar"
                                      ? segment.to?.airport?.nameAr
                                      : segment.to?.airport?.name}
                                  </div>
                                </div>
                                <FlightDuration mins={segment?.durationMinutes || 0} />
                                {index !== flight.segments.length - 1 && (
                                  <div className="my-6 flex items-center justify-between rounded-full bg-[#F6F6F6] px-4 py-2">
                                    <div className="flex items-center gap-2">
                                      <div className="rtl:rotate-90">
                                        <AirplaneOutline />
                                      </div>
                                      <div className="text-sm font-normal">
                                        {t("components.table.fields.layover_in")}

                                      </div>

                                      <div className="text-sm font-medium">
                                        {locale === "ar"
                                          ? flight.segments[index + 1]?.from?.city
                                            ?.labelAr
                                          : flight.segments[index + 1]?.from?.city
                                            ?.label}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
        </div>
      </div>
      {
        role === 'admin' && <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-[600] rtl:text-right">
              {t("common.message.delete_title")}
            </DialogTitle>
            <DialogDescription className="w-full">
              <p className="text-[14px] font-[400] rtl:text-right">
                {t("common.message.delete_des")}
              </p>
              <div className="mt-[24px] w-full space-y-3">
                <DialogClose className="w-full">
                  <Button
                    onClick={handleDeleteOffer}
                    variant="dangerOutline"
                    className="w-full"
                    disabled={isDeleting}
                  >
                    {isDeleting ? t("common.buttons.deleting") : t("common.buttons.delete")}
                  </Button>
                </DialogClose>
                <DialogClose className="w-full">
                  <Button variant="outline" className="w-full" type="button">
                    {t("common.buttons.cancel")}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      }
    </Dialog >
  );
}
