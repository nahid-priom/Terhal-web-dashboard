'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { Check } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { ICategory } from '@/apis/categories';
import type { ICity } from '@/apis/cities';
import type { IHotel } from '@/apis/hotel';
import type { IOfferDetail } from '@/apis/offers';
import { Button } from '@/components/common/button';
import { Checkbox } from '@/components/common/checkbox';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { FloatingInput } from '@/components/common/floatingInput';
import { Spinner } from '@/components/common/loading';
import { useCities } from '@/components/hooks/cities/useCities';
import { useDebounce } from '@/components/hooks/common/use-debounce';
import { toast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import { TrashIcon } from '@/components/icons/Icons';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { dateFormatter } from '@/utils/date';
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
import { Departure, Edit, PlusOutline, Return } from '../icons';

export default function EditOfferForm({ offer, locale, getOfferById }: { offer: IOfferDetail; locale: string; getOfferById: (id: string) => void }) {
  const { loading, updateOffer } = useOffers();
  const router = useRouter();
  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { getAgencies, agencies } = useAgency();
  const { getCategories, categories } = useCategories();
  const { cities, getCities } = useCities();
  const { getHotelsByCity, hotels } = useHotels();
  const [images, setImages] = useState<string[]>(offer.images ?? []);
  const [imagesId, setImagesId] = useState<string[]>(offer.imagesId ?? []);
  const [role, setRole] = useState<string | null>(null);
  const [isFlightModalOpen, setIsFlightModalOpen] = useState(false);
  const [editingFlightIndex, setEditingFlightIndex] = useState<number | null>(null);
  const [lastAmadeusData, setLastAmadeusData] = useState<string>('');
  const { loading: flightLoading, flights: amadeusFlights, getFlights, updateFlight } = useFlights();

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
      from: offer?.from?.id,
      to: offer?.to?.id,
      fromCode: offer?.from?.code,
      toCode: offer?.to?.code,
      startDate: offer?.startDate,
      agency: offer.agency.id,
      category: offer.category.id,
      offerType: offer.offerType,
      servicesIncluded: {
        flights: offer?.servicesIncluded?.flights?.map(flight => ({
          id: flight?.id || undefined,
          flightId: flight?.id || undefined,
          class: flight?.class || undefined,
          carryOnIncluded: flight?.carryOnIncluded, // Default as there's no data mapping provided
          baggageIncluded: flight?.baggageIncluded, // Default as there's no data mapping provided
          nonExchangeable: flight?.nonExchangeable, // Default as there's no data mapping provided
          nonRefundable: flight?.nonRefundable, // Default as there's no data mapping provided
          flightType: flight.flightType || '',
          segments: flight.segments?.map(segment => ({
            segmentNumber: segment.segmentNumber || undefined,
            flightNumber: segment.flightNumber || undefined,
            airline: segment.airline?.id || '', // Assuming airline name is required
            luggageKG: segment.luggageKG, // Assuming luggageKG is required
            from: {
              date: segment.from?.date || '', // Assuming date is required
              hour: segment.from?.hour || '', // Assuming hour is required
              city: segment.from?.city?.id || '', // Assuming city is required
            },
            to: {
              date: segment.to?.date || '', // Assuming date is required
              hour: segment.to?.hour || '', // Assuming hour is required
              city: segment.to?.city?.id || '', // Assuming city is required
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

  // const { fields: flights } = useFieldArray({
  //   control: form.control,
  //   name: `servicesIncluded.flights`, // Access the  flight's segments
  // });
  const flights = offer?.servicesIncluded?.flights;

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getAgencies({});
    getCategories();
    getCities('from');
    getCities('to');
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
  const amadeusSearch = async (flightType: string = 'departure') => {
    if (lastAmadeusData === flightType) {
      return;
    }
    setLastAmadeusData(flightType);
    const from = form.getValues('fromCode');
    const to = form.getValues('toCode');
    const startDate = form.getValues('startDate');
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

    if (flightType === 'inbound') {
      params = {
        originLocationCode: to,
        destinationLocationCode: from,
        departureDate: dateFormatter(startDate as unknown as Date),
        adults: adults.toString(),
      };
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

  const onSubmit = async (data: any) => {
    delete data.servicesIncluded.flights;
    const { ...rest } = { ...data, images: imagesId, servicesIncluded: { ...data.servicesIncluded, flights: data.servicesIncluded.flights.map((f: any) => f.id) } };

    await updateOffer(offer.id, { ...rest });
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

  const handleEditFlight = async (index: number) => {
    setEditingFlightIndex(index);
    setIsFlightModalOpen(true);
    await amadeusSearch(flights[index]?.flightType);
  };

  const handleFlightSave = async (updatedFlight: any) => {
    try {
      // Call API to update the flight
      delete updatedFlight.id;
      if (editingFlightIndex !== null && flights.length > 0 && flights[editingFlightIndex] && flights[editingFlightIndex]?.flightId) {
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
        const flightData = {
          flightType: flights[editingFlightIndex]?.flightType,
          flightNumber: updatedFlight?.flightNumber || '',
          segments: mapSegments(updatedFlight?.segments || []),
          class: updatedFlight?.class || 'Economic',
        };
        await updateFlight(flights[editingFlightIndex]?.flightId, flightData);
        getOfferById(offer.id);
      }
    }
    catch (error) {
      console.error('Error saving flight:', error);
    }
    finally {
      setEditingFlightIndex(null);
      setIsFlightModalOpen(false);
    }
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
              {flights.map((field: any, index: number) => (
                <div className="mb-3 w-full lg:w-1/2" key={field.id}>
                  <div
                    className="mb-3 flex w-full items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3 "
                  >
                    {field.flightType === 'departure' && (
                      <div className="flex items-center gap-2">
                        <Departure />
                        <div className="text-2xl font-semibold text-[#497D83]  ">
                          {t('departure')}
                        </div>
                      </div>
                    )}

                    {field.flightType === 'inbound' && (
                      <div className="flex items-center gap-2">
                        <Return />
                        <div className="text-2xl font-semibold text-[#497D83]  ">
                          {t('return')}
                        </div>
                      </div>
                    )}

                    {flights.length > 1 && (
                      <div className="hover:cursor-pointer" onClick={() => handleEditFlight(index)}>
                        <Edit borderColor="#F04438" />
                      </div>
                    )}

                  </div>
                  <div>
                    <AmadeusAirlineCard
                      key={field?.id}
                      data={field}
                      locale={locale}
                    />
                  </div>

                </div>
              ))}
            </div>
            {isFlightModalOpen && editingFlightIndex !== null && (
              <AmadeusFlightDrawer
                isOpen={isFlightModalOpen}
                onClose={() => setIsFlightModalOpen(false)}
                title={t('flight')}
                locale={locale}
                position={locale === 'ar' ? 'left' : 'right'}
                flights={amadeusFlights}
                flightLoading={flightLoading}
                onFlightSelect={handleFlightSave}
              />
            )}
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
