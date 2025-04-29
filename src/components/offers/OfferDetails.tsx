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

const getStarRatingIcons = (rating: string | number | undefined) => {
  if (!rating) return null;

  let starCount = 0;

  if (typeof rating === 'number') {
    starCount = rating;
  } else if (typeof rating === 'string') {
    // Handle string number values like "3.5"
    const parsedRating = parseFloat(rating);
    if (!isNaN(parsedRating)) {
      starCount = parsedRating;
    } else {
      // Handle word values like ONE, TWO, THREE, etc.
      const ratingMap: Record<string, number> = {
        'ONE': 1,
        'TWO': 2,
        'THREE': 3,
        'FOUR': 4,
        'FIVE': 5
      };
      starCount = ratingMap[rating] || 0;
    }
  }

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: Math.floor(starCount) }).map((_, index) => (
        <svg key={index} width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12.825 4.34199L13.9999 6.69199C14.1583 7.01699 14.5833 7.32532 14.9416 7.39198L17.0666 7.74198C18.425 7.96698 18.7416 8.95032 17.7666 9.93365L16.1083 11.592C15.8333 11.867 15.675 12.4087 15.7666 12.8003L16.2416 14.8503C16.6166 16.467 15.75 17.1003 14.325 16.2503L12.3333 15.067C11.9749 14.8503 11.375 14.8503 11.0166 15.067L9.02495 16.2503C7.59995 17.092 6.73329 16.467 7.10829 14.8503L7.5833 12.8003C7.67496 12.417 7.51663 11.8753 7.24163 11.592L5.5833 9.93365C4.6083 8.95865 4.92497 7.97531 6.2833 7.74198L8.40829 7.39198C8.76662 7.33365 9.19163 7.01699 9.34996 6.69199L10.525 4.34199C11.15 3.06699 12.1833 3.06699 12.825 4.34199Z" fill="#FFBA00" stroke="#FFBA00" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
};

export default function OfferDetails({
  offerId,
  locale,
}: {
  offerId: string;
  locale: string;
}) {
  const { data: offer, isLoading: offerLoading } = useOffer(offerId);
  const { mutateAsync: updateOffer } = useUpdateOffer();
  const { mutate: removeOffer } = useRemoveOffer();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const t = useTranslations("translations");
  const { data: permissions } = useCurrentUserAgencyPermissions({
    enabled: role === "agency"
  });
  const { toast } = useToast();

  const handleCardClick = (image: any) => {
    setSelectedImage(image);
  };

  const handleStatusToggle = async () => {
    if (!offer) {
      return;
    }

    if (role !== "admin" && !permissions?.canEditOffers) {
      toast({
        variant: "error",
        description: role === "admin" ? "" : permissions?.reason,
      });
      return;
    }

    await updateOffer({
      id: offerId,
      data: { status: offer.status === "active" ? "deactive" : "active" },
    });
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
      description: permissions?.reason,
    });
  };

  const closeModal = () => {
    setSelectedImage(null);
  };
  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "agency");
  }, []);

  return (
    <Dialog>
      <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
        <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
          <div> {offer?.name ?? ""}</div>
          <div className="flex flex-row flex-wrap items-center justify-center gap-3">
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

            <DialogTrigger>
              <Button variant="dangerOutline" disabled={offerLoading}>
                <TrashIcon borderColor="#F04438" />
                {t("common.buttons.delete")}
              </Button>
            </DialogTrigger>


            {(role === "admin" || permissions?.canEditOffers) ? (
              <Button variant="outline">
                {offer?.status === "active"
                  ? t("common.buttons.active")
                  : t("common.buttons.deactive")}
                <Switch
                  checked={offer?.status === "active"}
                  onCheckedChange={handleStatusToggle}
                />
              </Button>
            ) : (
              <Button variant="outline" onClick={handleNoPermissionAction}>
                {offer?.status === "active"
                  ? t("common.buttons.active")
                  : t("common.buttons.deactive")}
                <Switch
                  checked={offer?.status === "active"}

                />
              </Button>
            )}
          </div>
        </div>

        <div className="px-6 pb-6 pt-8">
          <div className="mb-4 w-full space-y-4">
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
          </div>

          {role === "admin" ? (
            <div className="mb-4 w-full space-y-4">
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

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.category")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.category")}
                message={
                  locale === "ar"
                    ? offer?.category?.nameAr
                    : (offer?.category?.nameEn ?? "")
                }
              />
            </div>
          </div>
          <div className="mb-4 w-full space-y-4">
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

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.travel_destination")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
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
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.to_where")}
                  message={
                    locale === "ar"
                      ? `${offer?.to?.country?.labelAr} - ${offer?.to?.labelAr}`
                      : `${offer?.to?.country?.label} - ${offer?.to?.label}`
                  }
                />
              </div>
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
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
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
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
              {/* <div */}
              {/*  className="flex size-[88px] items-center justify-center rounded-[10px] border  border-solid border-[#E4E7EC]" */}
              {/* > */}
              {/*  {offer?.images.length} */}
              {/* </div> */}
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
            <p className="text-base font-medium text-[#1A1A1E]">
              {t("components.table.fields.package_type")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.package")}
                message={offer?.offerType}
              />
            </div>
          </div>

          {(offer?.offerType === "hotelOnly" ||
            offer?.offerType === "fullPackage") && (
              <div>
                <div className="my-4 border-b border-[#E4E7EC]  text-base font-medium leading-6 text-[#1A1A1E]">
                  {t("components.table.fields.hotel")}
                </div>

                <div className="w-full lg:w-1/2">
                  <div className="py-6">
                    <div className="mb-3 rounded-2xl border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                      <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                        <div className="flex items-center gap-2">
                          <div className="size-[33px] rounded-full bg-[#F6F6F6] flex items-center justify-center">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M7.5 10.625H5V13.125H7.5V10.625Z" fill="#5F9AA5" />
                              <path d="M12.5 10.625H10V13.125H12.5V10.625Z" fill="#5F9AA5" />
                              <path d="M17.5 18.125V3.125C17.5 2.8925 17.4078 2.6775 17.2437 2.51375C17.0797 2.35 16.865 2.25781 16.6328 2.25781H3.36719C3.135 2.25781 2.92031 2.35 2.75625 2.51375C2.59219 2.6775 2.5 2.8925 2.5 3.125V18.125C2.5 18.2225 2.54297 18.3162 2.61953 18.3926C2.69609 18.469 2.79 18.5117 2.89062 18.5117H4.0625C4.16313 18.5117 4.25703 18.469 4.33359 18.3926C4.41016 18.3162 4.45313 18.2225 4.45312 18.125V16.25H15.5469V18.125C15.5469 18.2225 15.5898 18.3162 15.6664 18.3926C15.743 18.469 15.8369 18.5117 15.9375 18.5117H17.1094C17.21 18.5117 17.3039 18.469 17.3805 18.3926C17.457 18.3162 17.5 18.2225 17.5 18.125ZM15.5469 14.2969H4.45312V4.375H15.5469V14.2969Z" fill="#5F9AA5" />
                            </svg>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-[#353535]">
                              {offer?.servicesIncluded?.hotel?.data?.name}
                            </div>
                            <div className="text-xs font-normal text-[#5D5D5D] flex items-center">
                              {offer?.servicesIncluded?.hotel?.data?.address?.city || ''}
                              {offer?.servicesIncluded?.hotel?.data?.starRating && (
                                <span className="flex items-center  gap-1">
                                  {getStarRatingIcons(offer?.servicesIncluded?.hotel?.data?.starRating)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {(offer?.servicesIncluded?.hotel?.data?.description ||
                        (offer?.servicesIncluded?.hotel?.data?.amenities && offer?.servicesIncluded?.hotel?.data?.amenities.length > 0)) && (
                          <div className="px-3 py-4">
                            {offer?.servicesIncluded?.hotel?.data?.description && (
                              <div className="mb-4">
                                <div className="text-sm font-medium text-[#353535] mb-2">
                                  {t("components.table.fields.description")}
                                </div>
                                <div className="text-sm font-normal text-[#5D5D5D]">
                                  {offer?.servicesIncluded?.hotel?.data?.description}
                                </div>
                              </div>
                            )}

                            {offer?.servicesIncluded?.hotel?.data?.amenities && offer?.servicesIncluded?.hotel?.data?.amenities.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-[#353535] mb-2">
                                  {t("components.table.fields.package")}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {offer?.servicesIncluded?.hotel?.data?.amenities.map((amenity: any, index: number) => (
                                    <div key={index} className="px-3 py-1 bg-[#F6F6F6] rounded-full text-xs text-[#353535]">
                                      {amenity.title}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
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
                  {offer?.servicesIncluded?.flights?.map((flight: any) => (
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

                          <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                            <div>
                              <div className="text-xs font-normal text-[#888888]">
                                {t("components.table.fields.flight_type")}
                              </div>
                              <div className="text-sm font-medium text-[#353535]">
                                {flight?.class}
                              </div>
                            </div>
                            <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                            <div>
                              <div className="text-xs font-normal text-[#888888]">
                                {t("components.table.fields.baggage")}
                              </div>
                              <div className="text-sm font-medium text-[#353535]">
                                {flight?.segments[0]?.luggageKG}
                                KG
                              </div>
                            </div>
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
                                <div className="text-sm font-normal text-[#888888]">
                                  {locale === "ar"
                                    ? segment.from?.city?.labelAr
                                    : segment.from?.city?.label}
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
                                <div className="text-sm font-normal text-[#888888]">
                                  {locale === "ar"
                                    ? segment.to?.city?.labelAr
                                    : segment.to?.city?.label}
                                </div>
                              </div>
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
                                  {/* <div */}
                                  {/*  className="w-fit rounded-full border-2 border-white px-4 py-2 text-xs font-medium text-[#353535] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]" */}
                                  {/* > */}
                                  {/* </div> */}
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
      <DialogContent className="bg-white">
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
                >
                  {t("common.buttons.delete")}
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
    </Dialog>
  );
}
