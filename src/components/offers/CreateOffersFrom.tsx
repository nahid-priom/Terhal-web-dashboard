'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

import type { IAirline } from '@/apis/airlines';
import type { IAirport } from '@/apis/airports';
import type { ICategory } from '@/apis/categories';
import type { ICity } from '@/apis/cities';
import type { IHotel } from '@/apis/hotel';
import { Checkbox } from '@/components/common/checkbox';
import { Dialog, DialogContent, DialogPortal } from '@/components/common/dialog';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { FloatingInput } from '@/components/common/floatingInput';
import { Spinner } from '@/components/common/loading';
import { useAirlines } from '@/components/hooks/airlines/useAirlines';
import { useAirports } from '@/components/hooks/airports/useAirports';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useCities } from '@/components/hooks/cities/useCities';
import { useDebounce } from '@/components/hooks/common/use-debounce';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import { TrashIcon } from '@/components/icons/Icons';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { dateFormatter } from '@/utils/date';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Avatar, AvatarFallback, AvatarImage } from '../common/avatar';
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
import { useAgency } from '../hooks/agencies/useAgency';
import { useFileUpload } from '../hooks/files/useUpload';
import { useOffers } from '../hooks/offers/useOffers';
import { Departure, Plus, PlusOutline, Return, Search } from '../icons';

