'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { IAirline } from '@/apis/airlines';
import type { IAirport } from '@/apis/airports';
import type { ICity } from '@/apis/cities';
import type { IHotel } from '@/apis/hotel';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { Form, FormControl, FormField, FormItem } from '@/components/common/form';
import { Input } from '@/components/common/input';
import { Label } from '@/components/common/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/common/select';
import Stepper from '@/components/common/stepper';
import { useAirlines } from '@/components/hooks/airlines/useAirlines';
import { useAirports } from '@/components/hooks/airports/useAirports';
import { useCities } from '@/components/hooks/cities/useCities';
import { useDebounce } from '@/components/hooks/common/use-debounce';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import { Departure, Return } from '@/components/icons';
import RequestCard from '@/components/requests/RequestCard';
import CreateResponseSchema from '@/validations/CreateResponseSchema';

export default function CreateResponse({ requestId, locale }: { requestId: string;locale: string }) {
  const t = useTranslations('Request');
  const a = useTranslations('Actions');

  const steps = [t('hotel'), t('airplane'), t('note'), t('price')];
  const [currentStep, setCurrentStep] = useState(0);

  console.log(locale);
  console.log(requestId);
  const form = useForm({
    resolver: yupResolver(CreateResponseSchema()),
  });

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: any) => {
    console.log('Form Submitted:', data);
  };

  // Step Components
  const StepHotel = ({ form, locale }: { form: any; locale: string }) => {
    console.log(form);
    const t = useTranslations('Request');

    const { cities, getCities } = useCities();
    const { getHotelsByCity, hotels } = useHotels();

    useEffect(() => {
      getCities('from');
      getCities('to');
    }, []);

    const fetchHotelsByCity = async (cityCode: string) => {
      console.log('Fetching hotels for cityCode:', cityCode);
      await getHotelsByCity(cityCode);
      console.log('Hotels fetched:', hotels);
    };
    return (
      <div>
        <div className="mb-4 w-full">
          <DestinationSelect
            form={form}
            name="fromWhere"
            cities={cities.from || []}
            locale={locale}
            getCities={search => getCities('from', search)}
            getHotelsByCity={fetchHotelsByCity}
            label={t('city')}
          />
        </div>
        <div className="mb-4 w-full">
          <HotelSelect form={form} hotels={hotels} name="servicesIncluded.hotel.data" />
        </div>
      </div>
    );
  };

  const StepAirplane = ({ form, locale }: { form: any; locale: any }) => {
    console.log(form);
    const t = useTranslations('Offer');
    const { airports, getAirports } = useAirports();
    const { airlines, getAirlines } = useAirlines();

    useEffect(() => {
      getAirports('departureFrom');
      getAirports('departureTo');
      getAirports('returnFrom');
      getAirports('returnTo');
      getAirlines('departure');
      getAirlines('return');
    }, []);

    return (
      <div>
        <div className="mb-3">
          <div
            className="mb-3 flex w-full items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3 "
          >
            <div className="flex items-center gap-2">
              <Departure />
              <div className="text-2xl font-semibold text-[#497D83]  ">
                {t('departure')}
              </div>
            </div>
          </div>

          <div className="my-3 text-lg font-medium leading-6 text-black">
            {t('from_where')}
          </div>

          <div className="w-full">
            <div className="mb-4 flex flex-wrap gap-4 ">
              <div className="w-full lg:w-2/5">
                <AirportSelect
                  form={form}
                  locale={locale}
                  airports={airports.departureFrom || []}
                  name="servicesIncluded.flights.0.segments.0.from.airport"
                  getAirports={search => getAirports('departureFrom', search)}
                />
              </div>

              <div className="w-full lg:w-[27%]">
                <FlightTypeSelect
                  form={form}
                  name="servicesIncluded.flights.0.segments.0.class"
                />
              </div>
              <div className="w-full lg:w-[27%]">
                <AirlineSelect
                  form={form}
                  locale={locale}
                  airlines={airlines.departure || []}
                  name="servicesIncluded.flights.0.segments.0.airline"
                  getAirlines={search => getAirlines('departure', search)}
                />
              </div>
            </div>
            <div className="mb-4 flex w-full gap-3">
              <div className="w-full">
                <DatePickerField
                  label={t('date')}
                  name="servicesIncluded.flights.0.segments.0.from.date"
                  form={form}
                  locale={locale}
                />
              </div>
              <div className="w-full">
                <HoursSelect form={form} name="servicesIncluded.flights.0.segments.0.from.hour" />
              </div>
            </div>
          </div>

          <div className="mb-3  mt-5 text-lg font-medium leading-6 text-black">
            {t('to_where')}
          </div>

          <div className="w-full">
            <div className="mb-4 flex flex-wrap gap-4">
              <div className="w-full lg:w-2/5">
                <AirportSelect
                  form={form}
                  locale={locale}
                  airports={airports.departureTo || []}
                  name="servicesIncluded.flights.0.segments.0.to.airport"
                  getAirports={search => getAirports('departureTo', search)}
                />
              </div>

              <div className="w-full lg:w-[37%]">
                <DatePickerField
                  label={t('date')}
                  name="servicesIncluded.flights.0.segments.0.to.date"
                  form={form}
                  locale={locale}
                />
              </div>
              <div className="w-full lg:w-[17%]">
                <HoursSelect form={form} name="servicesIncluded.flights.0.segments.0.to.hour" />
              </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-4">
              <div className="w-full lg:w-[27%]">
                <KQTypeSelect
                  form={form}
                  name="servicesIncluded.flights.0.segments.0.luggageKG"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-3">
          <div
            className="mb-3 flex w-full items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3 "
          >
            <div className="flex items-center gap-2">
              <Return />
              <div className="text-2xl font-semibold text-[#497D83]  ">
                {t('return')}
              </div>
            </div>
          </div>

          <div className="my-3 text-lg font-medium leading-6 text-black">
            {t('from_where')}
          </div>

          <div className="w-full">
            <div className="mb-4 flex flex-wrap gap-4 ">
              <div className="w-full lg:w-2/5">
                <AirportSelect
                  form={form}
                  locale={locale}
                  airports={airports.departureFrom || []}
                  name="servicesIncluded.flights.0.segments.0.from.airport"
                  getAirports={search => getAirports('departureFrom', search)}
                />
              </div>

              <div className="w-full lg:w-[27%]">
                <FlightTypeSelect
                  form={form}
                  name="servicesIncluded.flights.0.segments.0.class"
                />
              </div>
              <div className="w-full lg:w-[27%]">
                <AirlineSelect
                  form={form}
                  locale={locale}
                  airlines={airlines.departure || []}
                  name="servicesIncluded.flights.0.segments.0.airline"
                  getAirlines={search => getAirlines('departure', search)}
                />
              </div>
            </div>
            <div className="mb-4 flex w-full gap-3">
              <div className="w-full">
                <DatePickerField
                  label={t('date')}
                  name="servicesIncluded.flights.0.segments.0.from.date"
                  form={form}
                  locale={locale}
                />
              </div>
              <div className="w-full">
                <HoursSelect form={form} name="servicesIncluded.flights.0.segments.0.from.hour" />
              </div>
            </div>
          </div>

          <div className="mb-3  mt-5 text-lg font-medium leading-6 text-black">
            {t('to_where')}
          </div>

          <div className="w-full">
            <div className="mb-4  flex flex-wrap gap-4">
              <div className="w-full lg:w-2/5">
                <AirportSelect
                  form={form}
                  locale={locale}
                  airports={airports.departureTo || []}
                  name="servicesIncluded.flights.0.segments.0.to.airport"
                  getAirports={search => getAirports('departureTo', search)}
                />
              </div>

              <div className="w-full lg:w-[37%]">
                <DatePickerField
                  label={t('date')}
                  name="servicesIncluded.flights.0.segments.0.to.date"
                  form={form}
                  locale={locale}
                />
              </div>
              <div className="w-full lg:w-[17%]">
                <HoursSelect form={form} name="servicesIncluded.flights.0.segments.0.to.hour" />
              </div>
            </div>

            <div className="mb-4  flex flex-wrap gap-4">
              <div className="w-full lg:w-[27%]">
                <KQTypeSelect
                  form={form}
                  name="servicesIncluded.flights.0.segments.0.luggageKG"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const StepNote = ({ form }: { form: any }) => {
    console.log(form);
    const t = useTranslations('Request');

    return (
      <div>
        <div className="mb-4">
          <Label>
            {t('specialNote')}
          </Label>
          <textarea
            placeholder={t('enterDescription')}
            rows={5}
            className="mt-3 w-full rounded-lg border border-gray-300 p-3 text-sm"
          >
          </textarea>
        </div>
      </div>
    );
  };

  const StepPrice = ({ form }: { form: any }) => {
    console.log(form);
    const t = useTranslations('Request');

    return (
      <div>
        <div className="flex w-full flex-col gap-3 lg:flex-row">
          <div className="w-full lg:w-2/3">
            <div className="w-full">
              <Label>{t('totalPrice')}</Label>
              <Input placeholder={t('enterPrice')} />
            </div>
          </div>
          <div className="w-full lg:w-1/3">
            <div className="w-full">
              <Label>{t('discount')}</Label>
              <Input placeholder={t('discountPercentage')} />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <StepHotel form={form} locale={locale} />;
      case 1:
        return <StepAirplane form={form} locale={locale} />;
      case 2:
        return <StepNote form={form} />;
      case 3:
        return <StepPrice form={form} />;
      default:
        return null;
    }
  };

  return (
    <Form {...form}>
      <form
        className="w-full space-y-8"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className="w-full lg:w-2/4">
          <div className="mb-4 rounded-xl bg-[#F9FAFB] px-2.5 pb-2 pt-4">
            <Stepper steps={steps} currentStep={currentStep} />
          </div>

          <RequestCard />

          <div className="mt-6">{renderStepContent()}</div>

          <div className="my-9 flex justify-end gap-4">
            <button
              disabled={currentStep === 0}
              className={`min-w-[111px] rounded-xl border border-[#D0D5DD] px-4 py-2.5 text-base font-medium text-[#344054] ${
                currentStep === 0 ? 'text-gray-500' : ''
              }`}
              onClick={handleBack}
              type="button"
            >
              {a('back')}
            </button>
            {currentStep < steps.length - 1
              ? (
                  <button
                    className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
                    onClick={handleNext}
                    type="button"
                  >
                    {a('nextStep')}
                  </button>
                )
              : (
                  <button
                    className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
                    type="submit"
                  >
                    {a('create')}
                  </button>
                )}
          </div>
        </div>
      </form>
    </Form>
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

interface DatePickerFieldProps {
  label: string;
  name: string;
  form: any;
  locale?: any;
}

function DatePickerField({ label, name, form, locale }: DatePickerFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label className="text-sm font-medium">{label}</label>
      <FloatingDatePicker
        locale={locale}
        date={form.getValues(name) as Date}
        name={name}
        setValue={(name: string, date: Date) => form.setValue(name, date)}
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
                        <SelectItem key={airline.id} value={airline.id}>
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

const getNestedError = (errors: any, name: any) => name.split('.').reduce((acc: any, key: any) => acc?.[key], errors);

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
                    form.setValue(name === 'toCode' ? 'to' : 'from', selectedCity.id);
                  }
                }}
                defaultValue={field.value || ''}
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
