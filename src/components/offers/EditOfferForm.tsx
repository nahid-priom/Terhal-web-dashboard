'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { Check } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import type { IAirline } from '@/apis/airlines';
import type { IAirport } from '@/apis/airports';
import type { ICategory } from '@/apis/categories';
import type { ICity } from '@/apis/cities';
import type { IHotel } from '@/apis/hotel';
import type { IOfferDetail } from '@/apis/offers';
import { Button } from '@/components/common/button';
import { Checkbox } from '@/components/common/checkbox';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { FloatingInput } from '@/components/common/floatingInput';
import { Spinner } from '@/components/common/loading';
import { useAirlines } from '@/components/hooks/airlines/useAirlines';
import { useAirports } from '@/components/hooks/airports/useAirports';
import { useCities } from '@/components/hooks/cities/useCities';
import { useDebounce } from '@/components/hooks/common/use-debounce';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import { TrashIcon } from '@/components/icons/Icons';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Avatar, AvatarFallback, AvatarImage } from '../common/avatar';
import {
  Dialog,
  DialogContent,
  DialogPortal,
} from '../common/dialog';
import { Form, FormControl, FormField, FormItem } from '../common/form';
import { Label } from '../common/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../common/select';
import { useAgency } from '../hooks/agencies/useAgency';
import { useCategories } from '../hooks/categories/useCategories';
import { useFileUpload } from '../hooks/files/useUpload';
import { useOffers } from '../hooks/offers/useOffers';
import { Departure, Plus, PlusOutline, Return } from '../icons';

