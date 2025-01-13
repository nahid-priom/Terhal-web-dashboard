'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Checkbox } from '@/components/common/checkbox';
import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import ImageUploadSection from '@/components/common/imageUploadSection';
import SelectOption from '@/components/common/selectOption';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useCities } from '@/components/hooks/cities/useCities';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import DestinationSelect from '@/components/offers/DestinationSelect';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { dateFormatter } from '@/utils/date';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Button } from '../common/button';
import { Form } from '../common/form';
import { Label } from '../common/label';
import { useAgency } from '../hooks/agencies/useAgency';
import { useFileUpload } from '../hooks/files/useUpload';
import { useOffers } from '../hooks/offers/useOffers';
import { Departure, Plus, Return } from '../icons';

export default function CreateOfferForm(props: any) {
  const locale = props.props;
  const { loading, createOffer } = useOffers();
  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { getAgencies, agencies } = useAgency();
  const { getCategories, categories } = useCategories();
  const { getHotelsByCity, hotels } = useHotels();
  const { cities, getCities } = useCities();
  const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const [avatars, setAvatars] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  const a = useTranslations('Actions');
  const v = useTranslations('ValidationMessages');
  const t = useTranslations('Offer');
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(v)),
    defaultValues: {
      name: '',
      returnHour: '0',
      hour: '0',
      startDate: new Date(),
      endDate: new Date(),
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

  useEffect(() => {
    getCities('from');
    getCities('to');
  }, []); // Ensures it only runs when necessary.

  useEffect(() => {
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
    try {
      console.log(data);
      delete data.fromCode;
      delete data.toCode;
      if (!data?.servicesIncluded?.hotel?.data) {
        delete data?.servicesIncluded.hotel;
      }
      const { ...rest } = { ...data, images: avatars };
      // const [from, to] = data.destination.split('/');
      await createOffer({ ...rest });
      router.push(`/${locale}/panel/offers`);
      toast({
        variant: 'success',
        description: 'Offer created successfully!',
      });
    }
    catch (error: any) {
      console.error('Error creating offer:', error);

      // Provide user-friendly feedback
      toast({
        variant: 'error',
        description: error?.message || 'Something went wrong while creating the offer.',
      });
    }
  };

  const handleDelete = (image: any) => {
    setImages(prevImages => prevImages.filter(img => img !== image));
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
    const from = form.getValues('fromCode');
    const to = form.getValues('toCode');
    const startDate = form.getValues('startDate');
    const endDate = form.getValues('endDate');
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
    const from = form.getValues('fromCode');
    const to = form.getValues('toCode');
    const startDate = form.getValues('endDate');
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

  const fetchHotelsByCity = async (cityCode: string) => {
    await getHotelsByCity(cityCode);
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

  const packageOptions = [
    { value: 'fullPackage', label: t('full_package') },
    { value: 'flightOnly', label: t('only_flight') },
    { value: 'hotelOnly', label: t('only_hotel') },
  ];

  const roomTypes = [
    { value: 'single', label: 'Single' },
    { value: 'double', label: 'Double' },
    { value: 'suite', label: 'Suite' },
    { value: 'deluxe', label: 'Deluxe' },
  ];

  const onError = (errors: any) => {
    // Called if validation fails
    console.log('Validation Errors:', errors);
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className=" pb-6">
        <Form {...form}>
          <form
            className="w-full space-y-8"
            onSubmit={form.handleSubmit(
              onSubmit,
              onError,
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
                        <SelectOption
                          form={form}
                          name="agency"
                          label={t('agency')}
                          options={agencies}
                          displayValue={agency => (
                            <div className="flex items-center gap-2">
                              <img
                                src={agency.avatar || ''}
                                alt=""
                                className="size-8 rounded-full border"
                              />
                              <div>
                                <p className="font-medium">{agency.username}</p>
                                <p className="text-sm text-gray-500">{agency.email}</p>
                              </div>
                            </div>
                          )}
                          valueKey="id"
                          placeholder={t('select_agency')}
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
                  {t('category')}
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
                        getCities={(search: any) => getCities('from', search)}
                        label={t('from_where')}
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
                      <DatePickerField
                        label={t('start_date')}
                        name="startDate"
                        form={form}
                        locale={locale}
                      />
                    </div>
                    <div className="w-full lg:w-1/4">
                      <DatePickerField
                        label={t('end_date')}
                        name="endDate"
                        form={form}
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
                  {t('images')}
                </div>
                <ImageUploadSection
                  images={images}
                  onUpload={uploadFile}
                  onContainerClick={handleContainerClick}
                  fileInputRef={fileInputRef}
                  loading={uploadLoading}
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
                      <SelectOption
                        form={form}
                        name="offerType"
                        label={t('type_of_package')}
                        options={packageOptions}
                        displayValue={option => option.label}
                        valueKey="value"
                        placeholder=" "
                      />
                    </div>
                  </div>
                </div>
              </div>
              {form.watch('fromCode') && form.watch('toCode') && (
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
                      <SelectOption
                        form={form}
                        name="servicesIncluded.hotel.data"
                        label={t('hotel_name')}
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
                        label={t('type_of_room')}
                        options={roomTypes}
                        displayValue={room => room.label}
                        valueKey="value"
                        placeholder=" "
                      />
                    </div>
                  </div>
                </div>
              )}

              {form.watch('fromCode') && form.watch('toCode') && (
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
                  <div className="w-full lg:w-1/2">
                    {/* Departure Modal */}
                    <div>
                      <div className="my-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Departure />
                          <div
                            className="text-2xl font-semibold text-[#497D83]"
                          >
                            {t('departure')}
                          </div>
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
                            <div
                              className="text-2xl font-semibold text-[#497D83]"
                            >
                              {t('return')}
                            </div>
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
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
