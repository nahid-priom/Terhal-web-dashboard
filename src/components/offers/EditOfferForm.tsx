'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { IOfferDetail } from '@/apis/offers';
import { Button } from '@/components/common/button';
import { Checkbox } from '@/components/common/checkbox';
import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import ImageUploadSection from '@/components/common/imageUploadSection';
import SelectOption from '@/components/common/selectOption';
import { useAgencies } from '@/components/hooks/agencies';
import { useCities } from '@/components/hooks/cities/useCities';
import { toast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import DestinationSelect from '@/components/offers/DestinationSelect';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { dateFormatter } from '@/utils/date';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Form } from '../common/form';
import { Label } from '../common/label';
import { useCategories } from '../hooks/categories/useCategories';
import { useFileUpload } from '../hooks/files/useUpload';
import { useOffers } from '../hooks/offers/useOffers';
import { Departure, Edit, Return } from '../icons';

export default function EditOfferForm({ offer, locale, getOfferById }: { offer: IOfferDetail; locale: string; getOfferById: (id: string) => void }) {
  const { loading, updateOffer } = useOffers();
  const router = useRouter();
  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { data: agencies } = useAgencies();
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

  const t = useTranslations('translations');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(t)),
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
        description: t('validationMessages.please_fill_all_fields'),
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
    // delete data.servicesIncluded.flights;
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
      if (editingFlightIndex !== null && flights.length > 0 && flights[editingFlightIndex] && flights[editingFlightIndex]?.id) {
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
        await updateFlight(flights[editingFlightIndex]?.id, flightData);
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

  const packageOptions = [
    { value: 'fullPackage', label: t('components.table.fields.full_package') },
    { value: 'flightOnly', label: t('components.table.fields.only_flight') },
    { value: 'hotelOnly', label: t('components.table.fields.only_hotel') },
  ];

  const roomTypes = [
    { value: 'single', label: 'Single' },
    { value: 'double', label: 'Double' },
    { value: 'suite', label: 'Suite' },
    { value: 'deluxe', label: 'Deluxe' },
  ];
  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('pages.offer.edit_offer')}</div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => router.push(`/${locale}/panel/offers`)}
              >
                {t('common.buttons.cancel')}
              </Button>
              <Button
                disabled={loading}
                type="submit"
              >
                <Check />
                {t('common.buttons.save')}
              </Button>
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.offer_name')}
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <FloatingInputField
                    label={t('components.table.fields.offer_name')}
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
              {t('components.table.fields.offer_price')}
            </div>

            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full md:w-1/4">
                  <FloatingInputField
                    label={t('components.table.fields.adult_price')}
                    placeholder=" "
                    form={form}
                    name="price.adult"
                    locale={locale}
                  />
                </div>
                <div className="w-full md:w-1/4">
                  <FloatingInputField
                    label={t('components.table.fields.children_price')}
                    placeholder=" "
                    form={form}
                    name="price.children"
                    locale={locale}
                  />
                </div>
                <div className="w-full md:w-1/4">
                  <FloatingInputField
                    label={t('components.table.fields.infant_price')}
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
                {t('components.table.fields.agency')}
              </div>

              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/4">
                    <SelectOption
                      form={form}
                      name="agency"
                      label={t('components.table.fields.agency')}
                      options={agencies?.data || []}
                      displayValue={(agency) => {
                        if (!agency) { return null; }
                        return (
                          <div className="flex items-center gap-2">
                            <img
                              src={agency.avatar || '/images/no-image-placeholder.jpg'} // Fallback to default avatar
                              alt={agency.username || 'Agency'}
                              className="size-8 rounded-full border"
                            />
                            <div>
                              <p className="font-medium">{agency.username || 'Unknown'}</p>
                              <p className="text-sm text-gray-500">{agency.email || 'No email'}</p>
                            </div>
                          </div>
                        );
                      }}
                      valueKey="id"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.category')}
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <SelectOption
                    form={form}
                    name="category"
                    label="Category"
                    options={categories}
                    displayValue={category => locale === 'ar' ? category.nameAr : category.nameEn}
                    valueKey="id"
                    placeholder="Select a category"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="">
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.travel_destination')}
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <DestinationSelect
                    form={form}
                    name="fromCode"
                    cities={cities.from || []}
                    locale={locale}
                    getCities={(search: any) => getCities('from', search)}
                    label={t('components.table.fields.from_where')}
                  />
                </div>
                <div className="w-full lg:w-1/4">
                  <DestinationSelect
                    form={form}
                    name="toCode"
                    cities={cities.to || []}
                    locale={locale}
                    getCities={(search: any) => getCities('to', search)}
                    getHotelsByCity={fetchHotelsByCity}
                    label={t('components.table.fields.to_where')}
                  />
                </div>
              </div>
            </div>
          </div>
          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.travel_date')}
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <DatePickerField label={t('components.table.fields.start_date')} name="startDate" form={form} />
                </div>
                <div className="w-full lg:w-1/4">
                  <DatePickerField label={t('components.table.fields.end_date')} name="endDate" form={form} />
                </div>
              </div>
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.images')}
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
              {t('components.table.fields.package_type')}
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <SelectOption
                    form={form}
                    name="offerType"
                    label={t('components.table.fields.type_of_package')}
                    options={packageOptions}
                    displayValue={option => option.label}
                    valueKey="value"
                    placeholder=" "
                  />
                </div>
              </div>
            </div>
          </div>
          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.hotel')}
            </div>

            <div className="w-full lg:w-2/4 lg:min-w-[450px]">
              <div
                className="mb-5 flex items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal"
              >
                <Checkbox name="withoutHotel" />
                <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                  {t('components.table.fields.without_hotel')}
                </Label>
              </div>

              <div className="mb-4 w-full">
                <SelectOption
                  form={form}
                  name="servicesIncluded.hotel.data"
                  label={t('components.table.fields.hotel_name')}
                  options={hotels}
                  displayValue={hotel => hotel.name}
                  valueKey="id"
                  placeholder="Search for a hotel"
                  searchable
                  searchKey="name"
                />
              </div>
              <div className="w-full">
                <SelectOption
                  form={form}
                  name="servicesIncluded.hotel.roomType"
                  label={t('components.table.fields.type_of_room')}
                  options={roomTypes}
                  displayValue={room => room.label}
                  valueKey="value"
                  placeholder=" "
                />
              </div>
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.flight')}
            </div>

            <div
              className="mb-5 flex  w-full items-center  rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2"
            >
              <Checkbox name="withoutHotel" />
              <Label className="text-sm font-normal text-[#344054] ltr:ml-2 rtl:mr-2">
                {t('components.table.fields.without_flight')}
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
                          {t('components.table.fields.departure')}
                        </div>
                      </div>
                    )}

                    {field.flightType === 'inbound' && (
                      <div className="flex items-center gap-2">
                        <Return />
                        <div className="text-2xl font-semibold text-[#497D83]  ">
                          {t('components.table.fields.return')}
                        </div>
                      </div>
                    )}

                    {flights.length > 0 && (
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
                title={t('components.table.fields.flight')}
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