export default function EditOfferForm({ offer, locale }: { offer: IOfferDetail; locale: string }) {
  const { loading, updateOffer } = useOffers();
  const router = useRouter();
  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { getAgencies, agencies } = useAgency();
  const { getCategories, categories } = useCategories();
  const { airports, getAirports } = useAirports();
  const { airlines, getAirlines } = useAirlines();
  const { cities, getCities } = useCities();
  const { getHotelsByCity, hotels } = useHotels();
  const [images, setImages] = useState<string[]>(offer.images ?? []);
  const [imagesId, setImagesId] = useState<string[]>(offer.imagesId ?? []);
  const [role, setRole] = useState<string | null>(null);

  const a = useTranslations('Actions');
  const t = useTranslations('Offer');
  const v = useTranslations('ValidationMessages');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(v)),
    defaultValues: {
      endDate: offer?.endDate,
      name: offer?.name,
      price: {
        adult: offer?.price.adult,
        children: offer?.price.children,
        infant: offer?.price.infant,
      },
      status: offer?.status,
      startDate: offer?.startDate,
      destination: `${offer.from.id}/${offer.to.id}`,
      agency: offer.agency.id,
      category: offer.category.id,
      offerType: offer.offerType,

      servicesIncluded: {
        flights: offer?.servicesIncluded?.flights?.map(flight => ({
          class: flight?.class || undefined,
          carryOnIncluded: flight?.carryOnIncluded, // Default as there's no data mapping provided
          baggageIncluded: flight?.carryOnIncluded, // Default as there's no data mapping provided
          nonExchangeable: flight?.carryOnIncluded, // Default as there's no data mapping provided
          nonRefundable: flight?.carryOnIncluded, // Default as there's no data mapping provided
          fareDetails: flight?.fareDetails,
          flightType: flight.flightType || '',
          segments: flight.segments?.map(segment => ({
            segmentNumber: segment.segmentNumber || undefined,
            flightNumber: segment.flightNumber || undefined,
            airline: segment.airline?.id || '', // Assuming airline name is required
            luggageKG: segment.luggageKG, // Assuming luggageKG is required
            from: {
              airport: segment.from?.airport?.id || '', // Assuming airport name is required
              destination: segment.from?.destination || '', // Assuming destination is required
              date: segment.from?.date || '', // Assuming date is required
              hour: segment.from?.hour || '', // Assuming hour is required
            },
            to: {
              airport: segment.to?.airport?.id || '', // Assuming airport name is required
              destination: segment.to?.destination || '', // Assuming destination is required
              date: segment.to?.date || '', // Assuming date is required
              hour: segment.to?.hour || '', // Assuming hour is required
            },
            departureTime: undefined, // Default as there's no data mapping provided
            arrivalTime: undefined, // Default as there's no data mapping provided
            durationMinutes: segment.durationMinutes || undefined,
            class: segment.class || '', // Assuming class is required
          })),
        })),
        hotel: { data: offer?.servicesIncluded?.hotel?.data?.id, roomType: offer?.servicesIncluded?.hotel?.roomType,
        },
      },

    },
  });

  const { fields: departure, append: appendDeparture, remove: removeDeparture } = useFieldArray({
    control: form.control,
    name: `servicesIncluded.flights.${0}.segments`, // Access the first flight's segments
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
      from: { airport: '', destination: '', date: '', hour: '' },
      to: { airport: '', destination: '', date: '', hour: '' },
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
      from: { airport: '', destination: '', date: '', hour: '' },
      to: { airport: '', destination: '', date: '', hour: '' },
      departureTime: '',
      arrivalTime: '',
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
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getAgencies({});
    getCategories();
  }, []);

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);

      const uploadResp = await uploadSingle(formData);
      setImages(prev => [...prev, URL.createObjectURL(file)]);
      setImagesId(prev => [...prev, uploadResp!.id]);
    }
  };

  const handleContainerClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const onSubmit = async (data: any) => {
    const { destination, ...rest } = { ...data, images: imagesId };
    const [from, to] = data.destination.split('/');
    await updateOffer(offer.id, { from, to, ...rest });
    router.push(`/${locale}/panel/offers`);
  };

  const handleDelete = (image: any) => {
    const index = images.indexOf(image);
    setImages(prevImages => prevImages.filter(img => img !== image));
    setImagesId(prevImages => prevImages.filter((_, idx) => idx !== index));
  };

  const fetchHotelsByCity = async (cityCode: string) => {
    await getHotelsByCity(cityCode);
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('edit_offer')}</div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex items-center justify-between gap-2 rounded-[12px]"
                onClick={() => router.push(`/${locale}/panel/offers`)}
              >
                <p>{a('cancel')}</p>
              </Button>
              <Button
                disabled={loading}
                type="submit"
                className="  rounded-xl bg-[#5E9EA6] px-4 text-base font-[600] text-white"
              >
                <Check />
                <p>{a('save')}</p>
              </Button>
            </div>
          </div>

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
                    name="fromWhere"
                    cities={cities.from || []}
                    locale={locale}
                    getCities={search => getCities('from', search)}
                    getHotelsByCity={fetchHotelsByCity}
                    label={t('from_where')}
                  />
                </div>
                <div className="w-full lg:w-1/4">
                  <DestinationSelect
                    form={form}
                    name="toWhere"
                    cities={cities.to || []}
                    locale={locale}
                    getCities={search => getCities('to', search)}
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
                  <DatePickerField label={t('start_date')} name="startDate" form={form} />
                </div>
                <div className="w-full lg:w-1/4">
                  <DatePickerField label={t('end_date')} name="endDate" form={form} />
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
                          />
                        </div>
                        <div className="w-full lg:w-[14%]">
                          <HoursSelect form={form} name={`servicesIncluded.flights.0.segments.${index}.from.hour`} />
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
                          />
                        </div>
                        <div className="w-full lg:w-[14%]">
                          <HoursSelect form={form} name={`servicesIncluded.flights.0.segments.${index}.to.hour`} />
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

                  <div className="mb-3 flex w-1/2 items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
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
                          />
                        </div>
                        <div className="w-full lg:w-[14%]">
                          <HoursSelect form={form} name={`servicesIncluded.flights.1.segments.${index}.from.hour`} />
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
                          />
                        </div>
                        <div className="w-full lg:w-[14%]">
                          <HoursSelect form={form} name={`servicesIncluded.flights.1.segments.${index}.to.hour`} />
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

        </form>
      </Form>
    </div>
  );
}

