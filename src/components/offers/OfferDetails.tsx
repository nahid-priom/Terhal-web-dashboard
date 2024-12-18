'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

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
import { Departure, Edit, Return } from '../icons';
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
                    alt={offer?.name}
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

            {offer?.servicesIncluded?.flights?.map((flight: any) => (
              <div key={flight.id}>
                {/* Departure Section */}
                {flight?.flightType === 'departure' && (
                  <div className="mb-3 flex w-full items-center gap-2 rounded-lg bg-[#F9FAFB] p-3 lg:w-1/2">
                    <Departure />
                    <div className="text-2xl font-semibold text-[#497D83]">
                      {t('departure')}
                    </div>
                  </div>
                )}

                {/* Return Section */}
                {flight?.flightType === 'inbound' && (
                  <div className="mb-3 mt-6 flex items-center gap-2 rounded-lg bg-[#F9FAFB] p-3">
                    <Return />
                    <div className="text-2xl font-semibold text-[#497D83]">
                      {t('return')}
                    </div>
                  </div>
                )}

                {/* Segments */}
                {flight?.segments?.map((segment: any) => (
                  <div className="mb-5" key={segment.segmentNumber}>
                    {flight?.segments.length > 1 && (
                      <div>
                        {t('stop')}
                        {' '}
                        {segment.segmentNumber}
                      </div>
                    )}
                    <div className="w-full">
                      <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                        <div className="w-full lg:w-1/5">
                          <OfferInfoCard title={t('airline_company')} message={locale === 'ar' ? segment.airline.nameAr : segment.airline.name} />
                        </div>
                        <div className="w-full lg:w-[14%]">
                          <OfferInfoCard title={t('flight_type')} message={segment.class} />
                        </div>
                        <div className="w-full lg:w-[14%]">
                          <OfferInfoCard title={t('luggage_kq')} message={segment.luggageKG} />
                        </div>
                      </div>
                    </div>

                    {/* From Section */}
                    <div className="mb-3 mt-6 text-lg font-medium leading-6 text-black">
                      {t('from_where')}
                    </div>
                    <div className="w-full">
                      <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                        <div className="w-full lg:w-1/5">
                          <OfferInfoCard title={t('destination')} message={locale === 'ar' ? segment.from?.city?.labelAr : segment.from?.city?.label} />
                        </div>
                        <div className="w-full lg:w-1/5">
                          <OfferInfoCard
                            title={t('date')}
                            message={dateWithMonthFormatterLocale(
                              (segment?.from?.date
                                ?? new Date().toString()) as unknown as Date,
                              locale,
                            )}
                          />
                        </div>
                        <div className="w-full lg:w-[8%]">
                          <OfferInfoCard title={t('hours')} message={segment.from.hour} />
                        </div>
                      </div>
                    </div>

                    {/* To Section */}
                    <div className="mb-3 mt-6 text-lg font-medium leading-6 text-black">
                      {t('to_where')}
                    </div>
                    <div className="w-full">
                      <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                        <div className="w-full lg:w-1/5">
                          <OfferInfoCard title={t('destination')} message={locale === 'ar' ? segment.to?.city?.labelAr : segment.to?.city?.label} />
                        </div>
                        <div className="w-full lg:w-1/5">
                          <OfferInfoCard
                            title={t('date')}
                            message={dateWithMonthFormatterLocale(
                              (segment?.to?.date
                                ?? new Date().toString()) as unknown as Date,
                              locale,
                            )}
                          />
                        </div>
                        <div className="w-full lg:w-[8%]">
                          <OfferInfoCard title={t('hours')} message={segment.to.hour} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}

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
