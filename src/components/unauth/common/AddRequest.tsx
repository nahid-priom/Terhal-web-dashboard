'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { ICity } from '@/apis/cities';
import { Button } from '@/components/common/button';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { Form, FormControl, FormField, FormItem } from '@/components/common/form';
import { Label } from '@/components/common/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/common/select';
import { Switch } from '@/components/common/switch';
import { useCities } from '@/components/hooks/cities/useCities';
import { useDebounce } from '@/components/hooks/common/use-debounce';
import { AddRequest, Buliding, Edit2, FromTo, Star, Ticket, TicketHotel } from '@/components/icons';
import CreateRequestSchema from '@/validations/CreateRequestSchema';

type TravelerType = 'adults' | 'children' | 'infants';

export default function AddRequests({ locale }: { locale: string }) {
  // const t = useTranslations('About');
  const { cities, getCities } = useCities();
  const [travelers, setTravelers] = useState({
    adults: 0,
    children: 0,
    infants: 0,
  });
  const [dateActiveTab, setDateActiveTab] = useState('notYet'); // State for active tab
  const [selectedBookingType, setSelectedBookingType] = useState('');
  const [roundTrip, setRoundTrip] = useState(false);
  const [preferences, setPreferences] = useState('');
  const [selectedFromCity, setSelectedFromCity] = useState('');
  const [selectedToCity, setSelectedToCity] = useState('');

  const handleInputChange = (e: any) => {
    setPreferences(e.target.value);
  };

  const updateTravelerCount = (type: TravelerType, action: any) => {
    setTravelers((prev: any) => {
      const newCount = action === 'add' ? prev[type] + 1 : Math.max(0, prev[type] - 1);
      return { ...prev, [type]: newCount };
    });
  };

  const handleDateTabChange = (tab: any) => {
    setDateActiveTab(tab);
  };

  const handleBookingTypeSelect = (type: any) => {
    setSelectedBookingType(type);
  };
  const [stepper, setStepper] = useState<boolean>(true);
  const [mode, setMode] = useState({
    level: 1,
    title: 'destination',
    progress: 'w-1/5',
  });
  const handleChangeMode = (newLevel: number, newTitle: string, newProgress: string) => {
    setMode({
      level: newLevel,
      title: newTitle,
      progress: newProgress,
    });
  };
  const form = useForm({
    resolver: yupResolver(CreateRequestSchema()),
  });
  useEffect(() => {
    getCities('from');
    getCities('to');
  }, []);
  const ModePreview: React.FC<{ mode: number; form: any }> = ({ mode, form }) => {
    if (mode === 1) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Where do you want to travel?
            </div>

            <div className="w-full">
              <DestinationSelect
                form={form}
                name="from"
                cities={cities.from || []}
                locale={locale}
                getCities={search => getCities('from', search)}
                label="From"
                onCitySelect={setSelectedFromCity}
              />
            </div>
            <div className="w-full">
              <DestinationSelect
                form={form}
                name="to"
                cities={cities.to || []}
                locale={locale}
                getCities={search => getCities('to', search)}
                label="To"
                onCitySelect={setSelectedToCity}
              />
            </div>

            <div className="my-8 h-px w-full bg-[#F6F6F6]"></div>

            <div className="flex items-center justify-between rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
              <div className="text-base font-normal text-[#353535]">
                Book a round-trip?
              </div>

              <Switch
                checked={roundTrip}
                onCheckedChange={value => setRoundTrip(value)}
              />
            </div>
          </div>

          <div>
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(2, 'book', 'w-2/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 2) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              What do you want to book?
            </div>

            <div className="flex flex-wrap gap-3">
              {[
                { type: 'ticket', label: 'Ticket only', Icon: Ticket },
                { type: 'hotel', label: 'Hotel only', Icon: Buliding },
                { type: 'ticketHotel', label: 'Ticket & Hotel', Icon: TicketHotel },
                { type: 'fullPackage', label: 'Full package', Icon: Star },
              ].map(({ type, label, Icon }) => (
                <div
                  key={type}
                  className={`flex cursor-pointer items-center gap-2 rounded-full p-2 ${
                    selectedBookingType === type ? 'bg-[#5F9AA5] text-white' : 'bg-[#F6F6F6] text-[#5D5D5D]'
                  }`}
                  onClick={() => handleBookingTypeSelect(type)}
                >
                  <div
                    className="flex size-[34px] items-center justify-center rounded-full border border-white bg-[#F2F9F9] p-1"
                  >
                    <Icon />
                  </div>
                  <div className="text-base font-normal">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(1, 'destination', 'w-1/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(3, 'When', 'w-3/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 3) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Do you have a specific date?
            </div>

            <div className="flex gap-3">
              <div
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 ${
                  dateActiveTab === 'not-yet' ? 'bg-[#5F9AA5] text-white' : 'bg-[#F6F6F6] text-[#5D5D5D]'
                }`}
                onClick={() => handleDateTabChange('not-yet')}
              >
                <div className="text-base font-normal">
                  Not yet
                </div>
              </div>

              <div
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 ${
                  dateActiveTab === 'selectDate' ? 'bg-[#5F9AA5] text-white' : 'bg-[#F6F6F6] text-[#5D5D5D]'
                }`}
                onClick={() => handleDateTabChange('selectDate')}
              >
                <div className="text-base font-normal">
                  Select date
                </div>
              </div>
            </div>

            {dateActiveTab === 'selectDate' && (
              <div className="mt-4">
                <DatePickerField label="Date" name="date" form={form} locale={locale} />
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(2, 'book', 'w-2/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(4, 'Travelers', 'w-4/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 4) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Number of travelers
            </div>

            <div
              className="rounded-2xl border border-[#F6F6F6] bg-white px-4 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]"
            >
              {(['adults', 'children', 'infants'] as TravelerType[]).map((type, index) => (
                <div
                  key={type}
                  className={`flex items-center justify-between ${
                    index < 2 ? 'border-b border-[#F6F6F6]' : ''
                  } py-4`}
                >
                  <div>
                    <div className="text-lg font-medium text-[#3D3D3D]">
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </div>
                    <div className="text-sm font-light text-[#5D5D5D]">
                      {type === 'adults'
                        ? 'Over 12 years'
                        : type === 'children'
                          ? 'Up to 12 years'
                          : 'Up to 2 years'}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <button
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                      onClick={() => updateTravelerCount(type, 'add')}
                    >
                      +
                    </button>
                    <div className="w-6 text-center text-sm font-medium text-[#5D5D5D]">
                      {travelers[type]}
                    </div>
                    <button
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6] text-[#5D5D5D]"
                      onClick={() => updateTravelerCount(type, 'remove')}
                    >
                      -
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(3, 'when', 'w-3/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(5, 'Preferences', 'w-4/5')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 5) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Do you have any special requests or preferences?
            </div>

            <textarea
              className="w-full rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] p-4 text-base font-normal text-[#5D5D5D]"
              rows={6}
              placeholder={'e.g., dietary restrictions, accessibility needs, preferred activities, or specific destinations you\'d like to visit'}
              value={preferences}
              onChange={handleInputChange}
            >
            </textarea>

            <div className=" text-sm font-normal text-[#888888]">
              If you have personal notes, make a note so that the agencies can see
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(4, 'Travelers', 'w-4/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => handleChangeMode(6, '', '')}
            >
              Next
            </Button>
          </div>
        </div>
      );
    }
    else if (mode === 6) {
      return (
        <div className="flex h-[calc(100vh-250px)] flex-col justify-between">
          <div>
            <div className="mb-8 mt-6 text-2xl font-normal text-[#353535]">
              Review Your Details
            </div>

            <div className="rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] px-4">
              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div className="flex items-start">
                  <div className="">
                    <div className="text-sm font-normal text-[#888888]">From</div>
                    <div className="text-base font-normal  text-[#353535]">{selectedFromCity}</div>
                  </div>
                  <div className="px-3 lg:px-6">
                    <FromTo />
                  </div>
                  <div>
                    <div className="text-sm font-normal text-[#888888]">To</div>
                    <div className="text-base font-normal  text-[#353535]">{selectedToCity}</div>
                  </div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Trip Type</div>
                  <div className="text-base font-normal  text-[#353535]">
                    {roundTrip ? ' Round-trip' : 'Not  Round-trip'}
                  </div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Booking type</div>
                  <div className="text-base font-normal  text-[#353535]">{selectedBookingType}</div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Number of travelers</div>
                  <div className="flex gap-1  text-base font-normal text-[#353535]">
                    {travelers.adults && (
                      <div>
                        {travelers.adults}
                        {' '}
                        adult
                      </div>
                    )}
                    {' '}
                    ,
                    {travelers.children && (
                      <div>
                        {travelers.children}
                        {' '}
                        children
                      </div>
                    )}
                    {' '}
                    ,
                    {travelers.infants && (
                      <div>
                        {travelers.infants}
                        {' '}
                        infants
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-[#E7E7E7] py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Travel date</div>
                  <div className="text-base font-normal  text-[#353535]">1 aug, 2024 | 30 aug, 2024</div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>

              <div className="flex items-start justify-between  py-4">
                <div>
                  <div className="text-sm font-normal text-[#888888]">Note from you</div>
                  <div className="text-base font-normal  text-[#353535]">
                    {preferences}
                  </div>
                </div>
                <div>
                  <Edit2 />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
              onClick={() => handleChangeMode(5, 'Preferences', 'w-4/5')}
            >
              Previous
            </Button>

            <Button

              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
              onClick={() => setStepper(false)}
            >
              Send
            </Button>
          </div>
        </div>
      );
    }
    else {
      return <div></div>;
    }
  };

  return (
    <>
      {stepper === true
        ? (
            <div>
              <div className="bg-[#F6F6F6]">
                <div className="flex justify-end p-4">
                  <div
                    className="flex w-fit items-center justify-between gap-2 rounded-full border border-[#5F9AA5] bg-[#F2F9F9] py-1 pl-4 pr-1 drop-shadow-[0px_0px_0px_4px_rgba(95,154,165,0.2)]"
                  >
                    <div className="text-sm font-medium text-[#353535]">
                      Online Agencies
                    </div>

                    <div className="flex size-8 items-center justify-center rounded-full border border-[#F2F9F9] bg-[#DDEDF0] text-xxs font-medium text-[#5F9AA5]">
                      20 +
                    </div>
                  </div>
                </div>

                <div className="rounded-t-xl bg-white px-4 pb-4 pt-6">
                  <div>
                    {mode?.title && (
                      <div className="mb-2 text-sm font-normal uppercase text-[#5F9AA5]">
                        {mode.title}
                      </div>
                    )}
                    {mode?.progress && (
                      <div className="h-1.5 w-[160px] rounded-full bg-[#E7E7E7]">
                        <div
                          className={`h-full rounded-full bg-[#5F9AA5] ${mode.progress}`}
                        >
                        </div>
                      </div>
                    )}
                  </div>

                  <Form {...form}>
                    <form
                      className="w-full space-y-8"
                      // onSubmit={form.handleSubmit(
                      //     onSubmit,
                      // )}
                    >
                      <ModePreview mode={mode?.level} form={form} />
                    </form>
                  </Form>
                </div>
              </div>
            </div>
          )
        : (
            <div className="flex h-[calc(100vh-100px)] flex-col justify-between bg-white p-4">
              <div>
                <div className="mx-auto my-8 w-fit">
                  <AddRequest />
                </div>
                <div className="text-center text-4xl font-normal text-[#353535]">
                  Your request has been successfully submitted!
                </div>
                <div className="text-center text-sm text-[#888888]">
                  Thank you for submitting your request. The available travel agencies will review your requirements
                  and send suitable offers soon.
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  type="submit"
                  className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
                >
                  View Request
                </Button>

                <Link
                  href="/"
                >
                  <div
                    className=" flex h-14 w-full items-center justify-center rounded-[12px] border-[#E7E7E7] bg-[#F6F6F6] text-[16px] font-[600] text-[#5D5D5D]"
                  >
                    Go Home
                  </div>
                </Link>
              </div>
            </div>
          )}
    </>
  );
};

const getNestedError = (errors: any, name: any) => name.split('.').reduce((acc: any, key: any) => acc?.[key], errors);

interface DestinationSelectProps {
  form: any;
  cities?: ICity[];
  name: string;
  locale?: string;
  getCities?: (search: string) => Promise<void>;
  getHotelsByCity?: (cityCode: string) => Promise<void>;
  label: string;
  onCitySelect?: (cityName: string) => void;
}

function DestinationSelect({
  form,
  cities = [],
  name,
  locale,
  getCities,
  label,
  onCitySelect,
}: DestinationSelectProps) {
  const t = useTranslations('translations');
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
                  field.onChange(value);
                  const selectedCity = cities.find(city => city.code === value);
                  if (selectedCity) {
                    form.setValue(name, selectedCity.id);
                    onCitySelect?.(locale === 'ar' ? selectedCity.labelAr : selectedCity.label); // Update state
                  }
                }}
                defaultValue={field.value || ''}
              >
                <SelectTrigger className={`h-14 ${
                  error ? 'border-red-500 focus:ring-red-500' : ''
                }`}
                >
                  <SelectValue placeholder={t('common.buttons.search')} />
                </SelectTrigger>
                <SelectContent>
                  {/* Search input */}
                  <div className="p-2">
                    <input
                      type="text"
                      placeholder={t('common.buttons.search')}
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
        setValue={(name: string, date?: Date) => {
          if (date) {
            form.setValue(name, date);
          }
        }}
      />
    </div>
  );
}
