'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { dateFormatterWithMonthLocale, dateWithMonthFormatterLocale } from '@/utils/locale-date';

import { Button } from '../common/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '../common/dialog';
import { Switch } from '../common/switch';
import { useOffers } from '../hooks/offers/useOffers';
import { Airplane, AirplaneOutline, Edit } from '../icons';
import { TrashIcon } from '../icons/Icons';
import OfferInfoCard from './OfferInfoCard';

export default function OfferDetails({
  offerId,
  locale,
}: {
  offerId: string;
  locale: string;
}) {
  const { offer, getOfferById, deleteOffer, loading, updateOffer } = useOffers();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const t = useTranslations('Offer');
  const a = useTranslations('Actions');
  const l = useTranslations('Airline');

  const handleCardClick = (image: any) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };
  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getOfferById(offerId);
  }, []);

  console.log('offer', offer);
  return (
    <Dialog>
      <div className="rounded-2xl border border-[#F2F4F7]	bg-[#FCFCFD]">
        <div className="flex items-center justify-between border-b	border-[#F2F4F7] px-6 py-3">
          <div>
            {' '}
            {offer?.name ?? ''}
          </div>
          <div className="flex flex-row flex-wrap items-center justify-center gap-3">
            <Link href={`/${locale}/panel/offers/${offerId}/edit`}>
              <Button
                variant="outline"
                className="flex items-center justify-between gap-2 rounded-[12px]"
              >
                <Edit />
                <p>
                  {' '}
                  {a('edit')}
                </p>
              </Button>
            </Link>
            <DialogTrigger>
              <Button
                disabled={loading}
                variant="outline"
                className="flex items-center justify-between gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
              >
                <TrashIcon borderColor="#F04438" />
                <p className="mt-1">{a('delete')}</p>
              </Button>
            </DialogTrigger>

            <Button
              variant="outline"
              className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F9FAFB]"
            >
              <p>
                {offer?.status && offer?.status === 'active' ? a('active') : a('deactive')}
              </p>
              <Switch
                checked={offer?.status === 'active'}
                onCheckedChange={async () => {
                  await updateOffer(offerId, {
                    status: offer?.status === 'active' ? 'deactive' : 'active',
                  });

                  await getOfferById(offerId);
                }}
              />
            </Button>
          </div>
        </div>

        <div className="px-6 pb-6 pt-8">
          <div className="mb-4 w-full space-y-4">
            <p className="text-base font-medium text-[#1A1A1E]">{t('offer_name')}</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard title={t('offer_name')} message={offer?.name ?? ''} />
            </div>
          </div>
          {role === 'admin'
            ? (
                <div className="mb-4 w-full space-y-4">
                  <p className="text-[16px] font-medium">{t('agency')}</p>
                  <hr className="w-full bg-[#F2F4F7]" />
                  <div className="w-full min-w-[100px] lg:w-1/4">
                    <OfferInfoCard title={t('agency_name')} message={offer?.agency?.agencyName ?? ''} />
                  </div>
                </div>
              )
            : null}

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">{t('category')}</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard title={t('category')} message={locale === 'ar' ? offer?.category?.nameAr : offer?.category?.nameEn ?? ''} />
            </div>
          </div>
          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">{t('offer_price')}</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t('adult_type')}
                  message={`${offer?.price?.adult} ${a('kd')}`}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t('children_type')}
                  message={`${offer?.price?.children} ${a('kd')}`}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t('infant_type')}
                  message={`${offer?.price?.infant} ${a('kd')}`}
                />
              </div>
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">{t('travel_destination')}</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t('from_where')}
                  message={
                    locale === 'ar'
                      ? `${offer?.from?.country?.labelAr} - ${offer?.from?.labelAr}`
                      : `${offer?.from?.country?.label} - ${offer?.from?.label}`
                  }
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t('to_where')}
                  message={
                    locale === 'ar'
                      ? `${offer?.to?.country?.labelAr} - ${offer?.to?.labelAr}`
                      : `${offer?.to?.country?.label} - ${offer?.to?.label}`
                  }
                />
              </div>
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">{t('travel_date')}</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t('start_date')}
                  message={dateWithMonthFormatterLocale(
                    (offer?.startDate
                      ?? new Date().toString()) as unknown as Date,
                    locale,
                  )}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title={t('end_date')}
                  message={dateWithMonthFormatterLocale(
                    (offer?.endDate
                      ?? new Date().toString()) as unknown as Date,
                    locale,
                  )}
                />
              </div>
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">{t('images')}</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-row flex-wrap items-center justify-start gap-4">
              {offer?.images?.map((image: any, i) => (
                <div
                  key={i}
                  onClick={() => handleCardClick(image)}
                  className="text-dark flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
                >
                  <Image
                    src={image || ''}
                    alt={offer?.name || ''}
                    width={100}
                    height={100}
                    className="size-full object-contain"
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
            <p className="text-base font-medium text-[#1A1A1E]">{t('package_type')}</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard title={t('package')} message={offer?.offerType} />
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('hotel')}
            </div>

            {/* <div */}
            {/*  className="mb-5 flex w-1/2 items-center space-x-2 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal" */}
            {/* > */}
            {/*  <Checkbox name="withoutHotel" disabled checked /> */}
            {/*  <Label className="text-sm font-normal text-[#344054]"> */}
            {/*    This package will be without hotel */}
            {/*  </Label> */}
            {/* </div> */}

            <div className="mb-4 w-full lg:w-1/2">
              <OfferInfoCard title={t('hotel_name')} message={offer?.servicesIncluded?.hotel?.data?.name} />
            </div>
            <div className="w-full lg:w-1/2">
              <OfferInfoCard title={t('type_of_room')} message={offer?.servicesIncluded?.hotel?.roomType} />
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('flight')}
            </div>

            {/* <div */}
            {/*  className="mb-5 flex w-full items-center space-x-2 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2" */}
            {/* > */}
            {/*  <Checkbox name="withoutHotel" disabled checked /> */}
            {/*  <Label className="text-sm font-normal text-[#344054]"> */}
            {/*    when you choose this, your travel package will be without airplane ticket */}
            {/*  </Label> */}
            {/* </div> */}

            <div className="w-full lg:w-1/2">
              {offer?.servicesIncluded?.flights?.map((flight: any) => (
                <div className="py-6" key={flight.id}>
                  <div className="mb-3 text-lg font-medium text-[#3D3D3D]">
                    {flight.flightType === 'departure' ? l('departure_flight') : l('inbound_flight')}
                  </div>

                  <div
                    className="mb-3 rounded-2xl border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]"
                  >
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
                          <div className="text-sm font-medium text-[#353535]">{locale === 'ar' ? flight?.segments[0]?.airline?.nameAr : flight?.segments[0]?.airline?.name}</div>
                          <div className="text-xs font-normal text-[#5D5D5D]">
                            {flight?.segments?.length - 1}
                            {' '}
                            {l('layovers')}
                          </div>
                        </div>
                      </div>

                      <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

                      <div className="flex w-full items-center">
                        <div className="w-1/3">
                          <div className="text-xs font-normal text-[#888888]">{l('from')}</div>
                          <div className="text-base font-medium text-[#353535]">{locale === 'ar' ? flight?.segments[0]?.from?.city?.labelAr : flight?.segments[0]?.from?.city?.label}</div>
                        </div>

                        <div className="relative w-2/3">
                          <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                        after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
                          >
                            {flight.flightType === 'departure'
                              ? <Airplane />
                              : (
                                  <div className="rotate-180">
                                    {' '}
                                    <Airplane />
                                  </div>
                                )}
                          </div>
                          <div className="text-center text-sm font-normal text-[#888888]">
                            {flight?.segments[0]?.from?.hour}
                          </div>
                        </div>

                        <div className="w-1/3">
                          <div className="text-xs font-normal text-[#888888]">{l('to')}</div>
                          <div
                            className="text-base font-medium text-[#353535]"
                          >
                            { locale === 'ar' ? flight?.segments[0]?.to?.city?.labelAr : flight?.segments[0]?.to?.city?.label}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                        <div>
                          <div className="text-xs font-normal text-[#888888]">{l('flight_type')}</div>
                          <div className="text-sm font-medium text-[#353535]">{flight?.class}</div>
                        </div>
                        <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                        <div>
                          <div className="text-xs font-normal text-[#888888]">{l('baggage')}</div>
                          <div className="text-sm font-medium text-[#353535]">
                            {flight?.segments[0]?.luggageKG}
                            KG
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-3 py-4">
                      {flight.segments.map((segment: any, index: any) => (
                        <div>
                          <div className="mb-3">
                            <div className="text-xs font-normal text-[#888888]">
                              {dateFormatterWithMonthLocale(
                                (segment?.from?.date
                                  ?? new Date().toString()) as unknown as Date,
                                locale,
                              )}
                            </div>
                            <div className="text-lg font-medium text-[#353535]">{segment.from.hour}</div>
                            <div className="text-sm font-normal text-[#888888]">
                              {locale === 'ar' ? segment.from?.city?.labelAr : segment.from?.city?.label}
                            </div>
                          </div>

                          <div className="">
                            <div className="text-xs font-normal text-[#888888]">
                              {dateFormatterWithMonthLocale(
                                (segment?.to?.date
                                  ?? new Date().toString()) as unknown as Date,
                                locale,
                              )}
                            </div>
                            <div className="text-lg font-medium text-[#353535]">{segment.to.hour}</div>
                            <div className="text-sm font-normal text-[#888888]">
                              {locale === 'ar' ? segment.to?.city?.labelAr : segment.to?.city?.label}
                            </div>
                          </div>
                          {index !== flight.segments.length - 1
                          && (
                            <div className="my-6 flex items-center justify-between rounded-full bg-[#F6F6F6] px-4 py-2">
                              <div className="flex items-center gap-2">
                                <div className="rtl:rotate-90">
                                  <AirplaneOutline />
                                </div>
                                <div className="text-sm font-normal">
                                  {l('layover_in')}
                                </div>
                                <div className="text-sm font-medium">
                                  {locale === 'ar'
                                    ? flight.segments[index + 1]?.from?.city?.labelAr
                                    : flight.segments[index + 1]?.from?.city?.label}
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

        </div>
      </div>
      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-[600] rtl:text-right">
            {t('delete_title')}
          </DialogTitle>
          <DialogDescription className="w-full">
            <p className="text-[14px] font-[400] rtl:text-right">
              {t('delete_des')}
            </p>
            <div className="mt-[24px] w-full space-y-3">
              <DialogClose className="w-full">
                <Button
                  onClick={() => {
                    deleteOffer(offerId);
                    router.push(`/${locale}/panel/offers`);
                  }}
                  variant="outline"
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-center text-[#F04438]"
                >
                  {a('delete')}
                </Button>
              </DialogClose>
              <DialogClose className="w-full">
                <Button
                  variant="outline"
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB] text-center"
                >
                  {a('cancel')}
                </Button>
              </DialogClose>
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
