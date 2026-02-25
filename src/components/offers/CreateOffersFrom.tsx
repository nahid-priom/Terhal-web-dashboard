'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import ImageUploadSection from '@/components/common/imageUploadSection';
import MultiCheckboxGroup from '@/components/common/MultiCheckboxGroup';
import SelectOption from '@/components/common/selectOption';
import { useAgencies } from '@/components/hooks/agencies';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useCities } from '@/components/hooks/cities/useCities';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useHotelSearchBooking } from '@/components/hooks/hotels/useHotelSearchBooking';
import { useCreateOffer } from '@/components/hooks/offers/useCreateOffer';
import { useOfferFormConditions } from '@/components/hooks/offers/useOfferFormConditions';
import { useSyncHotelCityToToCity } from '@/components/hooks/offers/useSyncHotelCityToToCity';
import DestinationSelect from '@/components/offers/DestinationSelect';
import HotelCitySelect from '@/components/offers/HotelCitySelect';
import HotelSection from '@/components/offers/HotelSection';
import { PackageOptions } from '@/types/packageOptionsEnum';
import { buildOfferPayload } from '@/utils/buildOfferPayload';
import { dateFormatter, dateFormatterUTC } from '@/utils/date';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { arabicRegex, getDestinationPrimary } from '@/utils/Helpers';
import axios from 'axios';
import { Button } from '../common/button';
import { Checkbox } from '../common/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel } from '../common/form';
import { useFileUpload } from '../hooks/files/useUpload';
import { ICity } from '@/apis/cities';
import { useCreateOfferSubmitDisabled } from '../hooks/offers/useCreateOfferChecks';

const FlightSection = dynamic(
  () => import('@/components/offers/FlightSection'),
  {
    ssr: false,
  },
);

