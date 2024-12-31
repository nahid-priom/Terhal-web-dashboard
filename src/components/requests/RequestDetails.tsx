'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { useRequests } from '@/components/hooks/requests/useRequest';
import RequestInfoCard from '@/components/requests/RequestInfoCard';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

import {
  Car,
  Departure,
  DoubleBed,
  Edit,
  Laundry,
  Lotus,
  Luggage,
  Receptionist,
  ReceptionistBell,
  Return,
  SwimmingPool,
  User,
} from '../icons';
import { TrashIcon } from '../icons/Icons';

export default function RequestDetails({
  requestId,
  locale,
}: {
  requestId: string;
  locale: string;
}) {
  const t = useTranslations('Request');
  const o = useTranslations('Offer');

  const { request, getRequestById } = useRequests();

  useEffect(() => {
    getRequestById(requestId);
  }, []);

  return (
    <>
      <div className="mb-3 flex items-center justify-between rounded-lg bg-[#F9FAFB] p-4">
        <div>
          {t('customerRequest')}
        </div>
        <div className="flex flex-row flex-wrap items-center justify-center gap-3">
          <Link href={`/${locale}/panel/requests/${requestId}/edit`}>
            <Edit />
          </Link>

          <div>
            <TrashIcon borderColor="#667085" />
          </div>

        </div>
      </div>

      <div className="mb-10 rounded-2xl border	border-[#F2F4F7] bg-white p-4">
        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('travel_destination')}
          </div>
          <div className="flex gap-3">
            <div className="w-full lg:w-1/4">
              <RequestInfoCard title={o('from_where')} message={locale === 'ar' ? request?.from.labelAr : request?.from.label} />
            </div>
            <div className="w-full lg:w-1/4">
              <RequestInfoCard title={o('to_where')} message={locale === 'ar' ? request?.to.labelAr : request?.to.label} />
            </div>
          </div>
        </div>
        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('travel_date')}
          </div>
          <div className="flex gap-3">
            <div className="w-full lg:w-1/4">
              <RequestInfoCard
                title={o('start_date')}
                message={dateWithMonthFormatterLocale(
                  (request?.startDate
                    ?? new Date().toString()) as unknown as Date,
                  locale,
                )}
              />
            </div>
            <div className="w-full lg:w-1/4">
              <RequestInfoCard
                title={o('end_date')}
                message={dateWithMonthFormatterLocale(
                  (request?.endDate
                    ?? new Date().toString()) as unknown as Date,
                  locale,
                )}
              />
            </div>
          </div>
        </div>
        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('numberOfTravelers')}
          </div>
          <div className="flex gap-3">
            {request?.travelers.adult && (
              <div className="w-full lg:w-1/4">
                <RequestInfoCard
                  title={o('numberOfAdults')}
                  message={`${request?.travelers.adult} ${o('adult_type')}`}
                />
              </div>
            )}

            {request?.travelers.children && (
              <div className="w-full lg:w-1/4">
                <RequestInfoCard
                  title={o('numberOfChildren')}
                  message={`${request?.travelers.children} ${o('children_type')}`}
                />
              </div>
            )}

            {request?.travelers.infant && (
              <div className="w-full lg:w-1/4">
                <RequestInfoCard
                  title={o('numberOfInfant')}
                  message={`${request?.travelers.children} ${o('infant_type')}`}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('airline_company')}
          </div>
          <div className="mb-2 flex items-center gap-3">
            <Departure />
            <div className="text-lg font-semibold text-[#344054]">{o('departure')}</div>
          </div>
          <div className="my-4 text-lg font-medium text-black">
            {o('from_where')}
          </div>
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('airport')} message="Abu Dhabi AUE" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('location')} message="Dubai" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('flight_type')} message="Business" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('date')} message="20/08/24" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('hours')} message="12:30 AM" />
            </div>
          </div>

          <div className="my-4 text-lg font-medium text-black">
            {o('to_where')}
          </div>
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('airport')} message="Abu Dhabi AUE" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('location')} message="Dubai" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('flight_type')} message="Business" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('date')} message="20/08/24" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('hours')} message="12:30 AM" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('luggage_kq')} message="30 KQ" />
            </div>
          </div>

          {/* Arrival */}
          <div className="mb-2 mt-6 flex items-center gap-3">
            <Return />
            <div className="text-lg font-semibold text-[#344054]">{o('arrival')}</div>
          </div>
          <div className="my-4 text-lg font-medium text-black">
            {o('from_where')}
          </div>
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('airport')} message="Abu Dhabi AUE" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('location')} message="Dubai" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('flight_type')} message="Business" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('date')} message="20/08/24" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('hours')} message="12:30 AM" />
            </div>
          </div>

          <div className="my-4 text-lg font-medium text-black">
            {o('to_where')}
          </div>
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('airport')} message="Abu Dhabi AUE" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('location')} message="Dubai" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('flight_type')} message="Business" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('date')} message="20/08/24" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('hours')} message="12:30 AM" />
            </div>
            <div className="w-full lg:w-1/6">
              <RequestInfoCard title={o('luggage_kq')} message="30 KQ" />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('package_type')}
          </div>
          <div className="flex gap-3">
            <div className="w-full lg:w-1/4">
              <RequestInfoCard title={o('package')} message="Full package" />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('hotel')}
          </div>
          <div className="flex gap-3">
            <div className="w-full lg:w-1/4">
              <RequestInfoCard title={o('hotelRating')} message="5.0" />
            </div>
            <div className="w-full lg:w-1/4">
              <RequestInfoCard title={o('specificHotelName')} message="Hilton hotel" />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('anyNote')}
          </div>
          <div className="flex gap-3">
            <div className="w-full lg:w-2/4">
              <RequestInfoCard
                title={o('note')}
                message="Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever s"
              />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
            {o('whatIncludesInHotel')}
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <User />
              <div className="text-sm font-medium text-[#667085]">
                2 Adult
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <DoubleBed />
              <div className="text-sm font-medium text-[#667085]">
                2
                {' '}
                {o('bedroom')}
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <SwimmingPool />
              <div className="text-sm font-medium text-[#667085]">
                {o('pool')}
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <ReceptionistBell />
              <div className="text-sm font-medium text-[#667085]">
                {o('breakfast')}
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <Lotus />
              <div className="text-sm font-medium text-[#667085]">
                {o('gardenView')}
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <Laundry />
              <div className="text-sm font-medium text-[#667085]">
                {o('laundry')}
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <Car />
              <div className="text-sm font-medium text-[#667085]">
                {o('freeParkingOnPremises')}
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <Luggage />
              <div className="text-sm font-medium text-[#667085]">
                {o('luggageDropoffAllowed')}
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
              <Receptionist />
              <div className="text-sm font-medium text-[#667085]">
                {o('buildingStaff')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
