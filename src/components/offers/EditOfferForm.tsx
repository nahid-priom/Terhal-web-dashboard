'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/common/button';
import { Checkbox } from '@/components/common/checkbox';
import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/common/form';
import ImageUploadSection from '@/components/common/imageUploadSection';
import MultiCheckboxGroup from '@/components/common/MultiCheckboxGroup';
import SelectOption from '@/components/common/selectOption';
import { useAgencies } from '@/components/hooks/agencies';
import { useCities } from '@/components/hooks/cities/useCities';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotelSearchBooking } from '@/components/hooks/hotels/useHotelSearchBooking';
import { useOffer, useUpdateOffer } from '@/components/hooks/offers';
import { useOfferFormConditions } from '@/components/hooks/offers/useOfferFormConditions';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useFileUpload } from '@/components/hooks/files/useUpload';
import { Departure, Edit, Return } from '@/components/icons';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import DestinationSelect from '@/components/offers/DestinationSelect';
import FlightSection from '@/components/offers/FlightSection';
import HotelCitySelect from '@/components/offers/HotelCitySelect';
import HotelSection from '@/components/offers/HotelSection';
import FlightDetails from '@/components/unauth/common/FlightDetails';
import { dateFormatter, dateFormatterUTC } from '@/utils/date';
import { formatDateToLocalISOString } from '@/utils/dateUtils';
import { arabicRegex, getDestinationPrimary, isEqual, normalizeOfferForCompare, toLocalDatetime } from '@/utils/Helpers';
import CreateOfferSchema from '@/validations/CreateOfferSchema';



interface EditOfferFormProps {
  offerId: string;
  locale: string;
}

const MAX_IMAGE_SIZE_MB = 10;
const MAX_VIDEO_SIZE_MB = 50;

/** Normalize media to sorted ID array for comparison (objects with id or string IDs). */
function normalizeMedia(media: any[]): string[] {
  return (media?.map((m: any) => (typeof m === 'string' ? m : m?.id)).filter(Boolean) ?? []).sort();
}