export default function CreateOfferForm(props: any) {
  const locale = props.props;

  const createOffer = useCreateOffer();
  const { mutateAsync: searchHotels, isPending: isHotelSearchLoading } = useHotelSearchBooking();
  const toCodeRef = useRef<ICity | null>(null)
  const fromCodeRef = useRef<ICity | null>(null)

  const { loading: uploadLoading, uploadMany, deleteFile } = useFileUpload();
  const { data: agencies } = useAgencies({ all: true });
  const { getCategories, categories } = useCategories();
  const { cities, getCities, loading: citiesLoading } = useCities();
  const { loading: flightLoading, flights: amadeusFlights, getFlights } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
  const [selectedFlight, setSelectedFlight] = useState<any>(null);

  // disable create offer button (submit btn) after success response, to avoid creating many identical offers
  const [disableCreateBtn, setDisableCreateBtn] = useState(false);

  const [avatars, setAvatars] = useState<string[]>([]);
  const [images, setImages] = useState<Array<string | { filePath: string; id?: string }>>([]);
  const [role, setRole] = useState<string | null>(null);
  const [isHotelModalOpen, setIsHotelModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);
  const [fromCityLabel, setFromCityLabel] = useState<string>('');
  const [toCityLabel, setToCityLabel] = useState<string>('');
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations('translations');
  const [isDepartureModalOpen, setIsDepartureModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [showLoadMore, setShowLoadMore] = useState(true)
  const categorySectionRef = useRef<HTMLDivElement>(null);
  const isUserCityChangeRef = useRef(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_IMAGE_SIZE_MB = 10;
  const MAX_VIDEO_SIZE_MB = 50;
  const packageOptions = useMemo(
    () => [
      { value: PackageOptions.FULL_PACKAGE, label: t('components.table.fields.full_package') },
      { value: PackageOptions.FLIGHT_ONLY, label: t('components.table.fields.only_flight') },
      { value: PackageOptions.HOTEL_ONLY, label: t('components.table.fields.only_hotel') },
    ],
    [t],
  );
  const form = useForm<any>({
    resolver: yupResolver(CreateOfferSchema(t, role)),
    defaultValues: {
      name: '',
      nameAr: '',
      returnHour: '0',
      hour: '0',
      roundTrip: false,
      startDate: new Date(),
      endDate: null,
      quantity: undefined,
      toCode: '',
      fromCode: '',
      hotelCityCode: '',
      hotelCity: '',
      hotelCityAuto: true,
      price: {
        adult: undefined,
        children: undefined,
        infant: undefined,
      },
      servicesIncluded: {
        flights: [
        ],
        hotel: {
          data: '',
        },
      },
      // initialize multi-select category as empty array
      category: [],
      isRefundable: false,
      hotelCity: '',
    },
  });

  const hotelCityIdWatch = form.watch('hotelCity');
  const toIdWatch = form.watch('to');
  const hotelCityLabel = useMemo(() => {
    const id = hotelCityIdWatch;
    if (!id || typeof id !== 'string') return '';
    const list = (cities as Record<string, ICity[]>)?.hotelCity ?? [];
    const toList = (cities as Record<string, ICity[]>)?.to ?? [];
    const c = list.find((x: ICity) => x.id === id) ?? toList.find((x: ICity) => x.id === id);
    if (c) {
      const cityPart = c.label ?? '';
      const countryPart = c.country?.label ?? '';
      return [cityPart, countryPart].filter(Boolean).join(' ');
    }
    if (id === toIdWatch && toCityLabel) return toCityLabel;
    return '';
  }, [hotelCityIdWatch, toIdWatch, toCityLabel, cities]);

  function useSessionState<T>(key: string, defaultValue: T) {
    const [state, setState] = useState<T>(() => {
      const stored = sessionStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    });
    useEffect(() => {
      sessionStorage.setItem(key, JSON.stringify(state));
    }, [key, state]);

    return [state, setState] as const;
  }



  const [uploadedMedia, setUploadedMedia] = useSessionState<{
    filePath: string;
    id?: string;
    type: 'image' | 'video';
    uploading?: boolean;
    error?: boolean;
  }[]>('uploadedMedia', []);

  // a ref to access the container DOM element
  const datePickerContainerRef = useRef<HTMLInputElement | null>(null);

  // 2. Create the click handler
  const handleExpiredDateClick: any = () => {
    const start = form.watch("startDate");

    if (!start) {
      toast({ description: "Please select a start date first!", variant: 'error' });
      return;
    }
    if (new Date(start).getDate() == new Date().getDate()) {
      toast({ description: "You cannot select expiration date if offer start date is today", variant: 'error' });
      return;
    }

    const startDate = new Date(start);
    const today = new Date();

    // تصفير الوقت للمقارنة
    startDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    // لو startDate = النهاردة
    if (startDate.getTime() === today.getTime()) {
      toast({ description: "Start date cannot be today. Please choose a future date.", variant: 'error' });
      return;
    }

    // لو كله تمام → نفتح الـ DatePicker
    datePickerContainerRef.current?.showPicker();
  };



  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getCategories();
  }, []);
  const abortControllerRef = useRef<AbortController | null>(null);


  // get saved data on mount
  const hasRestoredRef = useRef(false);

  useEffect(() => {
    const savedFormData = sessionStorage.getItem('createOfferForm');
    if (savedFormData) {
      try {
        const parsedData = JSON.parse(savedFormData);
        if (parsedData.startDate) parsedData.startDate = new Date(parsedData.startDate);
        if (parsedData.endDate) parsedData.endDate = new Date(parsedData.endDate);

        form.reset({
          ...parsedData,
          toCode: parsedData.toCode,
          from: parsedData.from,
          fromCode: parsedData.fromCode,
          to: parsedData.to
        });

        const savedExtras = sessionStorage.getItem('createOfferExtras');
        if (savedExtras) {
          const parsed = JSON.parse(savedExtras);
          if (parsed.uploadedMedia) setUploadedMedia(parsed.uploadedMedia);
          if (parsed.uploadedMedia) setImages(parsed.uploadedMedia);
          if (parsed.selectedHotel) setSelectedHotel(parsed.selectedHotel);
          if (parsed.selectedDepartureFlight) setSelectedDepartureFlight(parsed.selectedDepartureFlight);
          if (parsed.selectedReturnFlight) setSelectedReturnFlight(parsed.selectedReturnFlight);
        }
      } catch (err) {
        console.error('Error parsing saved form data:', err);
      }
    }

    hasRestoredRef.current = true;
  }, []);


  // save form data on every change
  useEffect(() => {
    const subscription = form.watch((value, { name, type }) => {
      try {
        // Save only when value changes (any field)
        sessionStorage.setItem('createOfferForm', JSON.stringify(value));

      } catch (err) {
        console.error('Failed to save form data:', err);
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);


  useEffect(() => {
    getCities('both');
  }, []);

  const resetHotelState = useCallback(() => {
    form.setValue(
      'servicesIncluded.hotel',
      { data: undefined, room: undefined, rooms: [], roomAvailability: undefined },
      { shouldDirty: true, shouldTouch: true }
    );
    setSelectedHotel(null);
    setSearchedHotels([]);
  }, [form]);

  const getHasHotels = useCallback(
    () => !!selectedHotel || !!form.getValues('servicesIncluded.hotel')?.data,
    [selectedHotel, form]
  );

  useOfferFormConditions({
    form,
    setSelectedHotel,
    setSelectedDepartureFlight,
    setSelectedReturnFlight,
    setSearchedHotels,
    isUserCityChangeRef,
    getHasHotels,
    resetHotelState,
  });

  const offerTypeWatch = form.watch('offerType');
  useSyncHotelCityToToCity(form, offerTypeWatch ?? '', cities?.to);

  // Prefill hotel city from To when first switching to hotel-based offer (no override yet)
  const lastOfferTypeRef = useRef<string>('');
  useEffect(() => {
    const offerType = offerTypeWatch;
    const isHotelBased = offerType === 'hotelOnly' || offerType === 'fullPackage';
    const wasHotelBased = lastOfferTypeRef.current === 'hotelOnly' || lastOfferTypeRef.current === 'fullPackage';
    lastOfferTypeRef.current = offerType || '';
    if (!isHotelBased) return;
    if (wasHotelBased) return;
    const currentHotelCity = form.getValues('hotelCity');
    if (currentHotelCity?.trim()) return;
    const toCodeVal = form.getValues('toCode');
    const toIdVal = form.getValues('to');
    if (toCodeVal?.trim() && toIdVal?.trim()) {
      form.setValue('hotelCityCode', toCodeVal, { shouldDirty: true });
      form.setValue('hotelCity', toIdVal, { shouldDirty: true });
      form.setValue('hotelCityAuto', true, { shouldDirty: false });
    }
  }, [offerTypeWatch, form]);

  const isHotelCityLoading = !!citiesLoading?.hotelCity;

  // Hotel City uses same legacy API as From/To: GET /location/public/cities?search=
  const hotelCityGetCities = useCallback(
    (search: string) => getCities('hotelCity', search),
    [getCities]
  );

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
        const isVideo = file.type.startsWith('video');
        const maxMB = isVideo ? MAX_VIDEO_SIZE_MB : MAX_IMAGE_SIZE_MB;
        if (fileSizeMB > maxMB) {
          toast({
            variant: 'error',
            description: `File "${file.name}" exceeds ${maxMB}MB. ${isVideo ? 'Videos' : 'Images'} allowed up to ${maxMB}MB.`,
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

      abortControllerRef.current = new AbortController();
      const results = await uploadMany(validFiles, { signal: abortControllerRef.current.signal });

      const newItems = results.map((r) => ({
        filePath: r.filePath || fileToUrl.get(r.sourceFile)!,
        id: r.id,
        type: (r.sourceFile.type.startsWith('video') ? 'video' : 'image') as 'image' | 'video',
        uploading: false,
      }));

      setUploadedMedia((prev) => [...prev, ...newItems]);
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
    [toast, uploadMany, setImages, setUploadedMedia, setAvatars]
  );

  useEffect(() => {
    const stateToSave = {
      uploadedMedia,
      selectedHotel,
      selectedDepartureFlight,
      selectedReturnFlight,
    };
    sessionStorage.setItem('createOfferExtras', JSON.stringify(stateToSave));
  }, [uploadedMedia, selectedHotel, selectedDepartureFlight, selectedReturnFlight]);

  const handleContainerClick = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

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

  const handleFlightSelection = useCallback((selectedFlight: any, flightType: string) => {
    if (!selectedFlight) { return; }
    // Log flight data to inspect the structure

    // Get luggage count from the flight data
    const luggageCount = selectedFlight.luggage || 0;

    // Ensure segments have proper IDs before mapping
    const processedSegments = selectedFlight?.segments?.map((segment: any) => {
      return {
        ...segment,
        // Add luggage count to each segment
        luggageKG: luggageCount,
        airline: {
          // Ensure airline has an id property
          id: segment.airline?.id || segment.airline || '',
          // Keep other airline properties
          ...segment.airline
        },
        from: {
          ...segment.from,
          city: {
            // Ensure from city has an id property
            id: segment.from?.city?.id || segment.from?.city || '',
            // Keep other city properties
            ...segment.from?.city
          }
        },
        to: {
          ...segment.to,
          city: {
            // Ensure to city has an id property
            id: segment.to?.city?.id || segment.to?.city || '',
            // Keep other city properties
            ...segment.to?.city
          }
        },
      };
    }) || [];

    // Get current flights array
    const currentFlights = form.getValues('servicesIncluded.flights') || [];

    // Create new flight object
    const newFlight = {
      amadeusOffer: selectedFlight.amadeusOffer || null,
      id: selectedFlight?.id,
      flightType,
      flightNumber: selectedFlight?.flightNumber || '',
      segments: mapSegments(processedSegments),
      class: typeof selectedFlight?.class === 'string' ? selectedFlight.class.toLowerCase() : 'economy',
      luggage: luggageCount,
      pieces: selectedFlight?.pieces || 0,
      carryOnPieces: selectedFlight?.carryOnPieces || 0,

    };

    // Update flights array
    let updatedFlights: any[];
    if (flightType === 'departure') {
      // For departure, replace or add at index 0
      updatedFlights = [newFlight, ...currentFlights.filter((f: any) => f.flightType === 'inbound')];
    } else {
      // For inbound, keep departure flight and add/update inbound
      const departureFlight = currentFlights.find((f: any) => f.flightType === 'departure');
      updatedFlights = departureFlight ? [departureFlight, newFlight] : [newFlight];
    }

    // Set the updated flights array
    form.setValue('servicesIncluded.flights', updatedFlights);

    if (flightType === 'departure') {
      setSelectedDepartureFlight(selectedFlight);
      setSelectedFlight(selectedFlight);
    }
    else {
      setSelectedReturnFlight(selectedFlight);
      setSelectedFlight(selectedFlight);
    }
  }, [form, mapSegments]);


  const selectedCategories = form.watch('category') || [];


  const isUmrahSelected = selectedCategories.some((cat: any) => {
    // case 1: category is full object
    if (typeof cat === 'object' && cat?.nameEn) {
      return cat.nameEn.toLowerCase() === 'umrah' || cat.nameEn.toLowerCase() === 'omrah';
    }

    // case 2: category is ID → resolve it from categories list
    const resolved = categories?.find((c: any) => c.id === cat);
    return resolved?.nameEn?.toLowerCase() === 'umrah' || resolved?.nameEn?.toLowerCase() === 'omrah';
  });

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
  }, [isUmrahSelected])

  const toCode = useWatch({ control: form.control, name: 'toCode' });
  const hotelCityId = useWatch({ control: form.control, name: 'hotelCity' });
  const hotelCityCodeWatch = useWatch({ control: form.control, name: 'hotelCityCode' });
  const hotelCityLabel = useMemo(() => {
    const list = [...(cities?.hotelCity ?? []), ...(cities?.to ?? [])];
    const city = hotelCityCodeWatch
      ? list.find((c) => c.code === hotelCityCodeWatch)
      : hotelCityId
        ? list.find((c) => c.id === hotelCityId)
        : null;
    if (!city) return '';
    return `${city.label || ''} ${city.country?.label || ''}`.trim();
  }, [cities?.hotelCity, cities?.to, hotelCityId, hotelCityCodeWatch]);

  useEffect(() => {
    if (toCode) {
      setToCityLabel("");
      form.setValue('toCode', '', { shouldDirty: true, shouldTouch: true });
      form.setValue('to', '', { shouldDirty: true, shouldTouch: true });
      setSelectedHotel(null)
      setSelectedDepartureFlight(null)
      setSelectedReturnFlight(null)
      sessionStorage.removeItem('to_city');
      toast({
        variant: 'default',
        title: "The destination has been reset. Please select a destination.",
      })
    }
  }, [isUmrahSelected])


  const { isSubmitDisabledByMissingFields } = useCreateOfferSubmitDisabled({
    form,
    role,
    selectedHotel,
    selectedDepartureFlight,
    selectedReturnFlight,
    selectedCategories,
  });
  const handleSearchHotels = useCallback(async (searchQuery?: string, page: number = 1, rating?: number) => {
    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');
    const hotelCityId = form.watch('hotelCity') as string | undefined;

    if (!startDate || !endDate) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return null;
    }

    if (!hotelCityId || typeof hotelCityId !== 'string' || !hotelCityId.trim()) {
      toast({
        variant: 'error',
        description: 'Please select a hotel city first.',
      });
      return null;
    }

    const hotelCityList = (cities as Record<string, ICity[]>)?.hotelCity ?? [];
    const toList = (cities as Record<string, ICity[]>)?.to ?? [];
    const selectedCity =
      hotelCityList.find((c: ICity) => c.id === hotelCityId) ??
      toList.find((c: ICity) => c.id === hotelCityId);

    let cityName = '';
    let countryName = '';
    if (selectedCity) {
      cityName = selectedCity.label ?? '';
      countryName = selectedCity.country?.label ?? '';
    } else {
      const labelFallback = hotelCityLabel || sessionStorage.getItem('hotel_city') || '';
      const parts = labelFallback.trim().split(/\s+/);
      if (parts.length > 1) {
        const lastTwo = parts.slice(-2).join(' ').toLowerCase();
        const lastThree = parts.slice(-3).join(' ').toLowerCase();
        const multiWordCountries = [
          'united arab emirates', 'united states', 'united kingdom', 'south africa',
          'new zealand', 'sri lanka', 'costa rica', 'dominican republic', 'puerto rico',
          'el salvador', 'saudi arabia', 'united states of america',
        ];
        if (multiWordCountries.includes(lastThree)) {
          countryName = parts.slice(-3).join(' ');
          cityName = parts.slice(0, -3).join(' ');
        } else if (multiWordCountries.includes(lastTwo)) {
          countryName = parts.slice(-2).join(' ');
          cityName = parts.slice(0, -2).join(' ');
        } else {
          countryName = parts[parts.length - 1] ?? '';
          cityName = parts.slice(0, -1).join(' ');
        }
      } else {
        cityName = labelFallback;
      }
    }

    let drawerCityLabel = [cityName, countryName].filter(Boolean).join(' ');
    if (isUmrahSelected && (drawerCityLabel.toLowerCase().includes('jeddah') || drawerCityLabel.toLowerCase().includes('taif'))) {
      drawerCityLabel = 'Makkah Saudi Arabia';
    }
    const destinationPrimary = getDestinationPrimary(drawerCityLabel);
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
      ...(hotelCityId && { dest_id: hotelCityId }),
    };

    try {
      const response = await searchHotels(payload) as any[];

      setSearchedHotels(response);

      if (!response?.length || response.length <= 10) {
        setShowLoadMore(false);
      } else {
        setShowLoadMore(true);
      }

      return response;
    } catch (error: unknown) {
      console.error('Error searching hotels:', error);
      const err = error as { response?: { status?: number } };
      if (err?.response?.status !== 404) {
        toast({
          variant: 'error',
          description: 'Error searching hotels',
        });
      }
      return null;
    }
  }, [form, searchHotels, toast, t, cities, hotelCityLabel, isUmrahSelected]);


  const handleHotelSelection = useCallback((hotel: any) => {
    if (!hotel) return;

    form.setValue('servicesIncluded.hotel', {
      data: undefined,
      rooms: [],
    });

    setSelectedHotel(hotel);

    form.setValue('servicesIncluded.hotel.data', hotel.id);

    if (Array.isArray(hotel.rooms) && hotel.rooms.length > 0) {
      form.setValue('servicesIncluded.hotel.rooms', hotel.rooms);


    }
  }, [form]);


  const departureAmadeusSearch = useCallback(async () => {
    const from = form.getValues('fromCode');

    const to = form.getValues('toCode');


    const startDate = form.getValues('startDate');
    const adults = 1;
    const flight_route_type = sessionStorage.getItem('flight_route_type')
    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return;
    }

    const params = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(new Date(startDate)),
      adults: adults.toString(),
      ...(flight_route_type && { flightTransit: flight_route_type })
    };

    let waitingToast: { dismiss: () => void } | null = null;
    try {
      waitingToast = toast({
        description: 'Searching flights... This may take up to few seconds',
      });
      await getFlights(new URLSearchParams(params).toString());
      waitingToast?.dismiss();
      toast({
        variant: 'success',
        description: 'flight fetched successfully',
      });
    }
    catch (error) {
      console.error('Error fetching flights:', error);
      waitingToast?.dismiss();
      toast({
        variant: 'error',
        description: 'error fetching data',
      });
    }
  }, [form, getFlights, toast, t]);

  const returnAmadeusSearch = useCallback(async () => {
    const from = form.getValues('toCode');
    const to = form.getValues('fromCode');
    const startDate = form.getValues('endDate');
    const adults = 1;
    const flight_route_type = sessionStorage.getItem('flight_route_type')
    if (!from || !to || !startDate) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return;
    }

    const params = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: dateFormatter(new Date(startDate)),
      adults: adults.toString(),
      ...(flight_route_type && { flightTransit: flight_route_type })
    };

    let waitingToast: { dismiss: () => void } | null = null;
    try {
      waitingToast = toast({
        description: 'Searching flights... This may take up to few seconds',
      });
      await getReturnFlights(new URLSearchParams(params).toString());
      waitingToast?.dismiss();
    }
    catch (error) {
      console.error('Error fetching flights:', error);
      // Ensure the waiting toast is dismissed on error
      waitingToast?.dismiss();
      toast({
        variant: 'error',
        description: 'error fetching data',
      });
    }
  }, [form, getReturnFlights, toast, t]);

  const handleDelete = useCallback((image: string | any) => {
    // Handle both string images and image objects with filePath
    const imageToRemove = typeof image === 'string' ? image : image?.filePath;
    setImages(prevImages => prevImages.filter(img => {
      const imgSrc = typeof img === 'string' ? img : img?.filePath;
      return imgSrc !== imageToRemove;
    }));

    // Also remove from avatars if needed
    if (typeof image !== 'string' && image?.id) {
      setAvatars(prevAvatars => prevAvatars.filter(id => id !== image.id));
      setUploadedMedia(prev => prev.filter(item => item.id !== image.id))
    }


    if (image.id) {
      deleteFile(image?.id || '').then(res => {
        //console.log({ res })
      })
      toast({ variant: 'success', description: "File deleted successfully" })
    } else {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;

    }
  }, []);


  const onSubmit = useCallback(async (data: any) => {
    if (data.offerType !== 'hotelOnly' && data.fromCode === data.toCode) {
      toast({ variant: 'error', description: 'Destination cannot be same as origin' });
      return;
    }
    const start_date = new Date(data.startDate).getTime()
    const end_date = new Date(data.endDate).getTime()
    const expired_date = new Date(data.expiredDate).getTime()
    if (expired_date > start_date) {
      toast({ variant: 'error', description: "Expired date must be before start date" });
      return;
    }
    if (end_date < start_date && data.offerType !== 'flightOnly') {
      toast({ variant: 'error', description: "Start date must be before end date" });
      return;
    }
    const hasHotel = data.servicesIncluded?.hotel?.data;
    const selectedRooms = data.servicesIncluded?.hotel?.rooms || [];
    const formHotelCityId = data.hotelCity;

    // Only block submit when we have a definite mismatch: both hotel city and form city are valid IDs and they differ.
    const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;
    const isValidId = (v: unknown) => typeof v === 'string' && OBJECT_ID_REGEX.test(v.trim());
    if ((data.offerType === 'hotelOnly' || data.offerType === 'fullPackage') && hasHotel && selectedHotel && formHotelCityId && isValidId(formHotelCityId)) {
      const rawHotelCity =
        selectedHotel.cityId ??
        selectedHotel.address?.cityId ??
        (typeof selectedHotel.city === 'string' ? selectedHotel.city : selectedHotel.city?.id);
      const hotelCityId = rawHotelCity != null ? String(rawHotelCity).trim() : '';
      if (hotelCityId && isValidId(hotelCityId) && hotelCityId !== String(formHotelCityId).trim()) {
        toast({ variant: 'error', description: 'The selected hotel does not belong to the chosen hotel city. Please select a hotel in the selected city.' });
        return;
      }
    }

    if ((data.offerType === 'hotelOnly' || data.offerType === 'fullPackage') && hasHotel && selectedRooms.length === 0) {
      toast({
        variant: 'error',
        description: 'Please select at least one hotel room before proceeding.',
      });
      setSelectedHotel(null);
      return;
    }


    if (data.offerType === 'hotelOnly') {
      delete data.servicesIncluded.flights;
      if (!hasHotel) {
        toast({ variant: 'error', description: 'Hotel data is required for hotel-only offers.' });
        return;
      }
    }

    if (data.offerType === 'flightOnly') {
      delete data.servicesIncluded.hotel;
      const flights = data.servicesIncluded.flights || [];
      if (flights.length === 0) {
        toast({ variant: 'error', description: 'At least one flight is required for flight-only offers.' });
        return;
      }
      if (data.roundTrip && !flights.some((f: any) => f.flightType === 'return' || f.flightType === 'inbound')) {
        toast({ variant: 'error', description: 'Return flight is required for round trip offers.' });
        return;
      }
    }

    if (data.offerType === 'fullPackage') {
      const flights = data.servicesIncluded?.flights || [];
      if (!hasHotel) {
        toast({ variant: 'error', description: 'Hotel data is required for full-package offers.' });
        return;
      }
      if (flights.length === 0) {
        toast({ variant: 'error', description: 'At least one flight is required for full-package offers.' });
        return;
      }
      if (data.roundTrip && !flights.some((f: any) => f.flightType === 'return' || f.flightType === 'inbound')) {
        toast({ variant: 'error', description: 'Return flight is required for round trip offers.' });
        return;
      }
    }

    // Same as Requests: use legacy key `room` with full room objects including id (roomId)
    if (selectedRooms.length > 0) {
      const roomsForPayload = selectedRooms.map((r: any) => ({
        ...r,
        id: r.id ?? r.roomId,
        roomId: r.roomId ?? r.id,
      }));
      const availableRoomTypes = selectedRooms.map((room: any) => room.type || room.roomName || 'Unknown');
      const roomAvailability = selectedRooms.reduce((acc: Record<string, number>, room: any) => {
        acc[room.type || room.roomName] = room.count || 1;
        return acc;
      }, {});

      data.servicesIncluded.hotel.room = roomsForPayload;
      data.servicesIncluded.hotel.availableRoomTypes = availableRoomTypes;
      data.servicesIncluded.hotel.roomAvailability = roomAvailability;
    }

    const fromLabel = fromCityLabel || data.fromCode;
    const toLabel = toCityLabel || data.toCode;

    data.fromLabel = fromLabel;
    data.toLabel = toLabel;
    data.fromCityCode = data.fromCode;
    data.toCityCode = data.toCode;

    delete data.fromCode;
    delete data.toCode;

    if (!data?.servicesIncluded?.hotel?.data) {
      delete data?.servicesIncluded.hotel;
    }

    if (Array.isArray(data?.servicesIncluded?.flights)) {
      data.servicesIncluded.flights = data.servicesIncluded.flights.map((flight: any) => ({
        ...flight,
        id: flight?.id,
        pieces: Number(flight.pieces) || 1,
        luggage: Number(flight.luggage) || 0,
      }));
    }

    if (!buildResult.ok) {
      toast({ variant: 'error', description: buildResult.error });
      return;
    }

    const payload = buildResult.payload;

    try {
      if (process.env.NODE_ENV === 'development') {
        console.group('[CreateOffer] Payload');
        console.log(JSON.stringify(payload, null, 2));
        console.groupEnd();
      }
      setDisableCreateBtn(true);
      await createOffer.mutateAsync(payload as any);
      sessionStorage.removeItem('createOfferExtras')
      sessionStorage.removeItem('createOfferForm')
      sessionStorage.removeItem('uploadedMedia')
      sessionStorage.removeItem('cityLabels')
      sessionStorage.removeItem('from_city')
      sessionStorage.removeItem('to_city')
      router.push(`/${locale}/panel/offers`);
    } catch (error: unknown) {
      setDisableCreateBtn(false);
      if (axios.isAxiosError(error)) {
        console.error('[CreateOffer] API Error:', {
          status: error.response?.status,
          data: error.response?.data,
          payload,
        });
      } else {
        console.error('[CreateOffer] Unknown Error:', error);
      }
      const message = axios.isAxiosError(error)
        ? (error.response?.data as { message?: string } | undefined)?.message ?? error.message
        : error instanceof Error ? error.message : 'Something went wrong while creating the offer.';
      toast({
        variant: 'error',
        description: message || 'Something went wrong while creating the offer.',
      });
    }
  }, [avatars, createOffer, locale, router, toast, fromCityLabel, toCityLabel, uploadedMedia]);

  useEffect(() => {
    const subscription = form.watch((values) => {
      // Only validate fromCode equals toCode for non-hotel-only offers
      if (values.offerType !== 'hotelOnly' && values.fromCode && values.toCode && values.fromCode === values.toCode) {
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
  }, []);

  useEffect(() => {
    form.setValue(
      'images',
      uploadedMedia.filter((item) => item.type === 'image').map((i) => i.id),
      { shouldValidate: true },
    );
    form.setValue(
      'videos',
      uploadedMedia.filter((item) => item.type === 'video').map((i) => i.id),
      { shouldValidate: true },
    );
  }, [uploadedMedia, form]);

  useEffect(() => {
    if (isDepartureModalOpen) {
      departureAmadeusSearch();
    } else {
      sessionStorage.removeItem('flight_route_type')
    }
  }, [isDepartureModalOpen]);

  useEffect(() => {
    if (isReturnModalOpen) {
      returnAmadeusSearch();
    }
  }, [isReturnModalOpen]);

  useEffect(() => {
    if (isHotelModalOpen || isDepartureModalOpen || isReturnModalOpen) {
      // Disable body scroll
      document.body.style.overflow = "hidden";
    } else {
      // Re-enable body scroll
      document.body.style.overflow = "";
    }

    // Cleanup to avoid issues if the component unmounts
    return () => {
      document.body.style.overflow = "";
    };
  }, [isHotelModalOpen, isReturnModalOpen, isDepartureModalOpen]);
  const personsCountOptions = [
    { value: 1, label: 'Single' },
    { value: 2, label: 'Double' },
    { value: 3, label: 'Triple' },
    { value: 4, label: 'Quadruple' },
  ];

  const offerData = {
    fromCode: fromCodeRef.current,
    toCode: toCodeRef.current,
    endDate: form.watch("endDate"),
    startDate: form.watch("startDate"),
  }
  return (
    <div className={`rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]`}>
      <div className="pb-6 mb-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            if (errors) {


              if (errors.category && categorySectionRef.current) {
                categorySectionRef.current.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                });
              }
              //console.log('errors', errors);
              // Function to recursively extract error messages from nested objects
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


            <div className="px-6">

              {/* type of package */}
              <div className=' border-b border-[#E4E7EC] pb-4'>
                <div
                  className="my-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.package_type')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                      <SelectOption
                        form={form}
                        name="offerType"
                        label={''}
                        options={packageOptions}
                        displayValue={option => option.label}
                        valueKey="value"
                        placeholder=" "
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* persons count */}
              {(form.watch('offerType') === 'hotelOnly' || form.watch('offerType') === 'fullPackage') ? <div className='border-b border-[#E4E7EC] pb-4'>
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

              {/* agency select for admin only */}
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
                          searchable={true}
                          searchKey={'agencyName'}
                          name="agency"
                          label={t('components.table.fields.agency')}
                          options={agencies?.data || []}
                          displayValue={agency => (
                            <div className="flex items-center gap-2">
                              <img
                                src={agency?.avatar?.filePath || ''}
                                alt=""
                                className="size-8 rounded-full border"
                              />
                              <div>
                                <p className="font-medium">{agency.agencyName}</p>

                              </div>
                            </div>
                          )}
                          valueKey="id"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {/* category */}
              <div className='border-b border-[#E4E7EC] pb-4 w-full'>
                <div
                  className="text-base my-4 font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.category')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4 w-full" ref={categorySectionRef}>
                    <MultiCheckboxGroup
                      form={form}
                      name="category"
                      // label={t('components.table.fields.category')}
                      options={categories || []}
                      displayValue={(category: any) => (locale === 'ar' ? category.nameAr : category.nameEn)}
                      valueKey="id"
                    />
                  </div>
                </div>
              </div>
              {/* destination */}
              {form.watch('offerType') && (
                <div className="border-b border-[#E4E7EC] pb-4">
                  <div
                    className="my-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.travel_destination')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4 justify-start items-end">
                      {form.watch('offerType') !== 'hotelOnly' && (
                        <div className="w-full lg:w-1/4">
                          <DestinationSelect
                            form={form}
                            name="fromCode"
                            cities={cities?.from || []}
                            locale={locale}
                            getCities={(search: string) => getCities('from', search)}
                            label={t('components.table.fields.from_where')}
                            onCitySelect={(label: string) => setFromCityLabel(label)}
                            onCityObject={(city) => fromCodeRef.current = city}
                          />
                        </div>
                      )}
                      <div className={`w-full ${form.watch('offerType') === 'hotelOnly' ? 'lg:w-1/4' : 'lg:w-1/4'}`}>
                        <DestinationSelect
                          form={form}
                          name="toCode"
                          cities={
                            isUmrahSelected
                              ? umrahCities
                              : cities?.to?.filter(city => city.code !== form.watch('toCode')) || []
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
                          onCityObject={(city) => toCodeRef.current = city}
                        />

                      </div>
                      {(form.watch('offerType') === 'hotelOnly' || form.watch('offerType') === 'fullPackage') && (
                        <div className="w-full lg:w-1/4">

                          <DestinationSelect
                            form={form}
                            name="hotelCityCode"
                            idFieldName="hotelCity"
                            cities={cities?.hotelCity ?? []}
                            getCities={hotelCityGetCities}
                            locale={locale}
                            disabled={false}
                            loading={isHotelCityLoading}
                            label={t('components.table.fields.hotelCity') || 'Hotel city'}
                            onCitySelect={() => form.setValue('hotelCityAuto', false, { shouldDirty: true })} />

                          <HotelCitySelect
                            form={form}
                            cities={(cities as Record<string, ICity[]>)?.['hotelCity'] ?? []}
                            getCities={(search: string) => getCities('hotelCity', search)}
                            locale={locale}
                            loading={citiesLoading?.hotelCity ?? false}
                            label={t('components.table.fields.hotelCity') || 'Hotel city'}
                            onCitySelect={() => form.setValue('hotelCityAuto', false, { shouldDirty: true })}
                            onCityChange={() => {
                              isUserCityChangeRef.current = true;
                            }}
                            selectedCityLabel={hotelCityLabel || undefined}
                          />
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              )}

              {/* roundTrip checkbox - if offer has flight */}
              {form.watch('offerType') && (
                <>
                  {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && (
                    <div className="my-4 border-b border-[#E4E7EC] py-4 text-base font-medium leading-6 text-[#1A1A1E]">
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
                              <FormLabel className="!m-0 text-md">{t('components.table.fields.round_trip')}</FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
              {/* status of the offer refundable or non-refundable */}
              <div className="flex items-center gap-2 my-4 border-b border-[#E4E7EC] py-4">
                <div className='flex justify-start items-center gap-2'>
                  <Checkbox
                    id='isRefund'
                    checked={!!Boolean(form.watch('isRefundable'))}
                    onCheckedChange={(checked) => {
                      form.setValue('isRefundable', checked, {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      })
                    }}
                  />
                </div>
                <label htmlFor='isRefund' className="!m-0">{t('components.table.fields.is_refundable')}</label>
              </div>

              {/* travel date */}
              {form.watch('offerType') && (
                <div className=' border-b border-[#E4E7EC] pb-4'>
                  <div
                    className="my-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.travel_date')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/4">
                        <DatePickerField
                          label={t('components.table.fields.start_date')}
                          name="startDate"
                          form={form}
                          locale={locale}
                          minDate={new Date()}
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
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {/* offer expiration date/time */}
              <div className="border-b border-[#E4E7EC] pb-4 w-full lg:w-1/2">
                <div
                  onClick={() => handleExpiredDateClick()}
                  className="text-base font-medium leading-6 text-[#1A1A1E] cursor-pointer"
                >
                  {t('components.table.fields.expired_date')}
                </div>
                <DatePickerField
                  label={''}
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

              {/* offer price */}
              <div className='border-b border-[#E4E7EC] pb-4'>
                <div
                  className="my-4  text-base font-medium leading-6 text-[#1A1A1E]"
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
                        type='number'
                        locale={locale}
                        className='rtl:font-english-medium'
                      />
                    </div>
                    <div className="w-full md:w-1/4">
                      <FloatingInputField
                        label={t('components.table.fields.children_price')}
                        placeholder=" "
                        form={form}
                        type='number'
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
                        type='number'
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
                        locale={locale}
                        type="number"
                        className='rtl:font-english-medium'
                      />
                    </div>
                  </div>
                </div>
              </div>
              {/* offer name */}
              <div>
                <div
                  className="my-4  text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.offer_name')}
                </div>
                <div className="w-full border-b border-[#E4E7EC] pb-4">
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
              </div>

              {/* Note En field */}
              <div className='border-b border-[#E4E7EC] pb-4'>
                <div
                  className="my-4  text-base font-medium leading-6 text-[#1A1A1E]"
                >
                  {t('components.table.fields.note')}
                </div>
                <div className="w-full">
                  <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/2">
                      <div className="flex flex-col">
                        <textarea
                          {...form.register('note')}
                          placeholder={t('components.table.fields.note_placeholder')}
                          rows={4}
                          className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none"
                        />
                        {form.formState.errors.note && (
                          <p className="text-red-500 text-xs mt-1">
                            {form.formState.errors.note.message?.toString()}
                          </p>
                        )}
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
              {/* images & videos */}
              <div className='border-b border-[#E4E7EC] pb-4'>
                <div
                  className="my-4 text-base font-medium leading-6 text-[#1A1A1E]"
                >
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
                  images={images}
                  onUpload={uploadFile}
                  onContainerClick={handleContainerClick}
                  fileInputRef={fileInputRef}
                  loading={uploadLoading}
                  onDelete={handleDelete}
                />
              </div>


              {((form.watch('offerType') === 'hotelOnly' && form.watch('toCode')) || (form.watch('offerType') === 'fullPackage' && form.watch('fromCode') && form.watch('toCode'))) && (
                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] items-center pb-4 flex justify-between text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.hotel')}
                  </div>

                  <div className="w-full lg:w-1/2">
                    <HotelSection
                      title={t('components.table.fields.hotel')}
                      isOpen={isHotelModalOpen}
                      setIsOpen={setIsHotelModalOpen}
                      selectedHotel={selectedHotel}
                      showLoadMore={showLoadMore}
                      onHotelSelect={handleHotelSelection}
                      hotels={searchedHotels}
                      isLoading={isHotelSearchLoading}
                      handleSearch={handleSearchHotels}
                      locale={locale}
                      startDate={form.watch('startDate')}
                      endDate={form.watch('endDate')}
                      fromCity={fromCityLabel}
                      toCity={isUmrahSelected ? 'Makkah Saudi Arabia' : toCityLabel}
                      hotelCity={hotelCityLabel || undefined}
                      hotelCityId={hotelCityIdWatch || undefined}
                    />
                  </div>
                </div>
              )}

              {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && form.watch('fromCode') && form.watch('toCode') && (
                <div>
                  <div
                    className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
                  >
                    {t('components.table.fields.flight')}
                  </div>

                  <div className="w-full lg:w-1/2">
                    <FlightSection
                      offerData={offerData}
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

                    <div className="my-3 h-px w-full bg-[#497D83]"></div>

                    {form.watch('roundTrip') !== false && (
                      <FlightSection
                        offerData={offerData}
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
                </div>
              )}
            </div>


            <div className="flex items-center justify-end border-b border-[#F2F4F7] px-6  py-3">
              <Button
                type="submit"
                disabled={disableCreateBtn || isSubmitDisabledByMissingFields}
                variant="default"
                size="default"
                className="cursor-pointer!"
              >
                {t("common.buttons.create")}
              </Button>

            </div>
          </form>
        </Form>
      </div>
    </div >
  );
}