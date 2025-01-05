'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import type { IAirline } from '@/apis/airlines';
import type { IAirport } from '@/apis/airports';
import type { IHotel } from '@/apis/hotel';
import type { ICreateOffer } from '@/apis/offers';
import { Checkbox } from '@/components/common/checkbox';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { Input } from '@/components/common/input';
import { useAirlines } from '@/components/hooks/airlines/useAirlines';
import { useAirports } from '@/components/hooks/airports/useAirports';
import { useDebounce } from '@/components/hooks/common/use-debounce';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import { useRequests } from '@/components/hooks/requests/useRequest';
import { TrashIcon } from '@/components/icons/Icons';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import RequestCard from '@/components/requests/RequestCard';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { dateFormatter } from '@/utils/date';
import CreateResponseSchema from '@/validations/CreateResponseSchema';

import { Button } from '../common/button';
import { Form, FormControl, FormField, FormItem } from '../common/form';
import { Label } from '../common/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../common/select';
import { useOffers } from '../hooks/offers/useOffers';
import { Departure, Plus, Return } from '../icons';

export default function CreateResponse({ requestId, locale }: { requestId: string;locale: string }) {
  const { loading, createOffer } = useOffers();
  const { getHotelsByCity, hotels } = useHotels();
  const { airports, getAirports } = useAirports();
  const { airlines, getAirlines } = useAirlines();
  const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const [flightSearchType, setFlightSearchType] = useState<string>('Amadeus');
  const { request, getRequestById } = useRequests();

  const router = useRouter();
  const { toast } = useToast();
  const a = useTranslations('Actions');
  const v = useTranslations('ValidationMessages');
  const t = useTranslations('Offer');
  const r = useTranslations('Request');

  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);

  const form = useForm({
    resolver: yupResolver(CreateResponseSchema()),
  });

  const { fields: departure, append: appendDeparture, remove: removeDeparture } = useFieldArray({
    control: form.control,
    name: `servicesIncluded.flights.${0}.segments` as never, // Access the first flight's segments
  });
  const { fields: inbound, append: appendInbound, remove: removeInbound } = useFieldArray({
    control: form.control,
    name: `servicesIncluded.flights.${1}.segments`, // Access the first flight's segments
  });
  const addSegment = () => {
    appendDeparture({
      segmentNumber: departure.length + 1,
      flightNumber: '',
      airline: '',
      luggageKG: 0,
      from: { destination: '', date: '', hour: '' },
      to: { destination: '', date: '', hour: '' },
      departureTime: '',
      arrivalTime: '',
      durationMinutes: 0,
      class: '',
    });
  };
  const addSegmentInbound = () => {
    appendInbound({
      segmentNumber: departure.length + 1,
      flightNumber: '',
      airline: '',
      luggageKG: 0,
      from: { city: '', date: '', hour: '' },
      to: { city: '', date: '', hour: '' },
      durationMinutes: 0,
      class: '',
    });
  };

  useEffect(() => {
    if (requestId) {
      getRequestById(requestId);
    }
  }, [requestId]);
  useEffect(() => {
    if (request?.to?.code) {
      getHotelsByCity(request.to.code);
    }
  }, [request?.to?.code]);

  useEffect(() => {
    getAirports('departureFrom');
    getAirports('departureTo');
    getAirports('returnFrom');
    getAirports('returnTo');
    getAirlines('departure');
    getAirlines('return');
  }, []);

  const onSubmit = async (data: any) => {
    const { from, to, startDate, endDate, offerType } = request || {};

    const {
      description,
      expiredHours,
      totalPrice,
      servicesIncluded,
    } = data;

    const payload: ICreateOffer = {
      name: 'offer',
      from: from?.id ?? '',
      to: to?.id ?? '',
      startDate: startDate ?? new Date(),
      endDate: endDate ?? new Date(),
      expiredHours: Number(expiredHours) ?? {},
      totalPrice: Number(totalPrice) ?? {},
      description: description ?? '',
      price: {
        adult: Number(totalPrice) ?? {},
        children: Number(totalPrice) ?? {},
        infant: Number(totalPrice) ?? {},
      },
      offerType,
      servicesIncluded: { ...servicesIncluded, hotel: { data: servicesIncluded.hotel.data, roomType: 'single' } },
      images: [],
      status: 'active',
      request: requestId,
    };

    try {
      await createOffer(payload);

      // delete data.fromCode;
      // delete data.toCode;
      // if (!data?.servicesIncluded?.hotel?.data) {
      //   delete data?.servicesIncluded.hotel;
      // }
      // const { ...rest } = { ...data, request: requestId };
      // const [from, to] = data.destination.split('/');
      // await createOffer({ ...rest });
      router.push(`/${locale}/panel/requests`);
      toast({
        variant: 'success',
        description: 'Response created successfully!',
      });
    }
    catch (error: any) {
      console.error('Error creating Response:', error);

      // Provide user-friendly feedback
      toast({
        variant: 'error',
        description: error?.message || 'Something went wrong while creating the Response.',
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
        flightNumber: segment.flightNumber || '',
        airline: segment?.airline?.id || '',
        luggageKG: segment.luggageKG || 0,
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

    // Update only the departure flight
    form.setValue(`servicesIncluded.flights[${flightType === 'departure' ? 0 : 1}]` as any, {
      flightType,
      flightNumber: selectedFlight?.flightNumber || '',
      segments: mapSegments(selectedFlight?.segments || []),
      class: selectedFlight?.class || 'Economic',
    });
    if (flightType === 'departure') {
      setSelectedDepartureFlight(selectedFlight);
    }
    else {
      setSelectedReturnFlight(selectedFlight);
    }
  };

  const departureAmadeusSearch = async () => {
    const from = request?.from.code;
    const to = request?.to.code;
    const startDate = request?.startDate;
    const endDate = request?.endDate;
    const adults = 2;

    // Validate required fields and date order
    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: v('please_fill_all_fields'),
      });
      return;
    }
    if (endDate && new Date(startDate) > new Date(endDate)) {
      toast({
        variant: 'error',
        description: v('start_date_must_be_before_end_date'),
      });
      return;
    }

    const params: any = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(startDate as unknown as Date),
      adults: adults.toString(),
    };

    try {
      await getFlights(new URLSearchParams(params).toString());
    }
    catch (error) {
      console.error('Error fetching flights:', error);
      toast({
        variant: 'error',
        description: 'error fetching data',
      });
    }
  };

  const returnAmadeusSearch = async () => {
    const from = request?.from.code;
    const to = request?.to.code;
    const startDate = request?.endDate;
    const adults = 2;

    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: v('please_fill_all_fields'),
      });
      return;
    }

    const params: any = {
      originLocationCode: to,
      destinationLocationCode: from,
      departureDate: dateFormatter(startDate as unknown as Date),
      adults: adults.toString(),
    };

    try {
      await getReturnFlights(new URLSearchParams(params).toString());
    }
    catch (error) {
      console.error('Error fetching flights:', error);
      toast({
        variant: 'error',
        description: 'error fetching data',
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

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className=" pb-6">
        <Form {...form}>
          <form
            className="w-full space-y-8"
            onSubmit={form.handleSubmit(
              onSubmit,
            )}
          >
            <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6  py-3">
              <div>Create Response</div>
              <Button
                disabled={loading}
                type="submit"
                className=" w-[160px] rounded-xl bg-[#5E9EA6] px-4 text-base font-[600] text-white"
              >
                {t('create')}
              </Button>
            </div>

            <div className="px-6">
              <RequestCard data={request} locale={locale} />

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('flight')}
                </div>

                <div
                  className="mb-5 flex  w-full items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2"
                >
                  <Checkbox name="withoutHotel" />
                  <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                    {t('without_flight')}
                  </Label>
                </div>

                <div className="mb-3 flex w-full rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-1  lg:w-1/2">
                  <div
                    className={`w-1/2 rounded-md p-3 text-center text-sm hover:cursor-pointer hover:bg-[#497D83] hover:text-white ${
                      flightSearchType === 'Manual' ? 'bg-[#497D83] text-white' : ''
                    }`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setFlightSearchType('Manual')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setFlightSearchType('Manual');
                      }
                    }}
                  >
                    {t('manualMode')}
                  </div>
                  <div
                    className={`w-1/2 rounded-md p-3 text-center text-sm hover:cursor-pointer hover:bg-[#497D83] hover:text-white ${
                      flightSearchType === 'Amadeus' ? 'bg-[#497D83] text-white' : ''
                    }`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setFlightSearchType('Amadeus')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setFlightSearchType('Amadeus');
                      }
                    }}
                  >
                    {t('amadeusMode')}
                  </div>
                </div>

                {flightSearchType === 'Amadeus' ? (
                  <div className="w-full lg:w-1/2">
                    {/* Departure Modal */}
                    <div>
                      <div className="my-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Departure />
                          <div className="text-2xl font-semibold text-[#497D83]">{t('departure')}</div>
                        </div>

                        <Button
                          className="flex   items-center justify-center  rounded-xl bg-[#5E9EA6] p-2  text-white"
                          type="button"
                          onClick={() => setIsDepartureModalOpen(true)}
                        >
                          <Plus />

                          {t('addFlight')}
                        </Button>
                      </div>
                      {selectedDepartureFlight && (
                        <AmadeusAirlineCard
                          key={selectedDepartureFlight?.id}
                          data={selectedDepartureFlight}
                          locale={locale}
                        />
                      )}

                      <AmadeusFlightDrawer
                        isOpen={isDepartureModalOpen}
                        onClose={setIsDepartureModalOpen}
                        position={locale === 'ar' ? 'left' : 'right'}
                        title={a('searchByAmadeus')}
                        locale={locale}
                        flights={amadeusFlights}
                        flightLoading={flightLoading}
                        handleSearch={departureAmadeusSearch}
                        onFlightSelect={flight => handleFlightSelection(flight, 'departure')}
                      />
                    </div>

                    {/* Divider */}
                    <div className="my-3 h-px w-full bg-[#497D83]"></div>

                    {/* Return Modal */}
                    {selectedDepartureFlight && (
                      <div>
                        <div className="my-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Return />
                            <div className="text-2xl font-semibold text-[#497D83]">{t('return')}</div>
                          </div>

                          <Button
                            className="flex   items-center justify-center  rounded-xl bg-[#5E9EA6] p-2  text-white"
                            type="button"
                            onClick={() => setIsReturnModalOpen(true)}
                          >
                            <Plus />

                            {t('addFlight')}
                          </Button>
                        </div>
                        {selectedReturnFlight && (
                          <AmadeusAirlineCard
                            key={selectedReturnFlight?.id}
                            data={selectedReturnFlight}
                            locale={locale}
                          />
                        )}
                        <AmadeusFlightDrawer
                          isOpen={isReturnModalOpen}
                          onClose={setIsReturnModalOpen}
                          position={locale === 'ar' ? 'left' : 'right'}
                          title={a('searchByAmadeus')}
                          locale={locale}
                          flights={amadeusReturnFlights}
                          flightLoading={returnFlightLoading}
                          handleSearch={returnAmadeusSearch}
                          onFlightSelect={flight => handleFlightSelection(flight, 'inbound')}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {/* View for other flightSearchTypes */}
                    <div>
                      {departure.map((field, index) => (
                        <div className="mb-3" key={field.id}>
                          <div
                            className="mb-3 flex w-full items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3 lg:w-1/2"
                          >
                            <div className="flex items-center gap-2">
                              <Departure />
                              <div className="text-2xl font-semibold text-[#497D83]  ">
                                {t('departure')}
                                {' '}
                                {departure.length > 1 && <span>{index + 1}</span>}
                              </div>
                            </div>
                            {departure.length > 1 && (
                              <div className="hover:cursor-pointer" onClick={() => removeDeparture(index)}>
                                <TrashIcon borderColor="#F04438" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="w-full">
                              <div className="flex w-full flex-wrap gap-4">
                                <div className="w-full lg:w-1/5">
                                  <AirlineSelect
                                    form={form}
                                    locale={locale}
                                    airlines={airlines.departure || []}
                                    name={`servicesIncluded.flights.0.segments.${index}.airline`}
                                    getAirlines={search => getAirlines('departure', search)}
                                  />
                                </div>

                                <div className="w-full lg:w-[14%]">
                                  <FlightTypeSelect
                                    form={form}
                                    name={`servicesIncluded.flights.0.segments.${index}.class`}
                                  />
                                </div>
                                <div className="w-full lg:w-[14%]">
                                  <KQTypeSelect
                                    form={form}
                                    name={`servicesIncluded.flights.0.segments.${index}.luggageKG`}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="my-3 text-lg font-medium leading-6 text-black">
                              {t('from_where')}
                            </div>

                            <div className="w-full">
                              <div className="flex flex-wrap gap-4 ">
                                <div className="w-full lg:w-1/5">
                                  <AirportSelect
                                    form={form}
                                    locale={locale}
                                    airports={airports.departureFrom || []}
                                    name={`servicesIncluded.flights.0.segments.${index}.from.airport`}
                                    getAirports={search => getAirports('departureFrom', search)}
                                  />
                                </div>

                                <div className="w-full lg:w-[14%]">
                                  <DatePickerField
                                    label={t('date')}
                                    name={`servicesIncluded.flights.0.segments.${index}.from.date`}
                                    form={form}
                                    locale={locale}
                                  />
                                </div>
                                <div className="w-full lg:w-[14%]">
                                  <HoursSelect
                                    form={form}
                                    name={`servicesIncluded.flights.0.segments.${index}.from.hour`}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="mb-3  mt-5 text-lg font-medium leading-6 text-black">
                              {t('to_where')}
                            </div>

                            <div className="w-full">
                              <div className="flex flex-wrap gap-4">
                                <div className="w-full lg:w-1/5">
                                  <AirportSelect
                                    form={form}
                                    locale={locale}
                                    airports={airports.departureTo || []}
                                    name={`servicesIncluded.flights.0.segments.${index}.to.airport`}
                                    getAirports={search => getAirports('departureTo', search)}
                                  />
                                </div>

                                <div className="w-full lg:w-[14%]">
                                  <DatePickerField
                                    label={t('date')}
                                    name={`servicesIncluded.flights.0.segments.${index}.to.date`}
                                    form={form}
                                    locale={locale}
                                  />
                                </div>
                                <div className="w-full lg:w-[14%]">
                                  <HoursSelect
                                    form={form}
                                    name={`servicesIncluded.flights.0.segments.${index}.to.hour`}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div
                        className="my-5 flex w-fit flex-col items-center justify-center gap-3 rounded-xl bg-[#F2F4F7] p-3 hover:cursor-pointer"
                        onClick={addSegment}
                      >
                        <div className="flex size-8 items-center justify-center rounded-lg bg-[#DEEBED]">
                          <Plus />
                        </div>
                        <div className="text-base font-normal text-[#667085]">
                          {t('additional_stops')}
                        </div>
                      </div>
                    </div>

                    <div>
                      {inbound.map((field, index) => (
                        <div className="mb-3" key={field.id}>

                          <div
                            className="mb-3 flex w-1/2 items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3"
                          >
                            <div className="flex items-center gap-2">
                              <Return />
                              <div className="text-2xl font-semibold text-[#497D83]  ">
                                {t('return')}
                                {' '}
                                {inbound.length > 1 && <span>{index + 1}</span>}
                              </div>
                            </div>
                            {inbound.length > 1
                            && (
                              <div className="hover:cursor-pointer" onClick={() => removeInbound(index)}>
                                <TrashIcon borderColor="#F04438" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="w-full">
                              <div className="flex w-full flex-wrap gap-4">
                                <div className="w-full lg:w-1/5">
                                  <AirlineSelect
                                    form={form}
                                    locale={locale}
                                    airlines={airlines.return || []}
                                    name={`servicesIncluded.flights.1.segments.${index}.airline`}
                                    getAirlines={search => getAirlines('return', search)}
                                  />
                                </div>

                                <div className="w-full lg:w-[14%]">
                                  <FlightTypeSelect
                                    form={form}
                                    name={`servicesIncluded.flights.1.segments.${index}.class`}
                                  />
                                </div>
                                <div className="w-full lg:w-[14%]">
                                  <KQTypeSelect
                                    form={form}
                                    name={`servicesIncluded.flights.1.segments.${index}.luggageKG`}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="my-3 text-lg font-medium leading-6 text-black">
                              {t('from_where')}
                            </div>

                            <div className="w-full">
                              <div className="flex flex-wrap gap-4">
                                <div className="w-full lg:w-1/5">
                                  <AirportSelect
                                    form={form}
                                    locale={locale}
                                    airports={airports.returnFrom || []}
                                    name={`servicesIncluded.flights.1.segments.${index}.from.airport`}
                                    getAirports={search => getAirports('returnFrom', search)}
                                  />

                                </div>

                                <div className="w-full lg:w-[14%]">
                                  <DatePickerField
                                    label={t('date')}
                                    name={`servicesIncluded.flights.1.segments.${index}.from.date`}
                                    form={form}
                                    locale={locale}
                                  />
                                </div>
                                <div className="w-full lg:w-[14%]">
                                  <HoursSelect
                                    form={form}
                                    name={`servicesIncluded.flights.1.segments.${index}.from.hour`}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="mb-3  mt-5 text-lg font-medium leading-6 text-black">
                              {t('to_where')}
                            </div>

                            <div className="w-full">
                              <div className="flex flex-wrap gap-4">
                                <div className="w-full lg:w-1/5">
                                  <AirportSelect
                                    form={form}
                                    locale={locale}
                                    airports={airports.returnTo || []}
                                    name={`servicesIncluded.flights.1.segments.${index}.to.airport`}
                                    getAirports={search => getAirports('returnTo', search)}
                                  />
                                </div>
                                <div className="w-full lg:w-[14%]">
                                  <DatePickerField
                                    label={t('date')}
                                    name={`servicesIncluded.flights.1.segments.${index}.to.date`}
                                    form={form}
                                    locale={locale}
                                  />
                                </div>
                                <div className="w-full lg:w-[14%]">
                                  <HoursSelect
                                    form={form}
                                    name={`servicesIncluded.flights.1.segments.${index}.to.hour`}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>

                        </div>
                      ))}
                      <div
                        className="my-5 flex w-fit flex-col items-center justify-center gap-3 rounded-xl bg-[#F2F4F7] p-3 hover:cursor-pointer"
                        onClick={addSegmentInbound}
                      >
                        <div className="flex size-8 items-center justify-center rounded-lg bg-[#DEEBED]">
                          <Plus />
                        </div>
                        <div className="text-base font-normal text-[#667085]">
                          {t('additional_stops')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('hotel')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <HotelSelect form={form} hotels={hotels} name="servicesIncluded.hotel.data" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="my-4 w-full lg:w-1/4">
                <div className="w-full">
                  <Label>{r('total_price')}</Label>
                  <Input placeholder={r('enterPrice')} {...form.register('totalPrice')} />
                </div>
              </div>

              <div className="my-4 w-full lg:w-1/4">
                <div className="w-full">
                  <Label>{r('expiration_hours')}</Label>
                  <Input placeholder="24 hours" {...form.register('expiredHours')} />
                </div>
              </div>

              <div className="my-4 w-full lg:w-1/2 ">
                <Label>
                  {r('specialNote')}
                </Label>
                <textarea
                  placeholder={r('enterDescription')}
                  rows={5}
                  {...form.register('description')}
                  className="mt-3 w-full rounded-lg border border-gray-300 p-3 text-sm "
                >
                </textarea>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

const getNestedError = (errors: any, name: any) => name.split('.').reduce((acc: any, key: any) => acc?.[key], errors);

interface HotelSelectProps {
  form: any;
  hotels: IHotel[];
  name: string;
}

function HotelSelect({ form, hotels, name }: HotelSelectProps) {
  const t = useTranslations('Offer');
  const a = useTranslations('Actions');
  const [searchTerm, setSearchTerm] = useState('');
  const filteredHotels = hotels?.filter((hotel: any) =>
    hotel.name.toLowerCase().includes(searchTerm.toLowerCase()),
  ) || [];
  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {t('hotel_name')}
            </Label>
            <FormControl>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder={t('select_hotel')} />
                </SelectTrigger>
                <SelectContent>
                  {/* Search input */}
                  <div className="p-2">
                    <input
                      type="text"
                      placeholder={a('search')}
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                    />
                  </div>
                  {/* Filtered items */}
                  {filteredHotels?.length > 0
                    ? (
                        filteredHotels.map((hotel: any) => (
                          <SelectItem key={hotel.id} value={hotel.id}>
                            {hotel.name}
                          </SelectItem>
                        ))
                      )
                    : (
                        <div className="p-2 text-center text-sm text-gray-500">
                          {a('no_results_found')}
                        </div>
                      )}
                </SelectContent>
              </Select>
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
}

interface AirlineSelectProps {
  form: any;
  airlines: IAirline[];
  name?: string;
  getAirlines?: (search: string) => Promise<void>;
  locale: string;
  value?: string;
}

function AirlineSelect({
  form,
  airlines = [],
  name = 'airline',
  getAirlines,
  locale,
  value = 'id',
}: AirlineSelectProps) {
  const t = useTranslations('Offer');
  const a = useTranslations('Actions');

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300); // Add debouncing to search term
  const lastSearchTerm = useRef<string>(''); // Track the last search term

  // Fetch airlines when the debounced search term changes
  useEffect(() => {
    if (getAirlines && debouncedSearchTerm !== lastSearchTerm.current) {
      getAirlines(debouncedSearchTerm); // Call the getAirlines API function
      lastSearchTerm.current = debouncedSearchTerm; // Update the tracked search term
    }
  }, [debouncedSearchTerm, getAirlines]);

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {t('airline_company')}
            </Label>

            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="h-14">
                  <SelectValue placeholder={a('search')} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {/* Search input */}
                <div className="p-2">
                  <input
                    type="text"
                    placeholder={a('search')}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)} // Update search term
                    className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                  />
                </div>

                {/* Filtered airline items */}
                {airlines.length > 0
                  ? (
                      airlines.map(airline => (
                        <SelectItem key={airline.id} value={value === 'iataCode' ? airline.iataCode : airline.id}>
                          <div className="flex items-center gap-2">
                            <div>
                              <p className="text-[16px] font-[400] text-[#344054]">{locale === 'ar' ? airline.nameAr : airline.name}</p>
                            </div>
                          </div>
                        </SelectItem>
                      ))
                    )
                  : (
                      <SelectItem value="no-results" disabled>{a('no_results_found')}</SelectItem>
                    )}
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

interface AirportSelectProps {
  form: any;
  airports: IAirport[];
  name?: string;
  getAirports?: (search: string) => Promise<void>;
  locale: string;
}

function AirportSelect({
  form,
  airports = [],
  name = 'airport',
  getAirports,
  locale,
}: AirportSelectProps) {
  const t = useTranslations('Offer');
  const a = useTranslations('Actions');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300); // Add debouncing to search term
  const lastSearchTerm = useRef<string>(''); // Track the last search term

  // Fetch airports when the debounced search term changes
  useEffect(() => {
    if (getAirports && debouncedSearchTerm !== lastSearchTerm.current) {
      getAirports(debouncedSearchTerm); // Call the getAirports API function
      lastSearchTerm.current = debouncedSearchTerm; // Update the tracked search term
    }
  }, [debouncedSearchTerm, getAirports]);

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {t('airport')}
            </Label>

            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="h-14">
                  <SelectValue placeholder={a('search')} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {/* Search input */}
                <div className="p-2">
                  <input
                    type="text"
                    placeholder={a('search')}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)} // Update search term
                    className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none rtl:text-right"
                  />
                </div>

                {/* Filtered airport items */}
                {airports.length > 0
                  ? (
                      airports.map(airport => (
                        <SelectItem key={airport.id} value={airport.id}>
                          <div className="flex items-center gap-2">
                            <div>
                              <p className="text-[16px] font-[400] text-[#344054]">{locale === 'ar' ? airport.nameAr : airport.name}</p>
                            </div>
                          </div>
                        </SelectItem>
                      ))
                    )
                  : (
                      <SelectItem value="no-results" disabled>{a('no_results_found')}</SelectItem>
                    )}
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

interface FlightTypeSelectProps {
  form: any;
  name: string;
}

function FlightTypeSelect({ form, name }: FlightTypeSelectProps) {
  const t = useTranslations('Offer');

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('flight_type')}</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder=" " />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="Economic">{t('economic')}</SelectItem>
                <SelectItem value="BusinessClass">{t('business_class')}</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

interface KQTypeSelectProps {
  form: any;
  name: string;
}

function KQTypeSelect({ form, name }: KQTypeSelectProps) {
  const t = useTranslations('Offer');

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('luggage_kq')}</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="15">15</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="30">30</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

interface HoursSelectProps {
  form: any;
  name: string;
}

function HoursSelect({ form, name }: HoursSelectProps) {
  const t = useTranslations('Offer');

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('hours')}</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="00:00">00:00</SelectItem>
                <SelectItem value="01:00">01:00</SelectItem>
                <SelectItem value="02:00">02:00</SelectItem>
                <SelectItem value="03:00">03:00</SelectItem>
                <SelectItem value="04:00">04:00</SelectItem>
                <SelectItem value="05:00">05:00</SelectItem>
                <SelectItem value="06:00">06:00</SelectItem>
                <SelectItem value="07:00">07:00</SelectItem>
                <SelectItem value="08:00">08:00</SelectItem>
                <SelectItem value="09:00">09:00</SelectItem>
                <SelectItem value="10:00">10:00</SelectItem>
                <SelectItem value="11:00">11:00</SelectItem>
                <SelectItem value="12:00">12:00</SelectItem>
                <SelectItem value="13:00">13:00</SelectItem>
                <SelectItem value="14:00">14:00</SelectItem>
                <SelectItem value="15:00">15:00</SelectItem>
                <SelectItem value="16:00">16:00</SelectItem>
                <SelectItem value="17:00">17:00</SelectItem>
                <SelectItem value="18:00">18:00</SelectItem>
                <SelectItem value="19:00">19:00</SelectItem>
                <SelectItem value="20:00">20:00</SelectItem>
                <SelectItem value="21:00">21:00</SelectItem>
                <SelectItem value="22:00">22:00</SelectItem>
                <SelectItem value="23:00">23:00</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}
interface DatePickerFieldProps {
  label: string;
  name: string;
  form: any;
  locale?: any;
}

function DatePickerField({ label, name, form, locale }: DatePickerFieldProps) {
  const error = getNestedError(form.formState.errors, name);

  return (
    <div className="flex w-full flex-col gap-2">
      <label className="text-sm font-medium">{label}</label>
      <FloatingDatePicker
        locale={locale}
        date={form.getValues(name) as Date}
        name={name}
        error={error}
        setValue={(name: string, date: Date) => form.setValue(name, date)}
      />
    </div>
  );
}