export default function EditOfferForm({ offerId, locale }: EditOfferFormProps) {
  const { data: offer, refetch } = useOffer(offerId);
  const { mutateAsync: updateOffer, isPending: isUpdatingOffer } = useUpdateOffer();
  const router = useRouter();
  const { data: agencies } = useAgencies({ all: true });
  const { getCategories, categories } = useCategories();
  const { cities, getCities, loading: citiesLoading } = useCities();

  const { loading: flightLoading, flights: amadeusFlights, getFlights, updateFlight, addFlight } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();

  const { loading: uploadLoading, uploadMany, deleteFile } = useFileUpload();

  const [role, setRole] = useState<string | null>(null);
  const t = useTranslations('translations');

  const [images, setImages] = useState<(string | { filePath: string; id?: string })[]>([]);
  const [videos, setVideos] = useState<(string | { filePath: string; id?: string })[]>([]);
  const [imagesId, setImagesId] = useState<string[]>([]);
  const [fromCityLabel, setFromCityLabel] = useState<string>('');
  const [toCityLabel, setToCityLabel] = useState<string>('');

  const [isFlightModalOpen, setIsFlightModalOpen] = useState(false);
  const [editingFlightIndex, setEditingFlightIndex] = useState<number | null>(null);
  const [lastAmadeusData, setLastAmadeusData] = useState<string>('');
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);

  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);

  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);
  const [selectedRoomTypes, setSelectedRoomTypes] = useState<{ type: string; count: number }[]>([]);
  const [uploadedMedia, setUploadedMedia] = useState<{
    filePath: string;
    id?: string;
    type: 'image' | 'video';
    uploading?: boolean;
    error?: boolean;
  }[]>([])
  const [avatars, setAvatars] = useState<string[]>([]);
  const { mutateAsync: searchHotels, isPending: isHotelSearchLoading } = useHotelSearchBooking();
  const { toast, dismiss } = useToast();

  // Comprehensive loading state for submit button
  const isFormSubmitting = isUpdatingOffer || uploadLoading || flightLoading || returnFlightLoading || isHotelSearchLoading;

  const packageOptions = useMemo(() => [
    { value: 'fullPackage', label: t('components.table.fields.full_package') },
    { value: 'flightOnly', label: t('components.table.fields.only_flight') },
    { value: 'hotelOnly', label: t('components.table.fields.only_hotel') },
  ], [t]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  // Destination hydration from offer should happen only once (initial mount)
  const didHydrateToFromOfferRef = useRef(false);
  const prevToCodeRef = useRef<string>('');
  /** Form defaultValues / reset only once after offer fetch — prevent stale restore on unrelated renders */
  const formInitializedRef = useRef(false);

  const didSearchRef = useRef({
    from: false,
    to: false
  });
  // Prevent re-hydrating UI (hotel/flights) from `offer` right after we manually reset
  const blockOfferHydrationRef = useRef(false);

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(t, role)),
  });


  useEffect(() => {
    getCategories();

    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
  }, []);
  const uploadFile = useCallback(
    async (files: FileList | null) => {
      if (!files?.length) return;

      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'video/mp4',
        'video/webm',
        'video/ogg',
      ];

      const fileList = Array.from(files);
      const validFiles: File[] = [];
      const fileToUrl = new Map<File, string>();

      for (const file of fileList) {
        const fileSizeMB = file.size / (1024 * 1024);
        const fileType: 'image' | 'video' = file.type.startsWith('video') ? 'video' : 'image';
        const maxMB = fileType === 'video' ? MAX_VIDEO_SIZE_MB : MAX_IMAGE_SIZE_MB;
        if (fileSizeMB > maxMB) {
          toast({
            variant: 'error',
            description: `File "${file.name}" exceeds ${maxMB}MB.`,
          });
          continue;
        }
        if (!allowedTypes.includes(file.type)) {
          toast({
            variant: 'error',
            description: `File "${file.name}" has unsupported type.`,
          });
          continue;
        }
        validFiles.push(file);
        fileToUrl.set(file, URL.createObjectURL(file));
      }

      if (validFiles.length === 0) return;

      const tempFiles = validFiles.map((f) => ({
        filePath: fileToUrl.get(f)!,
        type: (f.type.startsWith('video') ? 'video' : 'image') as 'image' | 'video',
        uploading: true,
      }));
      setImages((prev) => [...prev, ...tempFiles]);

      const results = await uploadMany(validFiles);

      const newItems = results.map((r) => ({
        filePath: r.filePath || fileToUrl.get(r.sourceFile)!,
        id: r.id,
        type: (r.sourceFile.type.startsWith('video') ? 'video' : 'image') as 'image' | 'video',
        uploading: false,
      }));

      setUploadedMedia((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const toAdd = newItems.filter((item) => item.id && !existingIds.has(item.id));
        if (toAdd.length === 0) return prev;
        return [...prev, ...toAdd];
      });
      setAvatars((prev) => [...prev, ...results.map((r) => r.id)]);

      setImages((prev) =>
        prev.map((img) => {
          if (typeof img !== 'object' || img === null || !('uploading' in img) || !img.uploading) return img;
          const url = (img as { filePath: string }).filePath;
          const r = results.find((r) => fileToUrl.get(r.sourceFile) === url);
          if (!r) return img;
          return {
            filePath: r.filePath || url,
            id: r.id,
            type: (r.sourceFile.type.startsWith('video') ? 'video' : 'image') as 'image' | 'video',
            uploading: false,
          };
        })
      );
    },
    [toast, uploadMany],
  );
  const originalOfferRef = useRef<any>(null);

  useEffect(() => {
    if (offer && !originalOfferRef.current) {
      originalOfferRef.current = {
        name: offer.name,
        nameAr: offer.nameAr,
        price: offer.price,
        quantity: offer.quantity,
        status: offer.status,
        from: offer.from?.id,
        to: offer.to?.id,
        fromCode: offer.from?.code,
        toCode: offer.to?.code,
        startDate: offer.startDate,
        endDate: offer.endDate,
        expiredDate: offer.expiredDate,
        offerType: offer.offerType,
        roundTrip: offer.roundTrip,
        category: Array.isArray(offer.category)
          ? offer.category.map((c: any) => c.id)
          : [],
        images: offer?.images ?? [],
        videos: offer?.videos ?? [],
        servicesIncluded: {
          flights: (offer.servicesIncluded?.flights || []).map((f: any) => f?.id),
          hotel: {
            data: offer.servicesIncluded?.hotel?.data?.id,
            room: offer.servicesIncluded?.hotel?.room || [],
          },
        },
      };
    }
  }, [offer]);

  const offerType = useWatch({ control: form.control, name: 'offerType' });
  const fromCode = useWatch({ control: form.control, name: 'fromCode' });
  const toCode = useWatch({ control: form.control, name: 'toCode' });
  const startDateWatch = useWatch({ control: form.control, name: 'startDate' });
  const endDateWatch = useWatch({ control: form.control, name: 'endDate' });

  const selectedCategories = useWatch({ control: form.control, name: 'category' }) || [];

  const isUmrahSelected = useMemo(() => {
    if (!offer) return false;
    const categs = selectedCategories;
    return categs?.some((cat: any) => {
      // case 1: category is full object
      if (typeof cat === 'object' && cat?.nameEn) {
        return cat.nameEn.toLowerCase() === 'umrah' || cat.nameEn.toLowerCase() === 'omrah';
      }

      // case 2: category is ID → resolve it from categories list
      const resolved = categories?.find((c: any) => c.id === cat);
      return resolved?.nameEn?.toLowerCase() === 'umrah' || resolved?.nameEn?.toLowerCase() === 'omrah';
    });
  }, [offer, categories, selectedCategories]);


  const JEDDAH_CITY = {
    "id": "675024a1e9d329e9ee301f27",
    "label": "Jeddah",
    "labelAr": "جدة",
    "code": "JED",
    "isVisible": true,
    "country": {
      "id": "67502496e9d329e9ee2f3398",
      "label": "saudi arabia",
      "labelAr": "المملكة العربية السعودية",
      "code": "SA"
    }
  };
  const TAIF_CITY = {
    "id": "67bdf2a2e02fe7e84b3a3283",
    "label": "Taif",
    "labelAr": "الطائف",
    "code": "TIF",
    "isVisible": true,
    "country": {
      "id": "67502496e9d329e9ee2f3398",
      "label": "saudi arabia",
      "labelAr": "المملكة العربية السعودية",
      "code": "SA"
    }
  }

  const umrahCities = useMemo(() => {
    if (!isUmrahSelected) return []
    return [
      JEDDAH_CITY,
      TAIF_CITY,
    ]
  }, [isUmrahSelected, offer])


  const canShowHotel =
    offerType === 'hotelOnly' ||
    offerType === 'fullPackage';

  const isHotelCityLoading = !!citiesLoading?.hotelCity;
  const hotelCityGetCities = useCallback(
    (search: string) => getCities('hotelCity', search.trim() || '', undefined),
    [getCities]
  );
  const hotelCityOptions = useMemo(() => {
    const hotel = cities?.hotelCity ?? [];
    const to = cities?.to ?? [];
    const seen = new Set<string>();
    return [...hotel, ...to].filter((c) => c?.id && !seen.has(c.id) && (seen.add(c.id), true));
  }, [cities?.hotelCity, cities?.to]);

  const hotelCityIdEdit = useWatch({ control: form.control, name: 'hotelCity' });
  const hotelCityLabelEdit = useMemo(() => {
    if (!hotelCityIdEdit) return '';
    const city = hotelCityOptions.find((c: { id: string }) => c.id === hotelCityIdEdit);
    return city ? `${city.label ?? ''}, ${(city as { country?: { label?: string } })?.country?.label ?? ''}`.trim() : '';
  }, [hotelCityIdEdit, hotelCityOptions]);

  /** Get selected hotel's city ID (SSOT: compare only to hotelCity, never to to). */
  const getSelectedHotelCityId = useCallback((hotel: { cityId?: string; address?: { cityId?: string; city?: string }; city?: string | { id: string } } | null): string | undefined => {
    if (!hotel) return undefined;
    const c = hotel.cityId ?? hotel.address?.cityId ?? hotel.address?.city;
    if (typeof c === 'string') return c;
    if (c && typeof c === 'object' && 'id' in c) return (c as { id: string }).id;
    return undefined;
  }, []);

  /** When user changes hotel city: always clear dependent state immediately (SSOT, no stale flash). */
  const handleHotelCityChange = useCallback(
    (newCityId: string) => {
      const prevHotelCity = form.getValues('hotelCity') as string | undefined;
      if (newCityId && prevHotelCity !== newCityId) {
        setSelectedHotel(null);
        setSearchedHotels([]);
        form.setValue('servicesIncluded.hotel', {
          data: undefined,
          room: [],
          roomAvailability: {},
        }, { shouldDirty: true, shouldTouch: true });
        dismiss('hotel-city-change');
        toast({
          id: 'hotel-city-change',
          variant: 'error',
          duration: 2000,
          description: t('validationMessages.hotelCityChangedSelectHotel') ?? 'Hotel city changed. Please select a hotel in the selected city.',
        });
      }
    },
    [form, dismiss, toast, t]
  );

  const canShowFlights =
    offerType === 'flightOnly' ||
    offerType === 'fullPackage';

  const offerCategs = JSON.stringify(offer?.category?.map((c: any) => c?.nameEn?.toLowerCase() ?? "") || []);
  const offerCategsIds = JSON.stringify(offer?.category?.map((c: any) => c?.id ?? "") || []);
  const currcatgs = JSON.stringify(selectedCategories || []);
  useEffect(() => {
    const shouldResetDestination =
      (toCode && !offerCategs.includes('umrah') && isUmrahSelected) ||
      (toCode && offerCategs.includes('umrah') && !isUmrahSelected);

    if (!shouldResetDestination) return;

    // block any re-hydration from offer after clearing
    blockOfferHydrationRef.current = true;

    // clear cached label
    try {
      sessionStorage.removeItem('to_city');
    } catch { }

    setToCityLabel('');

    // clear destination
    form.setValue('toCode', '', {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    form.setValue('to', '', {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });

    // clear servicesIncluded so UI + validation are consistent
    form.setValue(
      'servicesIncluded.hotel',
      { data: undefined, room: [], roomAvailability: {} },
      { shouldDirty: true, shouldTouch: true }
    );
    form.setValue('servicesIncluded.flights', [], {
      shouldDirty: true,
      shouldTouch: true,
    });

    // clear UI selections
    setSelectedHotel(null);
    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);
    setSearchedHotels([]);
    form.trigger('toCode');

    toast({
      variant: 'default',
      title: 'The destination has been reset. Please select a destination.',
    });
  }, [isUmrahSelected]);

  useEffect(() => {
    // once the user selects a destination again, allow normal hydration behavior
    if (toCode) {
      blockOfferHydrationRef.current = false;
    }
  }, [toCode]);
  useEffect(() => {
    const prev = prevToCodeRef.current;
    const curr = toCode || '';

    // first run
    if (!prev) {
      prevToCodeRef.current = curr;
      return;
    }

    // if destination changed
    if (prev && curr && prev !== curr) {
      //   Clear flights because route changed
      setSelectedDepartureFlight(null);
      setSelectedReturnFlight(null);
      form.setValue('servicesIncluded.flights', [], { shouldDirty: true, shouldTouch: true, shouldValidate: true });

      //   Clear hotel because destination changed
      setSelectedHotel(null);
      setSearchedHotels([]);
      form.setValue(
        'servicesIncluded.hotel',
        { data: undefined, room: [], roomAvailability: {} },
        { shouldDirty: true, shouldTouch: true, shouldValidate: true }
      );

      //   If you show validation, re-trigger destination field (fix “required” ghost)
      form.trigger('toCode');
    }

    prevToCodeRef.current = curr;
  }, [toCode, form]);

  useEffect(() => {
    if (!offer?.to?.code) return;

    //  Only hydrate once (initial load). Do not re-apply when user toggles categories.
    if (didHydrateToFromOfferRef.current) return;

    // Only hydrate if the form still has no destination at all
    const currentToCode = form.getValues('toCode');
    if (currentToCode) {
      didHydrateToFromOfferRef.current = true;
      return;
    }

    // If offer initially has destination, hydrate it once
    form.setValue('toCode', offer.to.code, { shouldDirty: false, shouldTouch: false, shouldValidate: true });
    form.setValue('to', offer.to.id, { shouldDirty: false, shouldTouch: false, shouldValidate: true });

    if (!isUmrahSelected) {
      setToCityLabel(locale === 'ar' ? offer.to.labelAr : offer.to.label || '');
    } else {
      setToCityLabel(locale === 'ar' ? 'مكة المكرمة' : 'Makkah');
    }

    didHydrateToFromOfferRef.current = true;
  }, [offer?.to?.code, offer?.to?.id, form, locale, isUmrahSelected]);

  // Keep `to` (city id) in sync with `toCode` (city code)
  useEffect(() => {
    if (!toCode) return;

    const list = isUmrahSelected ? umrahCities : (cities?.to || []);
    const matched = list.find((c: any) => c?.code === toCode);

    // Prefer resolved id from cities list, fallback to offer.to.id if code matches
    const nextTo =
      matched?.id ||
      (offer?.to?.code === toCode ? offer?.to?.id : '');

    if (!nextTo) return;

    const currentTo = form.getValues('to');
    if (currentTo !== nextTo) {
      form.setValue('to', nextTo, {
        shouldDirty: true,
        shouldTouch: true,
      });
    }
  }, [toCode, isUmrahSelected, umrahCities, cities?.to, offer?.to?.id, offer?.to?.code, form]);

  const handleSearchHotels = useCallback(
    async (searchQuery?: string, page: number = 1, rating?: number) => {
      const startDate = form.getValues('startDate');
      const endDate = form.getValues('endDate');
      const currentHotelCityId = form.getValues('hotelCity') as string | undefined;

      if (!currentHotelCityId || !startDate || !endDate) {
        toast({
          variant: 'error',
          description: t('validationMessages.please_fill_all_fields'),
        });
        return null;
      }

      // -----------------------------
      // Resolve Hotel city (for search location and dest_id) – use Hotel city, not To
      // -----------------------------
      let cityName = '';
      let countryName = '';

      if (isUmrahSelected) {
        cityName = 'Makkah';
        countryName = 'Saudi Arabia';
      } else {
        const hotelCityEntity = hotelCityOptions.find((c: { id: string }) => c.id === currentHotelCityId) as { label?: string; country?: { label?: string } } | undefined;
        if (hotelCityEntity) {
          cityName = hotelCityEntity.label || '';
          countryName = hotelCityEntity.country?.label || '';
        } else {
          const fallback = offer?.hotelCityLabel?.split(',').map((s: string) => s.trim()) ?? [];
          cityName = fallback[0] ?? '';
          countryName = fallback[1] ?? '';
        }
      }

      // Drawer "To" label (same as shown in HotelDrawer header)
      const drawerToLabel = [cityName, countryName].filter(Boolean).join(' ').trim() || '';
      const destinationPrimary = getDestinationPrimary(drawerToLabel);
      const trimmed = searchQuery?.trim() ?? '';
      const city = destinationPrimary?.trim() || '';

      let finalSearchQuery = '';
      if (trimmed && city) {
        finalSearchQuery = `${trimmed} ${city}`;
      } else if (city) {
        finalSearchQuery = city;
      } else {
        finalSearchQuery = trimmed;
      }

      // -----------------------------
      // Rating mapping
      // -----------------------------
      const ratings: Record<number, string> = {
        1: 'ONE',
        2: 'TWO',
        3: 'THREE',
        4: 'FOUR',
        5: 'FIVE',
      };

      const payload = {
        searchQuery: finalSearchQuery,
        arrival_date: dateFormatterUTC(new Date(startDate)),
        departure_date: dateFormatterUTC(new Date(endDate)),
        page,
        ...(rating && { star_ratings: [ratings[rating]] }),
        ...(!isUmrahSelected && currentHotelCityId && { dest_id: currentHotelCityId }),
      };

      try {
        const response = (await searchHotels(payload)) as any[];

        let hotelsData: any[] = [];
        if (response) {
          if ('data' in response && Array.isArray(response.data)) {
            hotelsData = response.data;
          } else if (Array.isArray(response)) {
            hotelsData = response;
          } else {
            hotelsData = [response];
          }
        }

        setSearchedHotels(hotelsData);
        return hotelsData;
      } catch (error: any) {
        console.error('Error searching hotels:', error);

        if (error?.response?.status !== 404) {
          toast({
            variant: 'error',
            description: 'Error searching hotels',
          });
        }

        return null;
      }
    },
    [
      form,
      searchHotels,
      toast,
      t,
      isUmrahSelected,
      offer,
      hotelCityOptions,
    ]
  );


  const handleContainerClick = () => {
    fileInputRef.current?.click();
  };


  const handleDelete = useCallback((image: string | any) => {
    const id = typeof image === 'string' ? image : image?.id;
    const filePath = typeof image === 'string' ? undefined : image?.filePath;

    const matchId = (item: any) => (typeof item === 'string' ? item : item?.id) === id;
    const matchFilePath = (item: any) => typeof item === 'object' && item?.filePath === filePath;

    setImages(prev => prev.filter(img => id ? !matchId(img) : !matchFilePath(img)));
    setVideos(prev => prev.filter(vid => id ? !matchId(vid) : !matchFilePath(vid)));
    setAvatars(prev => (id ? prev.filter(x => x !== id) : prev));
    setUploadedMedia(prev => prev.filter(item => item.id !== id));

    const currentImages = (form.getValues('images') || []).filter(
      (img: any) => (typeof img === 'string' ? img : img?.id) !== id
    );
    const currentVideos = (form.getValues('videos') || []).filter(
      (v: any) => (typeof v === 'string' ? v : v?.id) !== id
    );
    form.setValue('images', currentImages, { shouldDirty: true, shouldValidate: true });
    form.setValue('videos', currentVideos.slice(0, 3), { shouldDirty: true, shouldValidate: true });

    if (id) {
      deleteFile(id).then(() => { });
      toast({ variant: 'success', description: 'File deleted successfully' });
    }
  }, [form]);

  const resetOfferDetails = () => {
    if (!offer) return;
    const flights =
      Array.isArray(offer?.servicesIncluded?.flights)
        ? offer.servicesIncluded.flights
        : [];

    const hasReturnFlight = flights.some(
      (f: any) => f && (f.flightType === 'inbound' || f.flightType === 'return')
    );
    form.reset({
      name: offer?.name || '',
      nameAr: offer?.nameAr || '',
      price: {
        adult: offer?.price?.adult,
        children: offer?.price?.children,
        infant: offer?.price?.infant,
      },
      quantity: offer?.quantity,
      status: offer?.status,
      from: offer?.from?.id,
      to: offer?.to?.id ?? '',
      fromCode: offer?.from?.code,
      toCode: offer?.to?.code ?? '',
      hotelCity: (typeof offer?.hotelCity === 'object' && offer?.hotelCity
        ? (offer.hotelCity as { id: string }).id
        : typeof offer?.hotelCity === 'string'
          ? offer.hotelCity
          : undefined) as string | undefined,
      images: offer?.images || [],
      videos: offer?.videos || [],
      roundTrip:
        offer?.roundTrip !== undefined
          ? offer.roundTrip
          : offer?.offerType === 'hotelOnly'
            ? false
            : hasReturnFlight,
      startDate: offer?.startDate,
      endDate: offer?.endDate,
      personsCount: offer?.personsCount,
      expiredDate: toLocalDatetime(offer?.expiredDate),
      agency: offer?.agency?.id,
      category: Array.isArray(offer?.category)
        ? offer.category.map((c: any) => c.id)
        : (offer as any)?.category?.id
          ? [(offer as any).category.id]
          : [],
      offerType: offer?.offerType,
      notes: offer?.notes || '', // include note if exists
      notesAr: offer?.notesAr || '', // include note if exists
      servicesIncluded: {
        flights:
          offer?.servicesIncluded?.flights?.map((flight: any) => ({
            id: flight?.id,
            flightId: flight?.id,
            class: flight?.class || undefined,
            carryOnIncluded: flight?.carryOnIncluded,
            baggageIncluded: flight?.baggageIncluded,
            nonExchangeable: flight?.nonExchangeable,
            nonRefundable: flight?.nonRefundable,
            flightType: flight.flightType || '',
            luggage: flight?.segments?.[0]?.luggageKG || 0,
            pieces:
              typeof flight?.pieces === 'number' && flight.pieces > 0
                ? flight.pieces
                : flight?.segments?.[0]?.pieces || 0,
            segments: flight.segments?.map((segment: {
              segmentNumber: number;
              flightNumber: string;
              airline: { id: string };
              luggageKG: number;
              pieces: number;
              from: any;
              to: any;
              durationMinutes: number;
              class: string;
            }) => ({
              segmentNumber: segment.segmentNumber,
              flightNumber: segment.flightNumber,
              airline: segment.airline?.id || '',
              luggageKG: Number(segment.luggageKG) || 0,
              pieces: segment.pieces || 0,
              from: {
                date: segment.from?.date || '',
                hour: segment.from?.hour || '',
                city: segment.from?.city?.id || '',
              },
              to: {
                date: segment.to?.date || '',
                hour: segment.to?.hour || '',
                city: segment.to?.city?.id || '',
              },
              durationMinutes: segment.durationMinutes || undefined,
              class: segment.class || '',
            })),
          })) || [],
        hotel: (() => {
          const rawRooms =
            (offer?.servicesIncluded?.hotel?.room?.length ?? 0) > 0
              ? offer.servicesIncluded.hotel.room
              : offer?.servicesIncluded?.hotel?.rooms ?? [];
          const room = Array.isArray(rawRooms)
            ? rawRooms.map((r: any) => ({ ...r, id: r.id ?? r.roomId, roomId: r.roomId ?? r.id }))
            : [];
          return {
            data:
              offer?.servicesIncluded?.hotel?.data?.id ||
              (typeof offer?.servicesIncluded?.hotel?.data === 'string'
                ? offer.servicesIncluded.hotel.data
                : undefined),
            room,
            availableRoomTypes: offer?.servicesIncluded.hotel?.availableRoomTypes || [],
            roomAvailability: offer?.servicesIncluded.hotel?.roomAvailability
          };
        })(),
      },
    }, { keepDefaultValues: false, });


    // Keep session storage consistent with current mode
    try {
      if (!isUmrahSelected && offer?.to) {
        const toCityLabel = locale === 'ar' ? offer?.to?.labelAr : offer?.to?.label;
        const toCountryLabel =
          locale === 'ar'
            ? offer?.to?.country?.labelAr
            : offer?.to?.country?.label;

        sessionStorage.setItem('to_city', `${toCityLabel} ${toCountryLabel}`.trim());
      } else {
        sessionStorage.removeItem('to_city');
      }
    } catch { }

  }

  // Reset form from offer only once after offer fetch (do not re-run on unrelated renders)
  useEffect(() => {
    if (!offer) return;
    if (formInitializedRef.current) return;
    resetOfferDetails();
    formInitializedRef.current = true;
  }, [offer]);

  // Merge new upload IDs into form only (form is source of truth; never re-inject offer.images so deletes stick)
  useEffect(() => {
    const currentImages = (form.getValues('images') || []) as any[];
    const currentVideos = (form.getValues('videos') || []) as any[];
    const newImageIds = uploadedMedia.filter(item => item.type === 'image').map(i => i.id).filter(Boolean) as string[];
    const newVideoIds = uploadedMedia.filter(item => item.type === 'video').map(i => i.id).filter(Boolean) as string[];
    const toId = (m: any) => (typeof m === 'string' ? m : m?.id) as string;
    const mergedImages = [...new Set([...currentImages.map(toId).filter(Boolean), ...newImageIds])];
    const mergedVideos = [...new Set([...currentVideos.map(toId).filter(Boolean), ...newVideoIds])].slice(0, 3);
    form.setValue('images', mergedImages, { shouldValidate: true, shouldDirty: true });
    form.setValue('videos', mergedVideos, { shouldValidate: true, shouldDirty: true });
  }, [uploadedMedia, form]);

  useEffect(() => {
    if (offer) {
      if (blockOfferHydrationRef.current) return;
      const currentFlights = offer?.servicesIncluded?.flights || [];

      // Set selected hotel only when offer's hotel city matches current form hotel city (avoid stale restore after city change)
      if (offer?.servicesIncluded?.hotel?.data && !selectedHotel) {
        const offerHotelCityId =
          (typeof offer?.hotelCity === 'object' && offer?.hotelCity ? (offer.hotelCity as { id?: string }).id : undefined) ??
          (typeof offer?.hotelCity === 'string' ? offer.hotelCity : undefined);
        const formHotelCityId = form.getValues('hotelCity') as string | undefined;
        if (offerHotelCityId && formHotelCityId && String(offerHotelCityId) === String(formHotelCityId)) {
          const rawRooms =
            (offer.servicesIncluded.hotel.room?.length ?? 0) > 0
              ? offer.servicesIncluded.hotel.room
              : offer.servicesIncluded.hotel.rooms ?? [];
          const normalizedRooms = Array.isArray(rawRooms)
            ? rawRooms.map((r: any) => ({
              ...r,
              id: r.id ?? r.roomId,
              roomId: r.roomId ?? r.id,
            }))
            : [];
          setSelectedHotel({
            ...offer.servicesIncluded.hotel.data,
            rooms: normalizedRooms,
          });
        }
      }
      //  Set selected flights (departure & return)
      if (offer?.servicesIncluded?.flights && !selectedDepartureFlight) {
        const depIdx = currentFlights.findIndex(
          (flight: any) => flight.flightType === 'departure',
        );
        if (depIdx !== -1)
          setSelectedDepartureFlight(offer.servicesIncluded.flights[depIdx]);
      }
      if (offer?.servicesIncluded?.flights && !selectedReturnFlight) {
        const retIdx = currentFlights.findIndex(
          (flight: any) =>
            flight.flightType === 'return' || flight.flightType === 'inbound',
        );
        if (retIdx !== -1)
          setSelectedReturnFlight(offer.servicesIncluded.flights[retIdx]);
      }

      //  Extract availableRoomTypes + roomAvailability
      const availableRoomTypes = Array.isArray(offer?.servicesIncluded.hotel?.availableRoomTypes)
        ? offer?.servicesIncluded.hotel?.availableRoomTypes
        : Object.keys(offer?.servicesIncluded.hotel?.roomAvailability || {});

      const roomAvailability = offer?.servicesIncluded.hotel?.roomAvailability || {};

      // Store them in local state
      setSelectedRoomTypes(
        availableRoomTypes.map((type: string) => ({
          type,
          count: roomAvailability[type] ?? 0,
        })),
      );
      setImages(offer?.images || []);

      // Update city labels
      if (offer.from) {
        didSearchRef.current.from = true;
        getCities('from', '', {
          ...offer.from,
          labelFr: offer.from.label,
          isActive: offer.from?.isActive ?? true,
        });
        const fromCityLabel =
          locale === 'ar' ? offer.from.labelAr : offer.from.label;
        const fromCountryLabel =
          locale === 'ar'
            ? offer.from.country?.labelAr
            : offer.from.country?.label;
        setFromCityLabel(`${fromCityLabel} ${fromCountryLabel}`);
        sessionStorage.setItem('from_city', `${fromCityLabel} ${fromCountryLabel}`)
      }

      if (offer.to) {
        didSearchRef.current.to = true;
        getCities('to', '', {
          ...offer.to,
          labelFr: offer.to.label,
          isActive: offer.to?.isActive ?? true,
        });
        let toCityLabel = locale === 'ar' ? offer.to.labelAr : offer.to.label;
        let toCountryLabel =
          locale === 'ar' ? offer.to.country?.labelAr : offer.to.country?.label;
        if (!isUmrahSelected) {
          setToCityLabel(`${toCityLabel} ${toCountryLabel}`);
        } else {
          toCityLabel = locale === 'ar' ? 'مكة المكرمة' : 'Makkah';
          toCountryLabel = locale === 'ar' ? 'المملكة العربية السعودية' : 'Saudi Arabia';
          setToCityLabel(locale === 'ar' ? 'مكة المكرمة' : 'Makkah');
        }
        // sessionStorage.setItem('to_city', `${toCityLabel} ${toCountryLabel}`)
      }

      // Ensure fromCode/toCode are set from offer; form.reset can leave toCode undefined when offer.to.code is missing from the API
      if (offer?.from?.code) form.setValue('fromCode', offer.from.code);
      if (offer?.to?.code) form.setValue('toCode', offer.to.code);

      setVideos(offer?.videos || []);
      setImagesId(offer?.imagesId || []);
    }
  }, [offer, offer?.servicesIncluded?.flights?.length, form, locale, getCities, isUmrahSelected]);

  // When offer.to.code is missing from the API, recover toCode from cities.to (populated by getCities('to','',offer.to))
  //

  const handleEditFlight = async (index: number) => {
    setEditingFlightIndex(index);
    setIsFlightModalOpen(true);

    const currentFlights = form.getValues('servicesIncluded.flights') || [];

    if (currentFlights[index]) {
      const luggage = currentFlights[index]?.segments?.[0]?.luggageKG ?? 0;

      currentFlights[index] = {
        ...currentFlights[index],
        luggage
      } as any;
      if (currentFlights[index]) {
        currentFlights[index].class = currentFlights[index].class || 'economy';
      }
    }

    const uniqueIdentifier = `${index}_${Date.now()}`;
    setLastAmadeusData(uniqueIdentifier);

    if (currentFlights && currentFlights[index]) {
      try {
        await amadeusSearch(currentFlights[index]?.flightType);
      } catch (error) {
        console.error("Error fetching flights:", error);
        toast({
          variant: "error",
          description: "Error fetching flight data. Please try again.",
        });
      }
    }
  };

  const amadeusSearch = async (flightType: string = 'departure') => {
    const searchOperation = `${flightType}_${Date.now()}`;

    if (lastAmadeusData === searchOperation) {
      return;
    }

    setLastAmadeusData(searchOperation);

    const from = form.getValues('fromCode');
    const startDate = form.getValues('startDate');
    const endDate = form.getValues('endDate');
    const offerType = form.getValues('offerType');
    const adults = 1;

    // For hotel-only offers, we don't need fromCode
    if (offerType === 'hotelOnly') {
      if (!toCode || !startDate) {
        toast({ variant: 'error', description: 'Please fill all required fields.' });
        return;
      }
    } else {
      if (!from || !toCode || !startDate) {
        toast({ variant: 'error', description: 'Please fill all fields.' });
        return;
      }
    }

    const flight_route_type = sessionStorage.getItem('flight_route_type')
    let params: any = {
      originLocationCode: from,
      destinationLocationCode: toCode,
      departureDate: formatDateToLocalISOString(startDate instanceof Date ? startDate : new Date(startDate)),
      adults: adults?.toString(),
      ...(flight_route_type && { flightTransit: flight_route_type })
    };

    if (flightType === "inbound") {
      if (!endDate) {
        toast({ variant: 'error', description: 'End date is required for return flights.' });
        setLastAmadeusData('');
        return;
      }
      params = {
        originLocationCode: toCode,
        destinationLocationCode: from,
        departureDate: formatDateToLocalISOString(endDate instanceof Date ? endDate : new Date(endDate)),
        adults: adults?.toString(),
        ...(flight_route_type && { flightTransit: flight_route_type })
      };
    }

    if (params.originLocationCode === params.destinationLocationCode) {
      toast({ variant: 'error', description: 'Origin and destination cannot be the same.' });
      setLastAmadeusData('');
      return;
    }

    try {
      if (flightType === 'departure') {
        await getFlights(new URLSearchParams(params).toString());
      } else {
        await getReturnFlights(new URLSearchParams(params).toString())
      }
    } catch (error: any) {
      console.error('Error fetching flights:', error);
      const errorMessage = error?.message?.includes('timeout')
        ? 'Flight search is taking longer than expected. Please try again.'
        : 'Error fetching flights';
      toast({
        variant: 'error',
        description: errorMessage,
      });
    }
  };

  const handleFlightSave = async (updatedFlight: any) => {

    try {
      await handleFlightSelection(updatedFlight, editingFlightIndex === 0 ? 'departure' : 'inbound');
    } catch (error) {
      console.error('Error saving flight:', error);
      toast({
        variant: 'error',
        description: 'Error saving flight. Please try again.',
      });
    } finally {
      setEditingFlightIndex(null);
      setIsFlightModalOpen(false);
    }
  };


  const mapSegments = useCallback((segments: any[]) => {
    return segments.map((segment: any, index: number) => {
      // Extract airline ID - handling different formats
      const airlineId = typeof segment?.airline === 'object'
        ? segment.airline?.id
        : (typeof segment?.airline === 'string' ? segment.airline : '');

      // Extract from city ID - handling different formats  
      const fromCityId = typeof segment?.from?.city === 'object'
        ? segment.from.city?.id
        : (typeof segment?.from?.city === 'string' ? segment.from.city : '');

      // Extract to city ID - handling different formats
      const toCityId = typeof segment?.to?.city === 'object'
        ? segment.to.city?.id
        : (typeof segment?.to?.city === 'string' ? segment.to.city : '');

      // Get luggage weight - ensure it's properly extracted
      const luggageKG = segment.luggageKG || 0;

      return {
        ...segment,
        segmentNumber: index + 1,
        flightNumber: segment.flightNumber || '',
        airline: airlineId,
        luggageKG: luggageKG, // Ensure luggageKG is set
        pieces: (typeof segment?.pieces === 'number') ? segment.pieces : (parseInt(segment?.pieces) || 0),
        from: {
          airport: segment?.from?.airport?.id || null,
          city: fromCityId,
          date: segment?.from?.date || '',
          hour: segment?.from?.hour || '',
        },
        to: {
          airport: segment?.to?.airport?.id || null,
          city: toCityId,
          date: segment?.to?.date || '',
          hour: segment?.to?.hour || '',
        },
        durationMinutes: segment.durationMinutes || 0,
        class: typeof segment?.class === 'string' ? segment.class.toLowerCase() : '',
      };
    });
  }, []);

  const handleFlightSelection = useCallback(async (selectedFlight: any, flightType: string) => {
    if (!selectedFlight) { return; }

    const luggageCount = selectedFlight.luggage || 0;

    const processedSegments = selectedFlight?.segments?.map((segment: any) => {
      return {
        ...segment,
        luggageKG: luggageCount,
        pieces: (selectedFlight as any)?.pieces !== undefined ? (selectedFlight as any)?.pieces : (segment?.pieces !== undefined ? segment?.pieces : 0),
        airline: {
          id: segment.airline?.id || segment.airline || '',
          ...segment.airline
        },
        from: {
          ...segment.from,
          city: {
            id: segment.from?.city?.id || segment.from?.city || '',
            ...segment.from?.city
          }
        },
        to: {
          ...segment.to,
          city: {
            id: segment.to?.city?.id || segment.to?.city || '',
            ...segment.to?.city
          }
        },
        terminal: segment?.terminal || null
      };
    }) || [];
    const flightData = {
      amadeusOffer: selectedFlight?.amadeusOffer || null,
      flightType,
      flightNumber: selectedFlight?.flightNumber || '',
      segments: mapSegments(processedSegments),
      class: typeof selectedFlight?.class === 'string' ? selectedFlight.class.toLowerCase() : 'economy',
      luggage: luggageCount,
      pieces: (selectedFlight as any)?.pieces !== undefined ? (selectedFlight as any)?.pieces : 0,
      carryOnPieces: selectedFlight?.carryOnPieces || 0,
    };
    const flighToShow = {
      amadeusOffer: selectedFlight?.amadeusOffer || null,
      flightType,
      flightNumber: selectedFlight?.flightNumber || '',
      segments: (selectedFlight?.segments || []).map((segment: any) => ({
        ...segment,
        pieces: (selectedFlight as any)?.pieces !== undefined ? (selectedFlight as any)?.pieces : (segment?.pieces !== undefined ? segment?.pieces : 0),
      })),
      class: typeof selectedFlight?.class === 'string' ? selectedFlight.class.toLowerCase() : 'economy',
      luggage: luggageCount,
      pieces: (selectedFlight as any)?.pieces !== undefined ? (selectedFlight as any)?.pieces : 0,
      carryOnPieces: selectedFlight?.carryOnPieces || 0,
    }

    const currentFlights = form.getValues('servicesIncluded.flights') || [];
    if (flightType === 'departure') {
      const departureIndex = currentFlights.findIndex((f: any) =>
        f && f.flightType === 'departure');

      if (departureIndex >= 0 && currentFlights[departureIndex] && currentFlights[departureIndex].id) {
        currentFlights[departureIndex] = { id: currentFlights[departureIndex].id, ...flightData };
        if (currentFlights?.[departureIndex]?.id) {
          setSelectedDepartureFlight({ id: currentFlights?.[departureIndex]?.id, ...flighToShow });
          await updateFlight(currentFlights?.[departureIndex]?.id, flightData);
        }
      } else {
        const newFlight = await addFlight(flightData);
        if (newFlight) {
          currentFlights.push({ id: newFlight.id, ...flightData });
          setSelectedDepartureFlight({ id: newFlight.id, ...flighToShow });
        }
      }
    }
    else {
      const returnIndex = currentFlights.findIndex((f: any) =>
        f && (f.flightType === 'inbound' || f.flightType === 'return'));

      if (returnIndex >= 0 && currentFlights[returnIndex] && currentFlights[returnIndex].id) {
        currentFlights[returnIndex] = { id: currentFlights[returnIndex].id, ...flightData };
        if (currentFlights?.[returnIndex]?.id) {
          setSelectedReturnFlight({ id: currentFlights?.[returnIndex]?.id, ...flighToShow });
          await updateFlight(currentFlights?.[returnIndex]?.id, flightData);
        }
      } else {
        const newFlight = await addFlight(flightData);
        if (newFlight) {
          currentFlights.push({ id: newFlight.id, ...flightData });
          setSelectedReturnFlight({ id: newFlight.id, ...flighToShow });
        }
      }
    }
    form.setValue('servicesIncluded.flights', currentFlights);
  }, [form, mapSegments]);

  const departureAmadeusSearch = async () => {
    await amadeusSearch("departure");
  };

  const returnAmadeusSearch = async () => {
    await amadeusSearch("inbound");
  };


  const [hotelSelectionReset, setHotelSelectionReset] = useState(false);

  useEffect(() => {
    if (hotelSelectionReset) {
      setHotelSelectionReset(false);
    }
  }, [hotelSelectionReset]);


  const searchIdRef = useRef<string | null>(null);

  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;

    form.setValue('servicesIncluded.hotel', {
      data: undefined,
      room: [],
      roomAvailability: {}
    });

    setSelectedHotel(hotel);

    form.setValue('servicesIncluded.hotel.data', hotel.id);

    if (Array.isArray(hotel.rooms) && hotel.rooms.length > 0) {
      form.setValue('servicesIncluded.hotel.room', hotel.rooms);


    }
  }, [form]);


  // Use the form conditions hook
  const { validateBeforeSubmit } = useOfferFormConditions({
    form,
    setSelectedHotel,
    setSelectedDepartureFlight,
    setSelectedReturnFlight,
    setSearchedHotels,
    setHotelSelectionReset,
    searchIdRef
  });

  const onSubmit = async (data: any) => {
    if (offer?.status === 'soldOut') {
      toast({ variant: 'error', description: 'This offer is sold out' });
      return;
    }
    const currentData = {
      name: data.name,
      nameAr: data.nameAr,
      price: data.price,
      quantity: data.quantity,
      status: data.status,
      from: data.from,
      to: data.to,
      notes: data.notes ?? "",
      notesAr: data.notesAr ?? "",
      startDate: dateFormatter(data.startDate),
      endDate: data.endDate ? dateFormatter(data.endDate) : null,
      expiredDate: data.expiredDate,
      offerType: data.offerType,
      roundTrip: data.roundTrip,
      category: data.category || [],
    };
    const currentFlightsIds = (data.servicesIncluded?.flights || [])
      .filter((f: any) => f?.id)
      .map((f: any) => f.id)
      .sort();

    const originalFlightsIds = (originalOfferRef.current?.servicesIncluded?.flights || [])
      .filter((f: any) => f?.id)
      .map((f: any) => f.id)
      .sort();

    const flightsChanged = !isEqual(currentFlightsIds, originalFlightsIds);
    const currentHotel = {
      data: data.servicesIncluded?.hotel?.data,
      room: selectedHotel?.rooms || [],
    };

    const originalHotel = {
      data: originalOfferRef.current?.servicesIncluded?.hotel?.data,
      room:
        originalOfferRef.current?.servicesIncluded?.hotel?.room ||
        originalOfferRef.current?.servicesIncluded?.hotel?.rooms ||
        [],
    };

    const hotelChanged = !isEqual(currentHotel, originalHotel);

    // Normalize images/videos to sorted id arrays for comparison (order-insensitive, no raw objects)
    const originalImageIds = normalizeMedia(originalOfferRef.current?.images ?? []);
    const originalVideoIds = normalizeMedia(originalOfferRef.current?.videos ?? []);
    const currentImageIds = normalizeMedia(Array.isArray(data.images) ? data.images : []);
    const currentVideoIds = normalizeMedia(Array.isArray(data.videos) ? data.videos : []).slice(0, 3);
    const imagesChanged = !isEqual(originalImageIds, currentImageIds);
    const videosChanged = !isEqual(originalVideoIds, currentVideoIds);
    const mediaChanged = imagesChanged || videosChanged;

    const aNormalized = normalizeOfferForCompare({
      ...currentData,
      servicesIncluded: undefined,
    });

    const bNormalized = normalizeOfferForCompare({
      ...originalOfferRef.current,
      servicesIncluded: undefined,
    });

    const mainDataChanged = !isEqual(aNormalized, bNormalized);
    if (!mainDataChanged && !flightsChanged && !hotelChanged && !mediaChanged) {
      toast({
        variant: 'error',
        description:
          locale === 'en'
            ? 'No changes were made to the data'
            : 'لم يتم إجراء أي تعديل على البيانات',
      });
      return;
    }

    const { offerType, servicesIncluded } = data;

    const start_date = new Date(data.startDate).getTime()
    const expired_date = new Date(data.expiredDate).getTime()
    if (expired_date > start_date) {
      toast({ variant: 'error', description: "Expired date must be before start date" });
      return;
    }
    // Check if hotel is selected but room is not selected
    // For hotel-only offers, we're more lenient as the room might be handled differently
    if (offerType === "fullPackage" &&
      servicesIncluded.hotel?.data &&
      (!servicesIncluded.hotel?.room?.length && !servicesIncluded.hotel?.rooms?.length)) {
      toast({
        variant: "error",
        description: 'Please select a hotel room before proceeding.',
      });
      setSelectedHotel(null);
      form.setValue('servicesIncluded.hotel.data', undefined);
      return;
    }

    // For hotel-only offers, just ensure we have a hotel selected
    if (offerType === "hotelOnly" && !servicesIncluded.hotel?.data) {
      toast({
        variant: "error",
        description: 'Please select a hotel before proceeding.',
      });
      return;
    }

    if (offerType === "flightOnly") {
      delete servicesIncluded.hotel;

      // For one-way flights, set endDate to null
      if (data.roundTrip === false) {
        data.endDate = null;
      }

      // Check if round trip is required but return flight is missing
      const hasReturnFlight = servicesIncluded.flights?.some((flight: any) =>
        flight && (flight.flightType === 'inbound' || flight.flightType === 'return')
      );


      if (data.roundTrip && !hasReturnFlight) {
        toast({
          variant: "error",
          description: 'Return flight is required for round trip offers.',
        });
        return;
      }
    } else if (offerType === "hotelOnly") {
      delete servicesIncluded.flights;
    } else if (offerType === "fullPackage") {
      // Check if round trip is required but return flight is missing for full package
      const hasReturnFlight = servicesIncluded.flights?.some((flight: any) =>
        flight && (flight.flightType === 'inbound' || flight.flightType === 'return')
      );

      if (data.roundTrip && !hasReturnFlight) {
        toast({
          variant: "error",
          description: 'Return flight is required for round trip offers.',
        });
        return;
      }
    }
    // Flights: same shape as Create (array of objects with id, pieces, luggage)
    let flightsForPayload = (servicesIncluded?.flights || [])
      ?.filter((f: any) => f && f.id)
      ?.map((f: any) => ({
        ...f,
        id: f.id,
        pieces: Number(f.pieces) ?? 1,
        luggage: Number(f.luggage) ?? 0,
      })) || [];

    if (data.offerType === "flightOnly" || data.offerType === "fullPackage") {
      if (data.roundTrip === false) {
        const departure = servicesIncluded.flights?.find(
          (f: any) => f?.flightType === "departure"
        );
        flightsForPayload = departure?.id
          ? [{ ...departure, id: departure.id, pieces: Number(departure.pieces) ?? 1, luggage: Number(departure.luggage) ?? 0 }]
          : [];
      }
    }

    const updatedServicesIncluded = {
      ...servicesIncluded,
      flights: flightsForPayload,
    };

    if (offerType === "fullPackage" || offerType === "hotelOnly") {
      const selectedRooms = selectedHotel?.rooms || selectedHotel?.room || [];
      const roomsForPayload = selectedRooms.map((r: any) => ({
        ...r,
        id: r.id ?? r.roomId,
        roomId: r.roomId ?? r.id,
      }));
      if (selectedRooms.length > 0) {
        const availableRoomTypes = selectedRooms.map((room: any) => room.type || room.roomName || 'Unknown');
        const roomAvailability = (selectedRooms as any[]).reduce((acc: Record<string, number>, room: any) => {
          acc[room.type || room.roomName] = room.count ?? 1;
          return acc;
        }, {});
        updatedServicesIncluded.hotel = {
          ...updatedServicesIncluded.hotel,
          room: roomsForPayload,
          availableRoomTypes,
          roomAvailability,
        };
      }
    }

    if (!updatedServicesIncluded.hotel?.data) {
      delete (updatedServicesIncluded as any).hotel;
    }

    // Images/videos: form is source of truth; only ObjectId strings, no duplicates, no deleted IDs
    const toId = (m: any) => (typeof m === 'string' ? m : m?.id) as string;
    const imageIds = [...new Set((data?.images ?? []).map(toId).filter(Boolean))];
    const videoIds = [...new Set((data?.videos ?? []).map(toId).filter(Boolean))].slice(0, 3);

    // Category: same as Create (array of string IDs)
    const categoryIds = Array.isArray(data.category)
      ? data.category.map((c: any) => (typeof c === 'object' && c !== null ? String(c.id ?? '') : String(c))).filter(Boolean)
      : [];

    // v2 PUT expects MongoDB id strings for from, to, hotelCity, and servicesIncluded.hotel.data
    const fromId = (typeof data.from === "string" ? data.from : undefined) ?? (offer?.from as { id?: string } | undefined)?.id ?? "";
    const toIdPayload = (typeof data.to === "string" ? data.to : undefined) ?? (offer?.to as { id?: string } | undefined)?.id ?? "";
    const hotelCityIdPayload =
      (typeof data.hotelCity === "string" ? data.hotelCity : undefined) ??
      (typeof offer?.hotelCity === "object" && offer?.hotelCity ? offer.hotelCity.id : undefined) ??
      "";
    const hotelDataId =
      typeof updatedServicesIncluded.hotel?.data === "string"
        ? updatedServicesIncluded.hotel.data
        : (updatedServicesIncluded.hotel?.data as { id?: string } | undefined)?.id ?? "";
    const servicesIncludedForV2 = {
      ...updatedServicesIncluded,
      hotel: updatedServicesIncluded.hotel
        ? { ...updatedServicesIncluded.hotel, data: hotelDataId }
        : undefined,
    };
    if (servicesIncludedForV2.hotel && !hotelDataId) delete (servicesIncludedForV2 as any).hotel;

    const payload: Record<string, unknown> = {
      name: data.name,
      nameAr: data.nameAr ?? "",
      price: data.price,
      quantity: Number(data.quantity),
      personsCount: Number(data?.personsCount) || 0,
      notes: data?.notes ?? data?.note ?? "",
      notesAr: data?.notesAr ?? "",
      startDate: dateFormatter(data.startDate instanceof Date ? data.startDate : new Date(data.startDate)),
      endDate: data.endDate ? dateFormatter(data.endDate instanceof Date ? data.endDate : new Date(data.endDate)) : null,
      expiredDate: data.expiredDate
        ? new Date(new Date(data.expiredDate).setHours(23, 59, 0, 0)).toISOString()
        : null,
      offerType: data.offerType,
      roundTrip: Boolean(data.roundTrip),
      category: categoryIds,
      from: fromId || undefined,
      to: toIdPayload || undefined,
      ...((data.offerType === "hotelOnly" || data.offerType === "fullPackage") && hotelCityIdPayload && { hotelCity: hotelCityIdPayload }),
      images: imageIds,
      videos: videoIds,
      servicesIncluded: servicesIncludedForV2,
      agency: data.agency ? String(data.agency) : undefined,
      isRefundable: Boolean(data.isRefundable),
    };

    try {
      await updateOffer({ id: offer?.id ?? offerId, data: payload });
      sessionStorage.removeItem('from_city');
      sessionStorage.removeItem('to_city');
      router.push(`/${locale}/panel/offers/${offerId}`);
    } catch {
      // Mutation onError already shows toast; avoid Uncaught (in promise)
    }
  };

  useEffect(() => {
    const subscription = form.watch((values) => {
      if (values.fromCode && values.toCode && values.fromCode === values.toCode) {
        form.setError('toCode', {
          type: 'manual',
          message: 'Destination cannot be same as origin',
        });
      }
      else {
        form.clearErrors('toCode');
      }

      // Set roundTrip to false when offer type is hotelOnly
      if (values.offerType === 'hotelOnly' && values.roundTrip !== false) {
        form.setValue('roundTrip', false);
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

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

  if (!offer) {
    return (
      <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8 flex items-center justify-center min-h-[320px]">
        <div className="animate-pulse flex flex-col gap-4 w-full max-w-md">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-12 bg-gray-200 rounded w-full" />
          <div className="h-12 bg-gray-200 rounded w-full" />
          <div className="h-12 bg-gray-200 rounded w-2/3" />
        </div>
      </div>
    );
  }
  const personsCountOptions = [
    { value: 1, label: 'Single' },
    { value: 2, label: 'Double' },
    { value: 3, label: 'Triple' },
    { value: 4, label: 'Quad' },
  ]

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(async (data) => {
            if (!validateBeforeSubmit()) {
              return;
            }
            await onSubmit(data);
          }, (errors) => {
            if (errors) {
              const extractErrorMessages = (obj: any, prefix = ''): string[] => {
                return Object.entries(obj).flatMap(([key, value]: [string, any]) => {
                  if (value.message) {
                    // Only handle hotel and flights errors
                    if (key === 'hotel' && prefix === 'servicesIncluded') {
                      return ['Please select a hotel!'];
                    }
                    if (key === 'flights' && prefix === 'servicesIncluded') {
                      return ['Please select at least one flight!'];
                    }

                    return [];
                  }

                  if (typeof value === 'object' && value !== null) {
                    return extractErrorMessages(value, prefix ? `${prefix}.${key}` : key);
                  }
                  return [];
                });
              };

              const errorMessages = extractErrorMessages(errors);

              // Show each error message in a separate toast with 3-second delay
              errorMessages.forEach((message, index) => {
                setTimeout(() => {
                  toast({
                    variant: "error",
                    description: message,
                  });
                }, index * 3000); // 3000ms = 3 seconds
              });
            }
          })}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('pages.offer.edit_offer')}</div>

          </div>

          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.offer_name')}
            </div>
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
              <div className="w-full lg:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.offer_name_ar')}
                  placeholder=" "
                  form={form}
                  name="nameAr"
                  locale={locale}
                />
              </div>
            </div>
          </div>

          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.offer_price')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.adult_price')}
                  placeholder=" "
                  form={form}
                  name="price.adult"
                  locale={locale}
                  className='rtl:font-english-medium'
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.children_price')}
                  placeholder=" "
                  form={form}
                  name="price.children"
                  locale={locale}
                  className='rtl:font-english-medium'
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.infant_price')}
                  placeholder=" "
                  form={form}
                  name="price.infant"
                  locale={locale}
                  className='rtl:font-english-medium'
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.quantity')}
                  placeholder=" "
                  form={form}
                  name="quantity"
                  type="number"
                  className='rtl:font-english-medium'
                />
              </div>
            </div>

          </div>
          {/* Note field */}
          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.note')}
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/2">
                  <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">
                      {t('components.table.fields.note')}
                    </label>
                    <textarea
                      {...form.register('notes')}
                      placeholder={t('components.table.fields.note')}
                      rows={4}
                      className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {/* {form.formState.errors.note && (
                      <p className="text-red-500 text-xs mt-1">
                        {form.formState.errors.note.message?.toString()}
                      </p>
                    )} */}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Note Ar field */}
          <div className='border-b border-[#E4E7EC] pb-4'>
            <div
              className="my-4  text-base font-medium leading-6 text-[#1A1A1E]"
            >
              {t('components.table.fields.note_ar_placeholder')}
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/2">
                  <div className="flex flex-col">
                    <textarea
                      {...form.register('notesAr', {
                        onChange: (e) => {
                          const arabicOnly = e.target.value.replace(
                            arabicRegex,
                            ''
                          );
                          e.target.value = arabicOnly;
                        },
                      })}
                      placeholder={t('components.table.fields.note_ar_placeholder')}
                      rows={4}
                      className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none"
                    />
                    {form.formState.errors.notesAr && (
                      <p className="text-red-500 text-xs mt-1">
                        {form.formState.errors.notesAr.message?.toString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {role === 'admin' && (
            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.agency')}
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <SelectOption
                    form={form}
                    name="agency"
                    label={t('components.table.fields.agency')}
                    options={agencies?.data || []}
                    displayValue={agency =>
                      agency
                        ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={agency?.avatar?.filePath || '/images/no-image-placeholder.jpg'}
                              alt={agency.agencyName || 'Agency'}
                              className="size-8 rounded-full border"
                            />
                            <div>
                              <p className="font-medium">{agency.agencyName || 'Unknown'}</p>
                            </div>
                          </div>
                        )
                        : null}
                    valueKey="id"
                  />
                </div>
              </div>
            </div>
          )}
          {/* category */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.category')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/2">
                <MultiCheckboxGroup
                  form={form}
                  name="category"
                  label="Category"
                  options={categories || []}
                  displayValue={(cat: any) => (locale === 'ar' ? cat.nameAr : cat.nameEn)}
                  valueKey="id"
                />
              </div>
            </div>
          </div>
          {/* persons count */}
          {(offerType === 'hotelOnly' || offerType === 'fullPackage') ? <div className='border-b border-[#E4E7EC] pb-4'>
            <div className="my-4 text-base font-medium leading-6 text-[#1A1A1E]">
              Number of persons in the offer
            </div>

            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <SelectOption
                    form={form}
                    name="personsCount"
                    label={''}
                    options={personsCountOptions}
                    displayValue={(option) => option.label}
                    valueKey="value"
                    placeholder="select minimum persons count"
                  />
                </div>
              </div>
            </div>
          </div> : null}

          {/* package type */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.package_type')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/4">
                <SelectOption
                  form={form}
                  name="offerType"
                  label={t('components.table.fields.type_of_package')}
                  options={packageOptions}
                  displayValue={option => option.label}
                  valueKey="value"
                />
              </div>
            </div>
          </div>

          {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && (
            <div className="my-4 border-b  border-[#E4E7EC] py-4 text-base font-medium leading-6 text-[#1A1A1E]">
              <div className="my-2 flex items-center gap-3">
                <FormField
                  control={form.control}
                  name="roundTrip"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <Checkbox
                          checked={!!field.value}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                      </FormControl>
                      <FormLabel className="!m-0">{t('components.table.fields.round_trip')}</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.travel_destination')}
            </div>
            <div className="flex flex-wrap gap-4">
              {offerType && offerType !== 'hotelOnly' && (
                <div className="w-full lg:w-1/4">
                  <DestinationSelect
                    form={form}
                    name="fromCode"
                    cities={cities?.from || []}
                    locale={locale}
                    getCities={(search: string) => getCities('from', search)}
                    label={t('components.table.fields.from_where')}
                    onCitySelect={(label: string) => setFromCityLabel(label)}
                  />
                </div>
              )}
              <div className={`w-full lg:w-1/4`}>
                <DestinationSelect
                  form={form}
                  name="toCode"
                  cities={
                    isUmrahSelected
                      ? umrahCities
                      : cities?.to || []
                  }
                  locale={locale}
                  getCities={
                    isUmrahSelected
                      ? undefined
                      : (search: string) => getCities('to', search)
                  }
                  label={
                    form.watch('offerType') === 'hotelOnly'
                      ? t('components.table.fields.destination')
                      : t('components.table.fields.to_where')
                  }
                  onCitySelect={(label: string) => setToCityLabel(label)}
                />
              </div>
              {canShowHotel && (
                <div className="w-full lg:w-1/4">
                  <HotelCitySelect
                    form={form as unknown as UseFormReturn<Record<string, unknown>>}
                    cities={hotelCityOptions}
                    getCities={hotelCityGetCities}
                    locale={locale}
                    loading={isHotelCityLoading}
                    label={t('components.table.fields.hotelCity') || 'Hotel city'}
                    onCityChange={handleHotelCityChange}
                    selectedCityLabel={
                      hotelCityLabelEdit ||
                      offer?.hotelCityLabel ||
                      (typeof offer?.hotelCity === "object" && offer?.hotelCity
                        ? [offer.hotelCity.label, offer.hotelCity.country?.label].filter(Boolean).join(", ").trim()
                        : undefined)
                    }
                  />
                </div>
              )}
            </div>
          </div>


          {/* travel dates */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.travel_date')}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="w-full lg:w-1/4">
                <DatePickerField
                  label={t('components.table.fields.start_date')}
                  name="startDate"
                  form={form}
                  locale={locale}
                  minDate={new Date()}
                  onChange={() => form.trigger('endDate')}
                />
              </div>
              {!(form.watch('offerType') === 'flightOnly' && form.watch('roundTrip') === false) && (
                <div className="w-full lg:w-1/4">
                  <DatePickerField
                    label={t('components.table.fields.end_date')}
                    name="endDate"
                    form={form}
                    locale={locale}
                    minDate={form.watch('startDate') ? new Date(form.watch('startDate')) : new Date()}
                    onChange={() => form.trigger('endDate')}
                  />
                </div>
              )}
              {/* offer expiration date/time */}
              <div className='border-b border-[#E4E7EC] pb-4 w-full lg:w-1/4'>

                <DatePickerField
                  label={t('components.table.fields.expired_date')}
                  name="expiredDate"
                  form={form}
                  locale={locale}
                  onBeforeOpen={() => {
                    const start = form.watch("startDate");

                    if (!start) {
                      toast({ description: "Please select a start date first!", variant: 'error' });
                      return false;
                    }

                    const startDate = new Date(start);
                    const today = new Date();
                    startDate.setHours(0, 0, 0, 0);
                    today.setHours(0, 0, 0, 0);

                    if (startDate.getTime() === today.getTime()) {
                      toast({ description: "You cannot select expiration date if offer's start date is today!", variant: 'error' });
                      return false;
                    }

                    return true;
                  }}
                  minDate={new Date()}
                  maxDate={
                    form.watch('startDate')
                      ? (() => {
                        const d = new Date(form.watch('startDate'));
                        d.setDate(d.getDate() - 1); // -1 day
                        return d;
                      })()
                      : new Date()
                  }
                />
              </div>

            </div>
          </div>
          {/* media files */}
          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.images')}
            </div>
            {form.formState.errors.images && (
              <p className="text-red-500 text-xs mt-1 mb-2">
                {form.formState.errors.images.message?.toString()}
              </p>
            )}
            {form.formState.errors.videos && (
              <p className="text-red-500 text-xs mt-1 mb-2">
                {form.formState.errors.videos.message?.toString()}
              </p>
            )}
            <ImageUploadSection
              images={[...images, ...videos]}
              loading={uploadLoading}
              onUpload={uploadFile}
              onContainerClick={handleContainerClick}
              fileInputRef={fileInputRef}
              onDelete={handleDelete}
            />
          </div>


          {/* hotel section */}
          {canShowHotel && (
            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.hotel')}
              </div>

              <div className="w-full lg:w-1/2">
                <HotelSection
                  title={t('components.table.fields.hotel')}
                  isOpen={isHotelModalOpen}
                  setIsOpen={setIsHotelModalOpen}
                  selectedHotel={selectedHotel}
                  onHotelSelect={handleHotelSelection}
                  hotels={searchedHotels}
                  isLoading={isHotelSearchLoading}
                  handleSearch={handleSearchHotels}
                  locale={locale}
                  startDate={startDateWatch}
                  endDate={endDateWatch}
                  fromCity={
                    cities?.from?.find(c => c.code === fromCode)?.label ??
                    offer?.from?.label ??
                    ''
                  }
                  toCity={
                    (toCityLabel || (cities?.to?.find(c => c.code === toCode)?.label ??
                      offer?.to?.label)) || ''
                  }
                  hotelCity={
                    hotelCityLabelEdit ||
                    offer?.hotelCityLabel ||
                    (typeof offer?.hotelCity === 'object' && offer?.hotelCity
                      ? [offer.hotelCity.label, offer.hotelCity.country?.label].filter(Boolean).join(', ').trim()
                      : undefined)
                  }
                  hotelCityId={hotelCityIdEdit || undefined}
                />
              </div>
            </div>
          )}

          {canShowFlights && (
            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.flight')}
              </div>

              <div className="w-full lg:w-1/2">
                {selectedDepartureFlight && <div className="mb-3" key={selectedDepartureFlight?.id}>
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
                    <div className="flex items-center gap-2">
                      <Departure />
                      <div className="text-2xl font-semibold text-[#497D83]">
                        {t('components.table.fields.departure')}
                      </div>
                    </div>

                    <div
                      className="hover:cursor-pointer"
                      onClick={() => handleEditFlight(0)}
                    >
                      <Edit className="text-[#F04438]" />
                    </div>
                  </div>

                  <FlightDetails key={selectedDepartureFlight?.id} t={t} flight={selectedDepartureFlight} locale={locale} />
                </div>}
                {form.watch('roundTrip') !== false && selectedReturnFlight && <div className="mb-3" key={selectedReturnFlight?.id}>
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-[#F9FAFB] p-3">
                    <div className="flex items-center gap-2">
                      <Return />
                      <div className="text-2xl font-semibold text-[#497D83]">
                        {t('components.table.fields.return')}
                      </div>
                    </div>

                    <div
                      className="hover:cursor-pointer"
                      onClick={() => handleEditFlight(1)}
                    >
                      <Edit borderColor="#F04438" />
                    </div>
                  </div>

                  <FlightDetails key={selectedReturnFlight?.id} t={t} flight={selectedReturnFlight} locale={locale} />
                </div>}
              </div>

              {isFlightModalOpen && editingFlightIndex !== null && (
                <AmadeusFlightDrawer
                  isOpen={isFlightModalOpen}
                  onClose={() => setIsFlightModalOpen(false)}
                  title={t('components.table.fields.flight')}
                  locale={locale}
                  position={locale === 'ar' ? 'left' : 'right'}
                  flights={editingFlightIndex == 0 ? amadeusFlights : amadeusReturnFlights}
                  flightLoading={editingFlightIndex == 0 ? flightLoading : returnFlightLoading}
                  onSaveFlight={handleFlightSave}
                  handleSearch={editingFlightIndex == 0 ? departureAmadeusSearch : returnAmadeusSearch}
                  initialClass={form.getValues('servicesIncluded.flights')?.[editingFlightIndex]?.class || 'economy'}
                  initialLuggage={
                    (form.getValues('servicesIncluded.flights')?.[editingFlightIndex]?.segments?.[0]?.luggageKG) || 0
                  }

                  initialSelectedFlight={editingFlightIndex === 0 ? selectedDepartureFlight : selectedReturnFlight}
                />
              )}

              {form.watch('offerType') !== 'hotelOnly' && (
                <div className="w-full lg:w-1/2">
                  {!selectedDepartureFlight && (
                    <FlightSection
                      title={t('components.table.fields.departure')}
                      isOpen={isDepartureModalOpen}
                      setIsOpen={setIsDepartureModalOpen}
                      selectedFlight={selectedDepartureFlight}
                      onFlightSelect={(flight: any) => handleFlightSelection(flight, 'departure')}
                      flights={amadeusFlights}
                      flightLoading={flightLoading}
                      handleSearch={departureAmadeusSearch}
                      type="departure"
                      locale={locale}
                    />
                  )}

                  {!selectedDepartureFlight && (
                    <div className="my-3 h-px w-full bg-[#497D83]"></div>
                  )}

                  {form.watch('roundTrip') !== false && !selectedReturnFlight && (

                    <FlightSection
                      title={t('components.table.fields.return')}
                      isOpen={isReturnModalOpen}
                      setIsOpen={setIsReturnModalOpen}
                      selectedFlight={selectedReturnFlight}
                      onFlightSelect={(flight: any) => handleFlightSelection(flight, 'inbound')}
                      flights={amadeusReturnFlights}
                      flightLoading={returnFlightLoading}
                      handleSearch={returnAmadeusSearch}
                      type="return"
                      locale={locale}
                    />
                  )}
                </div>
              )}
            </div>
          )}
          <div className="flex gap-3 justify-end my-3">
            <Button variant="outline" type="button" onClick={() => router.push(`/${locale}/panel/offers/${offer.id}`)}>
              {t('common.buttons.cancel')}
            </Button>
            <Button type="submit" disabled={isFormSubmitting} onClick={() => {
              if (Object.keys(form.formState.errors).length > 0) {
                const errorMessages = Object.entries(form.formState.errors)
                  .map(([key, value]) => {
                    const errorObj = value as { message?: string };
                    return `${key}: ${errorObj?.message || 'Unknown error'}`;
                  })
                  .join(', ');
                toast({
                  variant: 'error',
                  description: `Form has errors: ${errorMessages}`
                });
              }
            }}>
              {isFormSubmitting ? (uploadLoading ? t('common.buttons.uploading') : t('common.buttons.saving')) : t('common.buttons.save')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