export default function CreateOfferForm(props: any) {
  const locale = props.props;
  const { loading, createOffer } = useOffers();
  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { getAgencies, agencies } = useAgency();
  const { getCategories, categories } = useCategories();
  const { getHotelsByCity, hotels } = useHotels();
  const { airports, getAirports } = useAirports();
  const { airlines, getAirlines } = useAirlines();
  const { cities, getCities } = useCities();
  const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const [avatars, setAvatars] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [flightSearchType, setFlightSearchType] = useState<string>('Amadeus');
  const router = useRouter();
  const { toast } = useToast();
  const a = useTranslations('Actions');
  const v = useTranslations('ValidationMessages');
  const t = useTranslations('Offer');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(v)),
    defaultValues: {
      name: '',
      returnHour: '0',
      hour: '0',
      price: {
        adult: undefined,
        children: undefined,
        infant: undefined,
      },
      servicesIncluded: {
        flights: [
          {
            flightNumber: 'dsfds',
            flightType: 'departure',
            segments: [
              {
                segmentNumber: 1,
                flightNumber: 'sdfd',
                airline: '',
                luggageKG: 0,
                from: {
                  city: '',
                  date: '',
                  hour: '',
                },
                to: {
                  city: '',
                  date: '',
                  hour: '',
                },
                durationMinutes: 120,
                class: '',
              },
            ],
            carryOnIncluded: true,
            baggageIncluded: false,
            nonExchangeable: true,
            nonRefundable: true,
            class: 'Business',
          },
          {
            flightNumber: 'sfdsf',
            flightType: 'inbound',
            segments: [
              {
                segmentNumber: 1,
                flightNumber: 'sdfsdf',
                airline: '',
                luggageKG: 0,
                from: {
                  city: '',
                  date: '',
                  hour: '',
                },
                to: {
                  city: '',
                  date: '',
                  hour: '',
                },
                durationMinutes: 120,
                class: '',
              },
            ],
            carryOnIncluded: true,
            baggageIncluded: false,
            nonExchangeable: true,
            nonRefundable: true,
            class: 'Business',
          },
        ],
        hotel: {
          data: '',
          roomType: '',
        },
      },
    },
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
    getAirports('departureFrom');
    getAirports('departureTo');
    getAirports('returnFrom');
    getAirports('returnTo');
    getAirlines('departure');
    getAirlines('return');
    getCities('from');
    getCities('to');
  }, []);

  useEffect(() => {
    // Fetch the role and agencies once on mount
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency'); // Fallback role if `role` is not set
    getAgencies({});
    getCategories();
  }, []);

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Check file size (1 MB = 1048576 bytes)
      if (file.size >= 1048576) {
        toast({
          description: a('file_size_exceeds'),
        });
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const uploadResp = await uploadSingle(formData);
      setImages(prev => [...prev, URL.createObjectURL(file)]);
      setAvatars(prev => [...prev, uploadResp!.id]);
    }
  };

  const handleContainerClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const onSubmit = async (data: any) => {
    delete data.fromCode;
    delete data.toCode;
    const { ...rest } = { ...data, images: avatars };
    // const [from, to] = data.destination.split('/');
    await createOffer({ ...rest });
    router.push(`/${locale}/panel/offers`);
  };

  const handleDelete = (image: any) => {
    setImages(prevImages => prevImages.filter(img => img !== image));
  };

  const handleFlightSelection = (selectedFlight: any, flightType: string) => {
    if (!selectedFlight) { return; }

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
    const from = form.getValues('fromCode');
    const to = form.getValues('toCode');
    const startDate = form.getValues('startDate');
    const airlineCode = form.getValues('airlineCode');
    const adults = 2;

    // Validate required fields
    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: v('please_fill_all_fields'),
      });
      return;
    }
    let params: any = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(startDate as unknown as Date),
      adults: adults.toString(),
    };
    if (airlineCode) {
      params.includedAirlineCodes = airlineCode;
    }

    // Construct API query params
    params = new URLSearchParams(params);

    try {
      // setLoading(true);
      await getFlights(params.toString());
    }

    catch (error) {
      console.error('Error fetching flights:', error);
      toast({
        variant: 'error',
        description: 'error fetching data',
      });
    }
    finally {
      // setLoading(false);
    }
  };

  const returnAmadeusSearch = async () => {
    const from = form.getValues('fromCode');
    const to = form.getValues('toCode');
    const startDate = form.getValues('endDate');
    const airlineCode = form.getValues('returnAirlineCode');
    const adults = 2;

    // Validate required fields
    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: v('please_fill_all_fields'),
      });
      return;
    }
    let params: any = {
      originLocationCode: to,
      destinationLocationCode: from,
      departureDate: dateFormatter(startDate as unknown as Date),
      adults: adults.toString(),
    };
    if (airlineCode) {
      params.includedAirlineCodes = airlineCode;
    }

    // Construct API query params
    params = new URLSearchParams(params);

    try {
      // setLoading(true);
      await getReturnFlights(params.toString());
    }

    catch (error) {
      console.error('Error fetching flights:', error);
      toast({
        variant: 'error',
        description: 'error fetching data',
      });
    }
    finally {
      // setLoading(false);
    }
  };

  const fetchHotelsByCity = async (cityCode: string) => {
    await getHotelsByCity(cityCode);
  };

  // const selectedReturnHour = useWatch({
  //   control: form.control,
  //   name: 'returnHour', // Name of the field
  // });
  const filteredReturnFlights = amadeusReturnFlights;

  const selectedHour = useWatch({
    control: form.control,
    name: 'hour', // Name of the field
  });
  const filteredFlights = selectedHour != '0'
    ? amadeusFlights.filter((flight: any) =>
      flight.segments.some((segment: any) => segment.from.hour === selectedHour),
    )
    : amadeusFlights;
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
              <div>{t('create_offer')}</div>
              <Button
                disabled={loading}
                type="submit"
                className=" w-[160px] rounded-xl bg-[#5E9EA6] px-4 text-base font-[600] text-white"
              >
                {t('create')}
              </Button>
            </div>

            <div className="px-6 pt-8">
              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('offer_name')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <FloatingInputField
                        label={t('offer_name')}
                        placeholder=" "
                        form={form}
                        name="name"
                        locale={locale}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('offer_price')}
                </div>

                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('adult_price')}
                        placeholder=" "
                        form={form}
                        name="price.adult"
                        locale={locale}
                      />
                    </div>
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('children_price')}
                        placeholder=" "
                        form={form}
                        name="price.children"
                        locale={locale}
                      />
                    </div>
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('infant_price')}
                        placeholder=" "
                        form={form}
                        name="price.infant"
                        locale={locale}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {role === 'admin' && (
                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('agency')}
                  </div>

                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/4">
                        <AgencySelect form={form} agencies={agencies} />

                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('category')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <CategorySelect form={form} categories={categories} locale={locale} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="">
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('travel_destination')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <DestinationSelect
                        form={form}
                        name="fromCode"
                        cities={cities.from || []}
                        locale={locale}
                        getCities={search => getCities('from', search)}
                        label={t('from_where')}
                      />
                    </div>
                    <div className="w-full lg:w-1/4">
                      <DestinationSelect
                        form={form}
                        name="toCode"
                        cities={cities.to || []}
                        locale={locale}
                        getCities={search => getCities('to', search)}
                        getHotelsByCity={fetchHotelsByCity}

                        label={t('to_where')}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('travel_date')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <DatePickerField label={t('start_date')} name="startDate" form={form} locale={locale} />
                    </div>
                    <div className="w-full lg:w-1/4">
                      <DatePickerField label={t('end_date')} name="endDate" form={form} locale={locale} />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('images')}
                </div>
                <ImageUploadSection
                  images={images}
                  loading={uploadLoading}
                  onUpload={uploadFile}
                  onContainerClick={handleContainerClick}
                  fileInputRef={fileInputRef}
                  onDelete={handleDelete}
                />
              </div>
              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('package_type')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <PackageSelect form={form} />
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div
                  className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('hotel')}
                </div>

                <div className="w-full lg:w-2/4 lg:min-w-[450px]">
                  <div
                    className="mb-5 flex items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal"
                  >
                    <Checkbox name="withoutHotel" />
                    <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                      {t('without_hotel')}
                    </Label>
                  </div>

                  <div className="mb-4 w-full">
                    <HotelSelect form={form} hotels={hotels} name="servicesIncluded.hotel.data" />
                  </div>
                  <div className="w-full">
                    <RoomTypeSelect form={form} name="servicesIncluded.hotel.roomType" />
                  </div>
                </div>
              </div>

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

                <div className="mb-3 flex  w-full rounded-md border border-[#DEEBED] bg-[#F9FAFB]  lg:w-1/2">
                  <div
                    className={`w-1/2 rounded-md p-3 text-center text-sm hover:cursor-pointer hover:bg-[#497D83] hover:text-white ${flightSearchType === 'Manual' ? 'bg-[#497D83] text-white' : ''}`}
                    onClick={() => setFlightSearchType('Manual')}
                  >
                    Manual
                  </div>
                  <div
                    className={`w-1/2 rounded-md p-3 text-center text-sm hover:cursor-pointer hover:bg-[#497D83] hover:text-white ${flightSearchType === 'Amadeus' ? 'bg-[#497D83] text-white' : ''}`}
                    onClick={() => setFlightSearchType('Amadeus')}
                  >
                    Amadeus
                  </div>
                </div>

                {flightSearchType === 'Amadeus' ? (
                  <div className="w-full lg:w-1/2">
                    {/* View for Amadeus flightSearchTypes */}
                    <div>
                      <div className="my-4 flex items-center gap-2">
                        <Departure />
                        <div className="text-2xl font-semibold text-[#497D83]  ">
                          {t('departure')}
                        </div>
                      </div>

                      <div className="flex w-full gap-3">
                        <div className="w-4/5">
                          <AirlineSelect
                            form={form}
                            locale={locale}
                            value="iataCode"
                            airlines={airlines.departure || []}
                            name="airlineCode"
                            getAirlines={search => getAirlines('departure', search)}
                          />
                        </div>
                        <div className="w-1/5">
                          <HoursSelectRange
                            form={form}
                            name="hour"
                            flights={amadeusFlights}
                          />
                        </div>
                      </div>

                      <div className="my-3 flex">
                        <Button
                          className=" h-14  w-full gap-2 rounded-xl bg-[#5E9EA6] py-4 text-base font-[600] text-white"
                          type="button"
                          onClick={() => departureAmadeusSearch()}
                        >
                          <Search />
                          {a('searchByAmadeus')}
                        </Button>
                      </div>

                      <div className="my-3 ">
                        {flightLoading
                          ? <Spinner />
                          : (
                              <div className={filteredFlights.length > 0 ? 'h-96 overflow-auto' : ''}>

                                {filteredFlights.map((flight: any) => (
                                  <AmadeusAirlineCard
                                    key={flight?.id}
                                    data={flight}
                                    locale={locale}
                                    isSelected={selectedDepartureFlight?.id === flight.id}
                                    onClick={() => handleFlightSelection(flight, 'departure')}
                                  />
                                ))}
                              </div>
                            )}
                      </div>
                    </div>

                    <div className="my-3 h-px w-full bg-gray-600"></div>

                    <div>
                      <div className="my-4 flex items-center gap-2">
                        <Return />
                        <div className="text-2xl font-semibold text-[#497D83]  ">
                          {t('return')}
                        </div>
                      </div>

                      <div className="flex w-full gap-3">
                        <div className="w-4/5">
                          <AirlineSelect
                            form={form}
                            locale={locale}
                            value="iataCode"
                            airlines={airlines.departure || []}
                            name="returnAirlineCode"
                            getAirlines={search => getAirlines('departure', search)}
                          />
                        </div>
                        <div className="w-1/5">
                          <HoursSelectRange
                            form={form}
                            name="returnHour"
                            flights={amadeusReturnFlights}
                          />
                        </div>
                      </div>

                      <div className="my-3 flex">
                        <Button
                          className=" h-14  w-full gap-2 rounded-xl bg-[#5E9EA6] py-4 text-base font-[600] text-white"
                          type="button"
                          onClick={() => returnAmadeusSearch()}
                        >
                          <Search />
                          {a('searchByAmadeus')}
                        </Button>
                      </div>

                      <div className="my-3">
                        {returnFlightLoading
                          ? <Spinner />
                          : (
                              <div className={filteredReturnFlights.length > 0 ? 'h-96 overflow-auto' : ''}>

                                {filteredReturnFlights.map((flight: any) => (
                                  <AmadeusAirlineCard
                                    key={flight?.id}
                                    data={flight}
                                    locale={locale}
                                    isSelected={selectedReturnFlight?.id === flight.id}
                                    onClick={() => handleFlightSelection(flight, 'inbound')}
                                  />
                                ))}
                              </div>
                            )}
                      </div>
                    </div>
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
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

const getNestedError = (errors: any, name: any) => name.split('.').reduce((acc: any, key: any) => acc?.[key], errors);

interface FloatingInputFieldProps {
  label: string;
  form: any;
  name: string;
  placeholder: string;
  locale: string;
}

function FloatingInputField({
  label,
  form,
  name,
  placeholder,
  locale,
}: FloatingInputFieldProps) {
  const error = name.split('.').reduce((acc, key) => acc?.[key], form.formState.errors);

  return (
    <div className="w-full">
      <FloatingInput
        type="text"
        label={label}
        placeholder={placeholder}
        error={error?.message}
        locale={locale}
        {...form.register(name)}
      />
    </div>
  );
}

interface AgencySelectProps {
  form: any;
  agencies: { id: string; username: string; avatar: string | null; email: string }[];
}

function AgencySelect({ form, agencies }: AgencySelectProps) {
  const t = useTranslations('Offer');
  const error = getNestedError(form.formState.errors, 'agency');

  return (
    <div>
      <FormField
        control={form.control}
        name="agency"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('agency')}</Label>

            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className={`h-14 ${
                  error ? 'border-red-500 focus:ring-red-500' : ''
                }`}
                >
                  <SelectValue placeholder={t('select_agency')} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {agencies.map(agency => (
                  <SelectItem key={agency.id} value={agency.id}>
                    <div className="flex items-center gap-2 rtl:flex-row-reverse">
                      <Avatar
                        className="size-8 items-center justify-center overflow-hidden rounded-full ring-1"
                      >
                        <AvatarImage className="rounded-full" src={agency.avatar ?? ''} />
                        <AvatarFallback>{agency.username[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-[16px] font-[600] text-[#344054] rtl:text-right">{agency.username}</p>
                        <p className="text-[14px] font-[400] text-[#475467] rtl:text-right">{agency.email}</p>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>}

          </FormItem>
        )}
      />
    </div>
  );
}

interface CategorySelectProps {
  form: any;
  categories: ICategory[];
  locale: string;
}

function CategorySelect({ form, categories, locale }: CategorySelectProps) {
  const t = useTranslations('Offer');
  const error = getNestedError(form.formState.errors, 'category');

  return (
    <div>
      <FormField
        control={form.control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('category')}</Label>

            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className={`h-14 ${
                  error ? 'border-red-500 focus:ring-red-500' : ''
                }`}
                >
                  <SelectValue placeholder={t('select_category')} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-[16px] font-[400] text-[#344054]">{locale === 'ar' ? category.nameAr : category.nameEn}</p>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>}

          </FormItem>
        )}
      />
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

interface PackageSelectProps {
  form: any;
}

function PackageSelect({ form }: PackageSelectProps) {
  const t = useTranslations('Offer');
  const error = getNestedError(form.formState.errors, 'offerType');

  return (
    <div>
      <FormField
        control={form.control}
        name="offerType"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {t('type_of_package')}
              {' '}
            </Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className={`h-14 ${
                  error ? 'border-red-500 focus:ring-red-500' : ''
                }`}
                >
                  <SelectValue placeholder=" " />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="fullPackage">{t('full_package')}</SelectItem>
                <SelectItem value="flightOnly">{t('only_flight')}</SelectItem>
                <SelectItem value="hotelOnly">{t('only_hotel')}</SelectItem>
              </SelectContent>
            </Select>
            {error && <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>}
          </FormItem>
        )}
      />
    </div>
  );
}

interface DestinationSelectProps {
  form: any;
  cities?: ICity[];
  name: string;
  locale?: string;
  getCities?: (search: string) => Promise<void>;
  getHotelsByCity?: (cityCode: string) => Promise<void>;
  label: string;
}

function DestinationSelect({
  form,
  cities = [],
  name,
  locale,
  getCities,
  getHotelsByCity,
  label,
}: DestinationSelectProps) {
  const a = useTranslations('Actions');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const lastSearchTerm = useRef<string>('');
  const error = getNestedError(form.formState.errors, name);

  useEffect(() => {
    if (getCities && debouncedSearchTerm !== lastSearchTerm.current) {
      getCities(debouncedSearchTerm); // Fetch cities dynamically based on search input
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getCities]);

  return (
    <div>
      <FormField
        name={name}
        control={form.control}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {label}
            </Label>
            <FormControl>
              <Select
                onValueChange={(value) => {
                  field.onChange(value); // Update form value
                  if (getHotelsByCity && name === 'toCode') {
                    getHotelsByCity(value); // Fetch hotels only for `from`
                  }
                  const selectedCity = cities.find(city => city.code === value);
                  if (selectedCity) {
                    form.setValue(name === 'toCode' ? 'to' : 'from', selectedCity.id); // Replace 'otherField' with the target field name
                  }
                }}
                defaultValue={field.value}
              >
                <SelectTrigger className={`h-14 ${
                  error ? 'border-red-500 focus:ring-red-500' : ''
                }`}
                >
                  <SelectValue placeholder={a('search')} />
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

                  {/* Filtered cities */}
                  {cities.map(city => (
                    <SelectItem key={city.id} value={city.code}>
                      {' '}
                      {locale === 'ar' ? city.labelAr : city.label}
                      <span> - </span>
                      {locale === 'ar' ? city.country.labelAr : city.country.label}
                      {' '}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            {error && <p className="mt-1 text-start text-xs text-red-500">{error.message}</p>}
          </FormItem>
        )}
      />
    </div>
  );
}

interface RoomTypeSelectProps {
  form: any;
  name: string;
}

function RoomTypeSelect({ form, name }: RoomTypeSelectProps) {
  const t = useTranslations('Offer');

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('type_of_room')}</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder=" " />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="single">Single</SelectItem>
                <SelectItem value="double">Double</SelectItem>
                <SelectItem value="suite">Suite</SelectItem>
                <SelectItem value="deluxe">Deluxe</SelectItem>
              </SelectContent>
            </Select>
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
                      <SelectItem value="no-results" disabled={true}>{a('no_results_found')}</SelectItem>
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

interface HoursSelectRangProps {
  form: any;
  name: string;
  flights: any[]; // List of flights passed as a prop
}

function HoursSelectRange({ form, name, flights }: HoursSelectRangProps) {
  const t = useTranslations('Offer');

  // Extract all unique hours from the flight segments
  const flightHours = Array.from(
    new Set(
      flights.flatMap((flight: any) =>
        flight.segments.map((segment: any) => segment.from.hour),
      ),
    ),
  ).sort(); // Sort hours alphabetically or chronologically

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
                <SelectItem key={`All${name}`} value="0">
                  ALL
                </SelectItem>
                {flightHours.map(hour => (
                  <SelectItem key={hour} value={hour}>
                    {hour}
                  </SelectItem>
                ))}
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

interface ImageUploadSectionProps {
  images: string[];
  loading: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onContainerClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onDelete: (image: string) => void;
}

function ImageUploadSection({
  images,
  onUpload,
  onContainerClick,
  fileInputRef,
  loading,
  onDelete,
}: ImageUploadSectionProps) {
  const [selectedImage, setSelectedImage] = useState(null);

  const handleCardClick = (image: any) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {images.map((image: any, i) => (
          <div
            key={i}
            className="text-dark relative flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
          >
            <Image
              src={image}
              alt="Image {i + 1}"
              width={100}
              height={100}
              unoptimized
              className="size-full rounded-[10px] object-cover"
              onClick={() => handleCardClick(image)}
            />
            <div className="absolute right-1 top-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(image);
                }}
                className=" flex size-6 items-center justify-center rounded-full bg-gray-300 p-1.5 	 text-white hover:cursor-pointer"
              >
                <TrashIcon borderColor="#000" />
              </button>
            </div>
          </div>
        ))}
        <div
          className="flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC]"
          onClick={onContainerClick}
        >
          <input ref={fileInputRef} onChange={onUpload} type="file" hidden accept="image/png, image/jpeg" />
          {!loading && (<PlusOutline />)}
          {loading && (<Spinner />)}
        </div>

        {/* Modal for Selected Image */}
        <Dialog open={!!selectedImage} onOpenChange={closeModal}>
          <DialogPortal>
            <DialogContent className="max-w-full bg-white">
              {selectedImage && (
                <div className="flex items-center justify-center">
                  <Image
                    src={selectedImage}
                    alt="Selected Image"
                    width={1500}
                    height={1500}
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
  );
}
