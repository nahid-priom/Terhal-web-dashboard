'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { IHotel } from '@/apis/hotel';
import type { ICreateOffer } from '@/apis/offers';
import { Button } from '@/components/common/button';
import { Form, FormControl, FormField, FormItem } from '@/components/common/form';
import { Input } from '@/components/common/input';
import { Label } from '@/components/common/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/common/select';
import Stepper from '@/components/common/stepper';
import { useAirlines } from '@/components/hooks/airlines/useAirlines';
import { useAirports } from '@/components/hooks/airports/useAirports';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { toast, useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotels } from '@/components/hooks/hotels/useHotels';
import { useOffers } from '@/components/hooks/offers/useOffers';
import { useRequests } from '@/components/hooks/requests/useRequest';
import { Departure, Plus, Return } from '@/components/icons';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import OfferCard from '@/components/requests/OfferCard';
import RequestCard from '@/components/requests/RequestCard';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { dateFormatter } from '@/utils/date';
import CreateResponseSchema from '@/validations/CreateResponseSchema';

export default function CreateResponse({ requestId, locale }: { requestId: string;locale: string }) {
  const t = useTranslations('Request');
  const a = useTranslations('Actions');

  const steps = [t('hotel'), t('airplane'), t('note'), t('price')];
  const [currentStep, setCurrentStep] = useState(0);
  const [existingOffer, setExistingOffer] = useState(false);

  const { request, getRequestById } = useRequests();
  const { createOffer } = useOffers();

  useEffect(() => {
    getRequestById(requestId);
  }, []);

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

  const onSubmit = async (data: any) => {
    const { from, to, startDate, endDate, offerType } = request || {};

    const {
      description,
      price,
      servicesIncluded,
      expiredHours,
    } = data;

    const payload: ICreateOffer = {
      name: 'offer',
      from: from?.id ?? '',
      to: to?.id ?? '',
      startDate: startDate ?? new Date(),
      endDate: endDate ?? new Date(),
      description: description ?? '',
      expiredHours: expiredHours ?? '',
      price: price ?? {},
      totalPrice: price ?? {},
      offerType,
      servicesIncluded: { ...servicesIncluded, hotel: { data: servicesIncluded.hotel.data, roomType: 'single' } },
      images: [],
      status: 'active',
      request: requestId,
    };

    try {
      await createOffer(payload);

      toast({
        variant: 'success',
        description: 'Response created successfully!',
      });
    }
    catch (error: any) {
      toast({
        variant: 'error',
        description: error?.message || 'Something went wrong while creating the response.',
      });
    }
  };

  // Step Components
  const StepHotel = ({ form, cityCode }: { form: any; cityCode: any }) => {
    const { getHotelsByCity, hotels } = useHotels();

    useEffect(() => {
      getHotelsByCity(cityCode);
    }, []);

    return (
      <div>
        <div className="mb-4 w-full">
          <HotelSelect form={form} hotels={hotels} name="servicesIncluded.hotel.data" />
        </div>
      </div>
    );
  };

  const StepAirplane = ({ form, locale }: { form: any; locale: any }) => {
    console.log(form);
    const t = useTranslations('Offer');
    const v = useTranslations('ValidationMessages');
    const { getAirports } = useAirports();
    const { getAirlines } = useAirlines();
    const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
    const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
    const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
    const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();

    const { toast } = useToast();

    useEffect(() => {
      getAirports('departureFrom');
      getAirports('departureTo');
      getAirports('returnFrom');
      getAirports('returnTo');
      getAirlines('departure');
      getAirlines('return');
    }, []);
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
      <div>
        <div className="w-full">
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
                position="left"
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
            name="description"
            placeholder={t('enterDescription')}
            rows={5}
            {...form.register('description')}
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
          <div className="w-full lg:w-1/3">
            <div className="w-full">
              <Label>{t('adult_price')}</Label>
              <Input placeholder={t('enterPrice')} name="price.adult" {...form.register('price.adult')} />
            </div>
          </div>
          <div className="w-full lg:w-1/3">
            <div className="w-full">
              <Label>{t('children_price')}</Label>
              <Input placeholder={t('enterPrice')} name="price.children" {...form.register('price.children')} />
            </div>
          </div>
          <div className="w-full lg:w-1/3">
            <div className="w-full">
              <Label>{t('infant_price')}</Label>
              <Input placeholder={t('enterPrice')} name="price.infant" {...form.register('price.infant')} />
            </div>
          </div>
        </div>

        <div className="mt-3 w-full">
          <Label>{t('expiration_hours')}</Label>
          <Input placeholder="for example: 20 hours" name="expiredHours" {...form.register('expiredHours')} />
        </div>
      </div>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <StepHotel form={form} cityCode={request?.from.code} />;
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
  const { offers, getOffers, meta } = useOffers();
  const { getCategories } = useCategories();
  const [category] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const observerRef = useRef<HTMLDivElement | null>(null);

  // Fetch initial data (categories and first page of offers)
  useEffect(() => {
    const fetchInitialData = async () => {
      setInitialLoading(true);
      await getOffers({ page: 1, take: meta.take, infinite: false, category });
      setInitialLoading(false);
    };
    getCategories();
    fetchInitialData();
  }, []);

  // Implement "Load More" with IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (entry && entry.isIntersecting && meta.hasNextPage && !isFetchingMore) {
          setIsFetchingMore(true);
          await getOffers({ page: meta.page + 1, take: meta.take, infinite: true, category });
          setIsFetchingMore(false);
        }
      },
      {
        root: null,
        rootMargin: '200px',
        threshold: 0.1,
      },
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [meta.hasNextPage, meta.page, isFetchingMore]);
  return (
    <>
      <div className="mb-1 flex w-full gap-3 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-1  lg:w-1/2">
        <div
          className={`w-1/2 rounded-md p-3 text-center text-sm hover:cursor-pointer hover:bg-[#497D83] hover:text-white ${
            existingOffer === false ? 'bg-[#497D83] text-white' : ''
          }`}
          role="button"
          tabIndex={0}
          onClick={() => setExistingOffer(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setExistingOffer(false);
            }
          }}
        >
          Create Response
        </div>
        <div
          className={`w-1/2 rounded-md p-3 text-center text-sm hover:cursor-pointer hover:bg-[#497D83] hover:text-white ${
            existingOffer === true ? 'bg-[#497D83] text-white' : ''
          }`}
          role="button"
          tabIndex={0}
          onClick={() => setExistingOffer(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setExistingOffer(true);
            }
          }}
        >
          Assign Response
        </div>
      </div>
      {!existingOffer
        ? (
            <div className="w-full lg:w-2/4">
              <Form {...form}>
                <form
                  className="w-full space-y-8"
                  onSubmit={form.handleSubmit(onSubmit)}
                >
                  <div className="w-full">
                    <div className="mb-4 rounded-xl bg-[#F9FAFB] px-2.5 pb-2 pt-4">
                      <Stepper steps={steps} currentStep={currentStep} />
                    </div>

                    <RequestCard data={request} locale={locale} />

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
            </div>
          )
        : (
            <div className="w-full lg:w-2/4">
              <div className="rounded-xl bg-[#F9FAFB] p-3">
                <div className="mb-3">
                  You can also choose from the available offers.
                </div>

                <div className="h-[450px] overflow-y-auto">
                  {!initialLoading
                  && offers.map(item => (
                    <OfferCard key={item.id} data={item} locale={locale} />
                  ))}
                </div>
              </div>
            </div>
          )}
    </>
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
  const filteredHotels = searchTerm
    ? hotels?.filter((hotel: any) =>
      hotel.name.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || []
    : hotels;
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