const getNestedError = (errors: any, name: any) => name.split('.').reduce((acc: any, key: any) => acc?.[key], errors);

// Helper Components (Reused from CreateOfferForm)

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
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {agencies.map(agency => (
                  <SelectItem key={agency.id} value={agency.id}>
                    <div className="flex items-center gap-2">
                      <Avatar
                        className="size-8 items-center justify-center overflow-hidden rounded-full ring-1"
                      >
                        <AvatarImage className="rounded-full" src={agency.avatar ?? ''} />
                        <AvatarFallback>{agency.username[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-[16px] font-[600] text-[#344054]">{agency.username}</p>
                        <p className="text-[14px] font-[400] text-[#475467]">{agency.email}</p>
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
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-[16px] font-[600] text-[#344054]">{locale === 'ar' ? category.nameAr : category.nameEn}</p>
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
                  if (getHotelsByCity && name === 'fromWhere') {
                    getHotelsByCity(value); // Fetch hotels only for `fromWhere`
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

interface HotelSelectProps {
  form: any;
  hotels: IHotel[];
  name: string;
}

function HotelSelect({ form, hotels, name }: HotelSelectProps) {
  const t = useTranslations('Offer');
  const a = useTranslations('Actions');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter hotels based on search term
  const filteredHotels = hotels.filter(hotel =>
    hotel.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
                  {filteredHotels.length > 0
                    ? (
                        filteredHotels.map(hotel => (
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
}

function AirlineSelect({
  form,
  airlines = [],
  name = 'airline',
  getAirlines,
  locale,
}: AirlineSelectProps) {
  const t = useTranslations('Offer');
  const a = useTranslations('Actions');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const lastSearchTerm = useRef<string>('');

  useEffect(() => {
    if (getAirlines && debouncedSearchTerm !== lastSearchTerm.current) {
      getAirlines(debouncedSearchTerm);
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getAirlines]);

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('airline_company')}</Label>

            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="h-14">
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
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

                {/* Filtered airline items */}
                {airlines.length > 0
                  ? airlines.map(airline => (
                    <SelectItem key={airline.id} value={airline.id}>
                      <div className="flex items-center gap-2">
                        <p className="text-[16px] font-[400] text-[#344054]">{locale === 'ar' ? airline.nameAr : airline.name}</p>
                      </div>
                    </SelectItem>
                  ))
                  : (
                      <SelectItem value="no-results" disabled>
                        {a('no_results_found')}
                      </SelectItem>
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
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const lastSearchTerm = useRef<string>('');
  useEffect(() => {
    if (getAirports && debouncedSearchTerm !== lastSearchTerm.current) {
      getAirports(debouncedSearchTerm);
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, getAirports]);

  return (
    <div>
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">{t('airport')}</Label>

            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="h-14">
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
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

                {/* Filtered airport items */}
                {airports.length > 0
                  ? airports.map(airport => (
                    <SelectItem key={airport.id} value={airport.id}>
                      <div className="flex items-center gap-2">
                        <p className="text-[16px] font-[400] text-[#344054]">{locale === 'ar' ? airport.nameAr : airport.name}</p>
                      </div>
                    </SelectItem>
                  ))
                  : (
                      <SelectItem value="no-results" disabled>
                        {a('no_results_found')}
                      </SelectItem>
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
}

function DatePickerField({ label, name, form }: DatePickerFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label className="text-sm font-medium">{label}</label>
      <FloatingDatePicker
        date={form.getValues(name) as Date}
        name={name}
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
              alt={`Image ${i + 1}`}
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
                className=" flex size-6 items-center justify-center rounded-full bg-gray-300 p-1.5 	 text-white"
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
            <DialogContent className=" max-w-full bg-white">
              {selectedImage && (
                <div className="flex items-center  justify-center">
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
