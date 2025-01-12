'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { IHotel } from '@/apis/hotel';
import type { ICreateOffer } from '@/apis/offers';
import { Checkbox } from '@/components/common/checkbox';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { Input } from '@/components/common/input';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import { useRequests } from '@/components/hooks/requests/useRequest';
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
  const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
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
      router.push(`/${locale}/panel/requests/${requestId}`);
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
    const startDate = request?.startDate || form.getValues('startDate');
    const endDate = request?.endDate || form.getValues('endDate');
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
    const startDate = request?.endDate || form.getValues('endDate');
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

              <div className="mt-5 flex w-full gap-4 lg:w-1/2">

                <div className="w-1/2">
                  {!request?.startDate && (
                    <DatePickerField
                      label={t('start_date')}
                      name="startDate"
                      form={form}
                      locale={locale}
                    />
                  )}
                </div>

                <div className="w-1/2">

                  {!request?.endDate && (
                    <DatePickerField
                      label={t('end_date')}
                      name="endDate"
                      form={form}
                      locale={locale}
                    />
                  )}
                </div>
              </div>

              {(request?.offerType === 'fullPackage' || request?.offerType === 'hotelOnly') && (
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
              )}

              {(request?.offerType === 'fullPackage' || request?.offerType === 'flightOnly') && (
                <div className="">
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('flight')}
                  </div>

                  <div
                    className="mb-5 hidden  w-full items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2"
                  >
                    <Checkbox name="withoutHotel" />
                    <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                      {t('without_flight')}
                    </Label>
                  </div>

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
                </div>
              )}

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

const getNestedError = (errors: any, name: any) => name.split('.').reduce((acc: any, key: any) => acc?.[key], errors);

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
