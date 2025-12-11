'use client';
import {
  ArrowRight,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';
import { WhatsappShareButton } from 'react-share';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/common/avatar';
import { Button } from '@/components/common/button';
import { Dialog, DialogContent, DialogPortal, DialogTrigger } from '@/components/common/dialog';
import { Airplane, AirplaneOutline, MessageText, Share } from '@/components/icons';
import AirlineCard from '@/components/unauth/common/AirlineCard';
import HotelCard from '@/components/unauth/common/HotelCard';
import { dateFormatterWithMonthLocale } from '@/utils/locale-date';
import OfferRefundBadge from './OfferRefundBadge';
import { minsToHoursMinutes } from '@/utils/Helpers';
import FlightDuration from '@/components/offers/FlightDuration';

export default function OfferDetail({ offer, locale }: { offer: any; locale: string }) {
  const t = useTranslations('translations');
  const router = useRouter();
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  useEffect(() => {
    console.log({ offer })
    //add offer prices to sessionstorage
    sessionStorage.setItem('adultPrice', offer.price.adult)
    sessionStorage.setItem('childrenPrice', offer.price.children)
    sessionStorage.setItem('enfantPrice', offer.price.enfant)
  }, [])


  function ImagesGrid(props: any) {
    const length = props?.data.length;
    if (length === 1) {
      return (
        <div className="w-full rounded-2xl border">
          <Image
            src={props.data[0].filePath}
            alt={offer.name}
            width={800}
            height={500}
            unoptimized
            className="h-[60vh] w-full rounded-2xl object-cover"
          />
        </div>
      );
    }
    else if (length === 2) {
      return (
        <div className="flex w-full gap-1 rounded-2xl border">
          <div className="w-1/2">
            <Image
              src={props.data[0].filePath}
              alt={offer.name}
              width={800}
              height={500}
              unoptimized
              className="h-[60vh] w-full object-cover ltr:rounded-l-2xl rtl:rounded-r-2xl"
            />
          </div>
          <div className="w-1/2">
            <Image
              src={props.data[1].filePath}
              alt={offer.name}
              width={800}
              height={500}
              unoptimized
              className="h-[60vh] w-full object-cover ltr:rounded-r-2xl rtl:rounded-l-2xl"
            />
          </div>
        </div>
      );
    }
    else if (length === 3) {
      return (
        <div className="flex w-full flex-row-reverse gap-1 rounded-2xl border">
          <div className="w-1/2">
            <Image
              src={props.data[0].filePath}
              alt={offer.name}
              width={800}
              height={500}
              unoptimized
              className="h-[60vh] w-full object-cover ltr:rounded-r-2xl rtl:rounded-l-2xl"
            />
          </div>
          <div className="flex w-1/2 flex-col gap-1">
            <div className="w-full">
              <Image
                src={props.data[1].filePath}
                alt={offer.name}
                width={800}
                height={500}
                unoptimized
                className="h-[30vh] w-full object-cover ltr:rounded-tl-2xl rtl:rounded-tr-2xl"
              />
            </div>
            <div className="w-full">
              <Image
                src={props.data[2].filePath}
                alt={offer.name}
                width={800}
                height={500}
                unoptimized
                className="h-[30vh] w-full object-cover ltr:rounded-bl-2xl rtl:rounded-br-2xl"
              />
            </div>
          </div>
        </div>
      );
    }
    else if (length === 4) {
      return (
        <div className="flex w-full flex-row-reverse gap-1 rounded-2xl border">
          <div className="flex w-1/2 flex-col gap-1">
            <div className="w-full">
              <Image
                src={props.data[0].filePath}
                alt={offer.name}
                width={800}
                height={500}
                unoptimized
                className="h-[30vh] w-full object-cover ltr:rounded-tr-2xl  rtl:rounded-tl-2xl"
              />
            </div>
            <div className="w-full">
              <Image
                src={props.data[1].filePath}
                alt={offer.name}
                width={800}
                height={500}
                unoptimized
                className="h-[30vh] w-full object-cover ltr:rounded-br-2xl rtl:rounded-bl-2xl"
              />
            </div>
          </div>
          <div className="flex w-1/2 flex-col gap-1">
            <div className="w-full">
              <Image
                src={props.data[2].filePath}
                alt={offer.name}
                width={800}
                height={500}
                unoptimized
                className="h-[30vh] w-full object-cover ltr:rounded-tl-2xl rtl:rounded-tr-2xl"
              />
            </div>
            <div className="w-full">
              <Image
                src={props.data[3].filePath}
                alt={offer.name}
                width={800}
                height={500}
                unoptimized
                className="h-[30vh] w-full object-cover  ltr:rounded-bl-2xl rtl:rounded-br-2xl"
              />
            </div>
          </div>
        </div>
      );
    }
    else if (length === 5) {
      return (
        <div className="flex w-full flex-row-reverse gap-1 rounded-2xl border">
          <div className="relative w-1/2">
            <Image
              src={props.data[0].filePath}
              alt={offer.name}
              width={800}
              height={500}
              unoptimized
              className="h-[60.5vh] w-full object-cover ltr:rounded-r-2xl rtl:rounded-l-2xl"
            />

            <Dialog>
              <div className="absolute bottom-4 ltr:right-4 rtl:left-4">
                <DialogTrigger asChild>
                  <Button
                    className="w-[160px] rounded-xl bg-[#5E9EA6] px-4 text-base font-[600] text-white"
                  >
                    {t('common.buttons.show_all_photos')}
                  </Button>
                </DialogTrigger>
              </div>
              <DialogPortal>
                <DialogContent
                  className="max-w-4xl overflow-auto bg-white"
                  style={{
                    maxHeight: '90vh',
                  }}
                >
                  <div className="my-3 text-3xl font-bold">
                    All photos
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {props.data.map((src: any, index: any) => (
                      <div key={index} className="w-full">
                        <Image
                          src={src}
                          alt={`offer image ${index + 1}`}
                          width={800}
                          height={500}
                          unoptimized
                          className="w-full rounded-lg object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </DialogPortal>
            </Dialog>
          </div>
          <div className="w-1/2">
            <div className="flex w-full flex-row-reverse gap-1">
              <div className="flex w-1/2 flex-col gap-1">
                <div className="w-full">
                  <Image
                    src={props.data[1].filePath}
                    alt={offer.name}
                    width={800}
                    height={500}
                    unoptimized
                    className="h-[30vh] w-full  object-cover"
                  />
                </div>
                <div className="w-full">
                  <Image
                    src={props.data[2].filePath}
                    alt={offer.name}
                    width={800}
                    height={500}
                    unoptimized
                    className="h-[30vh] w-full object-cover"
                  />
                </div>
              </div>
              <div className="flex w-1/2 flex-col gap-1">
                <div className="w-full">
                  <Image
                    src={props.data[3].filePath}
                    alt={offer.name}
                    width={800}
                    height={500}
                    unoptimized
                    className="h-[30vh] w-full object-cover  ltr:rounded-tl-2xl rtl:rounded-tr-2xl"
                  />
                </div>
                <div className="w-full">
                  <Image
                    src={props.data[4].filePath}
                    alt={offer.name}
                    width={800}
                    height={500}
                    unoptimized
                    className="h-[30vh] w-full object-cover ltr:rounded-bl-2xl rtl:rounded-br-2xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    else {
      return null;
    }
  }

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;

  return (
    <div className="relative my-3 px-1">
      <div className=" w-full overflow-hidden"></div>
      <div className="w-full  overflow-hidden rounded-md md:pb-[30px]">
        <div className="mx-auto ">
          <div className="relative size-full">
            <div className="mx-4 flex items-center justify-between">
              <Link href={`/${locale}`}>
                <div
                  className="flex size-11 items-center justify-center rounded-full bg-[#00000066] rtl:rotate-180"
                >
                  <ChevronLeft className="text-white" />
                </div>
              </Link>
              <div className="flex gap-3">
                <div className="flex size-11 items-center justify-center rounded-full bg-[#00000066]">
                  <WhatsappShareButton url={currentUrl}>
                    <Share />
                  </WhatsappShareButton>
                </div>
                <div className="hidden size-11 items-center justify-center rounded-full bg-[#00000066]">
                  <Heart className="text-white" />
                </div>
              </div>
            </div>
          </div>

          <div className="my-4 space-y-4 px-1 md:px-3 lg:mx-10">
            <ImagesGrid data={offer?.images || []} alt={offer?.name || 'Offer Image'} />
          </div>

          {/* <div className="m-2 flex w-full justify-center gap-2 rounded-full bg-transparent"> */}
          {/*  <p className="rounded-full border-2 border-solid border-[#c7c7c7] bg-[#FFFFFFCC] px-1 md:px-3 py-2 text-[14px] font-medium text-[#353535]"> */}
          {/*    20% */}
          {/*    {' '} */}
          {/*    {t('discount')} */}
          {/*  </p> */}
          {/* </div> */}

          <div className="my-4 space-y-4 px-1 md:px-3 lg:mx-10">
            <h4 className="text-xl font-medium text-[#3D3D3D] md:text-[36px] ">
              {locale === 'ar' ? (offer.nameAr || offer.name) : offer.name}
            </h4>
            <OfferRefundBadge refundable={offer?.isRefundable} />


            <div className="my-1  flex items-start justify-start gap-5 flex-col sm:flex-row">
              <div className="rounded-full">
                <div
                  className="flex h-10 items-center justify-start gap-3 rounded-full border border-solid border-[#E7E7E7] bg-[#F6F6F6] px-6 text-[14px] font-[400] text-[#888888]"
                >
                  <MapPin className="h-6" />
                  <p className="mt-4 text-[14px] font-normal text-[#3D3D3D] capitalize">
                    {locale === 'ar' ? offer?.from?.labelAr : offer?.from?.label}
                    {' '}
                    -
                    {' '}
                    {locale === 'ar' ? offer.to?.labelAr : offer.to?.label}
                  </p>
                </div>
              </div>
              <div className="rounded-full">
                <div
                  className="flex h-10 items-center justify-start gap-3 rounded-full border border-solid border-[#E7E7E7] bg-[#F6F6F6] px-6 text-[14px] font-[400] text-[#888888]"
                >
                  <CalendarRange />
                  <p className="text-[14px] font-[400] text-[#888888]">
                    {dateFormatterWithMonthLocale(
                      (offer?.startDate
                        ?? new Date().toString()) as unknown as Date,
                      locale,
                    )}
                    {' '}
                    -
                    {' '}
                    {dateFormatterWithMonthLocale(
                      (offer?.endDate
                        ?? new Date().toString()) as unknown as Date,
                      locale,
                    )}
                  </p>
                </div>
              </div>
            </div>
            <div
              className="my-4 flex max-w-sm items-start justify-between gap-3 text-[14px] font-[400] text-[#5D5D5D] flex-col sm:flex-row"
            >
              <div className="flex items-center justify-start gap-3">
                <h4 className="text-[14px] font-normal">
                  {t('components.table.fields.price')}
                  {' '}
                  :
                  {' '}
                </h4>
                <h6 className="text-[15px] font-medium">
                  {' '}
                  {offer.price.adult}
                  {' '}
                  {t('common.buttons.kd')}
                </h6>
              </div>
              <div className="flex items-center justify-start gap-3">
                <h4 className="text-[14px] font-normal">
                  {t('components.table.fields.quantity')}
                  {' '}
                  :
                  {' '}
                </h4>
                <h6 className="text-[15px] font-medium">
                  {offer.quantity ?? '-'}
                </h6>
              </div>
              {/* <div>|</div> */}
              {/* <div className="flex items-center justify-start gap-3"> */}
              {/*  <h4 className="text-[14px] font-normal"> */}
              {/*    {t('children_type')} */}
              {/*    {' '} */}
              {/*    : */}
              {/*    {' '} */}
              {/*  </h4> */}
              {/*  <h6 className="text-[15px] font-medium"> */}
              {/*    {offer.price.children} */}
              {/*  </h6> */}
              {/* </div> */}
              {/* <div>|</div> */}
              {/* <div className="flex items-center justify-start gap-3"> */}
              {/*  <h4 className="text-[14px] font-normal"> */}
              {/*    {t('infant_type')} */}
              {/*    {' '} */}
              {/*    : */}
              {/*    {' '} */}
              {/*  </h4> */}
              {/*  <h6 className="text-[15px] font-medium"> */}
              {/*    {offer.price.infant} */}
              {/*  </h6> */}
              {/* </div> */}
            </div>
          </div>
          <div className="my-8 w-full border border-solid border-[#F6F6F6]"></div>
          <div className="my-4 space-y-4 px-1 md:px-3 lg:mx-10">
            <div className="flex items-start justify-between">
              <h4 className="text-lg font-medium text-[#3D3D3D]">{t('components.table.fields.agency')}</h4>
              <Link href={`/${locale}/agency/${offer.agency.id}?offerId=${offer.id}`}>
                <h4 className="flex items-center text-lg font-medium text-[#5F9AA5]">
                  {t('components.table.fields.details')}
                  <div className="rtl:rotate-180">
                    <ChevronRight />
                  </div>
                </h4>
              </Link>
            </div>
            <div
              className="flex items-center justify-between rounded-full border border-solid border-[#E7E7E7] bg-[#F6F6F6] px-1 md:px-5 py-1"
            >
              <div className="flex flex-[4] items-center justify-start gap-2">
                <Avatar
                  className="flex size-12 items-center justify-center overflow-hidden rounded-full ring-1 "
                >
                  <AvatarImage
                    className="rounded-full"
                    src={!(offer.agency.avatar || offer.agency.avatar?.filePath) ? 'https://github.com/shadcn.png' : offer.agency.avatar?.filePath}
                  />
                  <AvatarFallback>
                    {offer.agency?.agencyName?.substring(0, 1)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[16px] font-[600] text-[#344054] md:text-lg">
                    {offer.agency.agencyName}
                  </p>
                  <p className="text-[14px] font-[400] text-[#475467]">
                    {offer.agency.email}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {(offer.offerType === 'flightOnly' || offer.offerType === 'fullPackage') && (
            <div className="my-4 space-y-4 px-1 md:px-3 lg:mx-10">
              <div className="flex items-start justify-between">
                <h4 className="text-lg font-medium text-[#3D3D3D]">{t('components.table.fields.airline_details')}</h4>
                <Link href={`/${locale}/airline/${offer.id}?offerId=${offer.id}`}>
                  <h4 className="flex items-center text-lg font-medium text-[#5F9AA5]">
                    {t('components.table.fields.details')}
                    <div className="rtl:rotate-180">
                      <ChevronRight />
                    </div>
                  </h4>
                </Link>
              </div>
              <div className="w-full lg:w-1/2">
                {offer?.servicesIncluded?.flights
                  ?.map((flight: any) => (
                    <div className="py-2" key={flight.id}>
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
                              <div className="text-sm font-medium text-[#353535] capitalize">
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
                              <div className="text-base font-medium text-[#353535] capitalize">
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
                              <div className="text-base font-medium text-[#353535] capitalize">
                                {locale === "ar"
                                  ? flight?.segments[flight.segments.length - 1]?.to?.city?.labelAr
                                  : flight?.segments[flight.segments.length - 1]?.to?.city?.label}
                              </div>
                            </div>
                          </div>
                          <FlightDuration mins={flight?.segments.reduce((total: any, segment: any) => total + (segment.durationMinutes || 0), 0)} />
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
                              <div className="text-sm font-normal text-[#888888] flex justify-start items-center">
                                <FlightDuration mins={segment?.durationMinutes || 0} />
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

          {(offer.offerType === 'hotelOnly' || offer.offerType === 'fullPackage') && (
            <div className="my-4 space-y-4 px-1 md:px-3 lg:mx-10">
              <div className="flex items-start justify-between">
                <h4 className="text-lg font-medium text-[#3D3D3D]">{t('components.table.fields.hotel_details')}</h4>
                <Link href={`/${locale}/hotel/${offer?.servicesIncluded?.hotel?.data?.id}?offerId=${offer.id}`}>
                  <h4 className="flex items-center text-lg font-medium text-[#5F9AA5]">
                    {t('components.table.fields.details')}
                    <div className="rtl:rotate-180">
                      <ChevronRight />
                    </div>
                  </h4>
                </Link>
              </div>

              <HotelCard data={offer?.servicesIncluded?.hotel} />
              {offer?.servicesIncluded?.hotel?.availableRoomTypes?.length > 0 && (
                <div className="mt-6 rounded-2xl border border-[#E7E7E7] bg-[#FAFAFA] p-4">
                  <h5 className="text-lg font-semibold text-[#3D3D3D] mb-3">
                    {t('components.table.fields.room_types')}
                  </h5>

                  <div className="flex flex-wrap gap-2">
                    {offer.servicesIncluded.hotel.availableRoomTypes.map(
                      (room: string, index: number) => (
                        <span
                          key={index}
                          className="rounded-full border border-[#BFDDE2] bg-[#F2F9F9] px-4 py-1 text-sm font-medium text-[#3D3D3D]"
                        >
                          {room}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>

    </div>
  );
}
