'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/button';
import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import ImageUploadSection from '@/components/common/imageUploadSection';
import MultiCheckboxGroup from '@/components/common/MultiCheckboxGroup';
import SelectOption from '@/components/common/selectOption';
import { useAgencies } from '@/components/hooks/agencies';
import { useCities } from '@/components/hooks/cities/useCities';
import { toast } from '@/components/hooks/common/use-toast';
import { useFlights } from '@/components/hooks/flights/useFlights';
import { useOffer } from '@/components/hooks/offers/useOffer';
import { useUpdateOffer } from '@/components/hooks/offers/useUpdateOffer';
import AmadeusFlightDrawer from '@/components/offers/AmadeusFlightDrawer';
import DestinationSelect from '@/components/offers/DestinationSelect';
import FlightSection from '@/components/offers/FlightSection';
import AmadeusAirlineCard from '@/components/unauth/common/AmadeusAirlineCard';
import { formatDateToLocalISOString } from '@/utils/dateUtils';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { useHotelSearchBooking } from '@/components/hooks/hotels/useHotelSearchBooking';
import { useOfferFormConditions } from '@/components/hooks/offers/useOfferFormConditions';
import HotelSection from '@/components/offers/HotelSection';
import { dateFormatter, dateFormatterUTC } from '@/utils/date';
import { arabicRegex, isEqual, normalizeOfferForCompare, toLocalDatetime } from '@/utils/Helpers';
import { Checkbox } from '../common/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel } from '../common/form';
import { useCategories } from '../hooks/categories/useCategories';
import { useFileUpload } from '../hooks/files/useUpload';
import { Departure, Edit, Return } from '../icons';
import { ICity } from '@/apis/cities';
import FlightDetails from '../unauth/common/FlightDetails';



interface EditOfferFormProps {
  offerId: string;
  locale: string;
}

const MAX_FILE_SIZE_MB = 2;

export default function EditOfferForm({ offerId, locale }: EditOfferFormProps) {
  const { data: offer } = useOffer(offerId);
  const { mutateAsync: updateOffer, isPending: isUpdatingOffer } = useUpdateOffer();
  const router = useRouter();
  const { data: agencies } = useAgencies({ all: true });
  const { getCategories, categories } = useCategories();
  const { cities, getCities } = useCities();

  const { loading: flightLoading, flights: amadeusFlights, getFlights, updateFlight, addFlight } = useFlights();
  const { loading: returnFlightLoading, returnFlights: amadeusReturnFlights, getReturnFlights } = useFlights();

  const { loading: uploadLoading, uploadSingle, deleteFile } = useFileUpload();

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

  // Comprehensive loading state for submit button
  const isFormSubmitting = isUpdatingOffer || uploadLoading || flightLoading || returnFlightLoading || isHotelSearchLoading;

  const packageOptions = useMemo(() => [
    { value: 'fullPackage', label: t('components.table.fields.full_package') },
    { value: 'flightOnly', label: t('components.table.fields.only_flight') },
    { value: 'hotelOnly', label: t('components.table.fields.only_hotel') },
  ], [t]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const didSearchRef = useRef({
    from: false,
    to: false
  });

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema(t, role)),
    defaultValues: {
      name: "",
      nameAr: "",
      price: {
        adult: undefined,
        children: undefined,
        infant: undefined,
      },
      quantity: undefined,
      status: undefined,
      from: undefined,
      to: undefined,
      fromCode: undefined,
      toCode: undefined,
      roundTrip: false,
      startDate: undefined,
      endDate: undefined,
      notes: "",
      notesAr: "",
      agency: undefined,
      category: [],
      images: [],
      offerType: undefined,
      servicesIncluded: {
        flights: [],
        hotel: {
          data: undefined,
          room: undefined
        },
      },
    },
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

      const uploadedFiles: {
        filePath: string;
        id?: string;
        type: 'image' | 'video';
        uploading?: boolean;
        error?: boolean;
      }[] = [];

      for (const file of Array.from(files)) {
        const fileSizeMB = file.size / (1024 * 1024);

        if (fileSizeMB > MAX_FILE_SIZE_MB) {
          toast({
            variant: 'error',
            description: `File "${file.name}" exceeds ${MAX_FILE_SIZE_MB}MB.`,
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

        const localUrl = URL.createObjectURL(file);
        const fileType: 'image' | 'video' = file.type.startsWith('video')
          ? 'video'
          : 'image';

        //  Show preview immediately
        const tempFile = {
          filePath: localUrl,
          type: fileType,
          uploading: true,
        };
        setImages((prev) => [...prev, tempFile]);

        // Then upload in background
        try {
          const formData = new FormData();
          formData.append('file', file);

          const respFile = await uploadSingle(formData);


          //console.log({ respFile })
          if (respFile?.id) {
            uploadedFiles.push({
              filePath: localUrl,
              id: respFile?.id,
              type: fileType,
              uploading: false,
            });

            setUploadedMedia(prev => [
              ...prev,
              {
                filePath: localUrl || respFile?.filePath || respFile?.path,
                id: respFile?.id,
                type: fileType,
                uploading: false,
              },
            ]);
            setAvatars((prev) => [...prev, respFile?.id]);
          }
        } catch (err) {
          console.error('Upload failed:', err);
          toast({
            variant: 'error',
            description: `Failed to upload "${file.name}". Please try again.`,
          });

          // Mark the temporary file as failed
          setImages((prev) =>
            prev.map((img) =>
              // Guard against string entries in the images array before accessing filePath
              (typeof img === 'object' && img !== null && 'filePath' in img && img.filePath === localUrl)
                ? { ...img, error: true, uploading: false }
                : img
            )
          );
        }
      }

      // Replace temporary uploading items with their uploaded versions
      if (uploadedFiles.length > 0) {
        setImages((prev) =>
          prev.map((img) => {
            const imgPath =
              typeof img === 'string'
                ? img
                : (img && typeof img === 'object' && 'filePath' in img)
                  ? img.filePath
                  : undefined;
            const uploaded = uploadedFiles.find((u) => u.filePath === imgPath);
            return uploaded ? uploaded : img;
          })
        );
      }
    },
    [toast, uploadSingle],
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
        startDate: offer.startDate,
        endDate: offer.endDate,
        expiredDate: offer.expiredDate,
        offerType: offer.offerType,
        roundTrip: offer.roundTrip,
        category: Array.isArray(offer.category)
          ? offer.category.map((c: any) => c.id)
          : [],
        servicesIncluded: {
          flights: (offer.servicesIncluded?.flights || []).map((f: any) => f.id),
          hotel: {
            data: offer.servicesIncluded?.hotel?.data?.id,
            room: offer.servicesIncluded?.hotel?.room || [],
          },
        },
      };
    }
  }, [offer]);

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
    id: "675024a1e9d329e9ee301f27",
    code: 'JED',
    label: 'Jeddah',
    countryCode: 'SA',
  };

  useEffect(() => {
    if (!isUmrahSelected) return;
    if (!cities || cities?.to?.length === 0) return;

    const selectedToCity =
      cities?.to?.find((c: ICity) => c.code === JEDDAH_CITY.code) ?? JEDDAH_CITY;

    form.setValue('to', selectedToCity.id);
    form.setValue('toCode', JEDDAH_CITY.code);
    setToCityLabel(JEDDAH_CITY.label);

    form.setValue('servicesIncluded.flights', []);
    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);
  }, [isUmrahSelected, cities]);
  const handleSearchHotels = useCallback(async (searchQuery?: string, page: number = 1, rating?: number) => {

    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');
    const toCity = form.watch('toCode');

    if (!startDate || !endDate) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return null;
    }

    if (!toCity) {
      toast({
        variant: 'error',
        description: t('validationMessages.please_fill_all_fields'),
      });
      return null;
    }

    // Get city and country information
    const cityLabel = toCityLabel || toCity;

    // Find the selected city from cities data to get country information
    const selectedCity = cities?.to?.find(city => city.id === toCity) ||
      cities?.from?.find(city => city.id === toCity);

    let cityName = "";
    let countryName = "";

    if (selectedCity) {
      cityName = selectedCity.label || "";
      countryName = selectedCity.country?.label || "";
    } else {
      const parts = cityLabel.split(" ");
      //console.log({ parts })
      if (parts.length > 1) {
        const lastTwoWords = parts.slice(-2).join(" ").toLowerCase();
        const lastThreeWords = parts.slice(-3).join(" ").toLowerCase();

        const multiWordCountries = [
          "united arab emirates",
          "united states",
          "united kingdom",
          "south africa",
          "new zealand",
          "sri lanka",
          "costa rica",
          "dominican republic",
          "puerto rico",
          "el salvador",
          "saudi arabia",
          "united states of america"
        ];

        if (multiWordCountries.includes(lastThreeWords)) {
          countryName = parts.slice(-3).join(" ");
          cityName = parts.slice(0, -3).join(" ");
        } else if (multiWordCountries.includes(lastTwoWords)) {
          countryName = parts.slice(-2).join(" ");
          cityName = parts.slice(0, -2).join(" ");
        } else {
          countryName = parts[parts.length - 1] ?? "";
          cityName = parts.slice(0, -1).join(" ");
        }
      } else {
        cityName = cityLabel;
      }
    }

    // ---- FIXED FINAL SEARCH QUERY ----
    let finalSearchQuery = "";
    //console.log({ isUmrahSelected })
    //  FORCE MAKKAH FOR UMRAH
    if (isUmrahSelected) {
      cityName = 'Makkah';
      countryName = 'Saudi Arabia';
    }
    if (searchQuery && searchQuery.trim().length > 0) {
      const trimmed = searchQuery.trim();
      finalSearchQuery = `${trimmed} - ${cityName}`;

    } else {
      // No searchQuery → default format
      finalSearchQuery = `${cityName} ${countryName}`;
    }
    if (finalSearchQuery.includes('kuwait city kuwait') || finalSearchQuery.includes('kuwait city - kuwait')) {
      finalSearchQuery = 'kuwait'
    }
    if ((finalSearchQuery.includes("jeddah saudi arabia - Makkah") || (finalSearchQuery.includes("jeddah saudi arabia") || finalSearchQuery.includes("Jeddah - Makkah")) && isUmrahSelected)) {
      finalSearchQuery = "Makkah Saudi Arabia"
    }

    //console.log({ cityName, countryName, finalSearchQuery });

    const ratings: Record<number, string> = {
      1: 'ONE',
      2: "TWO",
      3: "THREE",
      4: "FOUR",
      5: "FIVE"
    };

    const payload = {
      searchQuery: finalSearchQuery,
      arrival_date: dateFormatterUTC(new Date(startDate)),
      departure_date: dateFormatterUTC(new Date(endDate)),
      page,
      ...(rating && { star_ratings: [ratings[rating]] }),
      ...(selectedCity && { dest_id: selectedCity?.id })
    };

    try {
      const response = await searchHotels(payload) as any[];

      let hotelsData = [];
      if (response && typeof response === 'object') {
        if ('data' in response && Array.isArray(response.data)) {
          hotelsData = response.data;
        } else if (!Array.isArray(response)) {
          hotelsData = [response];
        } else {
          hotelsData = response;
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

  }, [form, searchHotels, toast, t, toCityLabel, cities, isUmrahSelected]);


  const handleContainerClick = () => {
    fileInputRef.current?.click();
  };


  const handleDelete = useCallback((image: string | any) => {
    // Handle both string images and image objects with filePath
    const imageToRemove = typeof image === 'string' ? image : image?.filePath;
    setImages(prevImages => prevImages.filter(img => {
      const imgSrc = typeof img === 'string' ? img : img?.filePath;
      return imgSrc !== imageToRemove;
    }));
    setVideos(prevVideos => prevVideos.filter(vid => {
      const vidSrc = typeof vid === 'string' ? vid : vid?.filePath;
      return vidSrc !== imageToRemove;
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
    }
  }, []);


  useEffect(() => {
    if (offer) {
      const currentFlights = offer?.servicesIncluded?.flights || [];
      const hasReturnFlight =
        Array.isArray(currentFlights) &&
        currentFlights.some(
          (f: any) => f && (f.flightType === 'inbound' || f.flightType === 'return'),
        );

      //  Set selected hotel (if exists)
      if (offer?.servicesIncluded?.hotel?.data && !selectedHotel) {
        setSelectedHotel({
          ...offer.servicesIncluded.hotel.data,
          rooms: offer.servicesIncluded.hotel.room?.length ? offer.servicesIncluded.hotel.room : offer.servicesIncluded.hotel.rooms,
        });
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

      //  Reset form with updated offer data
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
        to: offer?.to?.id,
        fromCode: offer?.from?.code,
        toCode: offer?.to?.code,
        images: offer?.images || [],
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
          hotel: {
            data:
              offer?.servicesIncluded?.hotel?.data?.id ||
              (typeof offer?.servicesIncluded?.hotel?.data === 'string'
                ? offer.servicesIncluded.hotel.data
                : undefined),
            room: (offer?.servicesIncluded?.hotel?.room?.length || 0) > 0 ? offer?.servicesIncluded?.hotel?.room : offer?.servicesIncluded?.hotel?.rooms,
            availableRoomTypes: offer?.servicesIncluded.hotel?.availableRoomTypes || [],
            roomAvailability: offer?.servicesIncluded.hotel?.roomAvailability
          },
        },
      });
      setImages(offer?.images || [])
      //  Keep previous values for change tracking
      previousHotelValuesRef.current = {
        toCode: offer?.to?.code || '',
        startDate: offer?.startDate || null,
        endDate: offer?.endDate || null,
      };

      previousValuesRef.current = {
        toCode: offer?.to?.code,
        originalToCode: offer?.to?.code,
        offerType: offer?.offerType,
      };

      //  Update city labels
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
        const toCityLabel = locale === 'ar' ? offer.to.labelAr : offer.to.label;
        const toCountryLabel =
          locale === 'ar' ? offer.to.country?.labelAr : offer.to.country?.label;
        setToCityLabel(`${toCityLabel} ${toCountryLabel}`);
        sessionStorage.setItem('to_city', `${toCityLabel} ${toCountryLabel}`)
      }

      //  Load images
      if (offer?.images) setImages(offer.images);
      if (offer?.videos) setVideos(offer.videos);
      if (offer?.imagesId) setImagesId(offer.imagesId);
    }
  }, [offer, form, locale, getCities]);
  //check effect of offertype on fromCode value
  useEffect(() => {
    if (form.watch("offerType") && (!form.watch("fromCode") || !form.watch("from"))) {
      form.setValue('fromCode', offer?.from?.code)
      form.setValue('from', offer?.from?.id)
    }

  }, [form.watch("offerType")]);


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
    const to = form.getValues('toCode');
    const startDate = form.getValues('startDate');
    const endDate = form.getValues('endDate');
    const offerType = form.getValues('offerType');
    const adults = 1;

    // For hotel-only offers, we don't need fromCode
    if (offerType === 'hotelOnly') {
      if (!to || !startDate) {
        toast({ variant: 'error', description: 'Please fill all required fields.' });
        return;
      }
    } else {
      if (!from || !to || !startDate) {
        toast({ variant: 'error', description: 'Please fill all fields.' });
        return;
      }
    }

    const flight_route_type = sessionStorage.getItem('flight_route_type')
    let params: any = {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: formatDateToLocalISOString(startDate instanceof Date ? startDate : new Date(startDate)),
      adults: adults?.toString(),
      ...(flight_route_type && { flightTransit: flight_route_type })
    };

    if (flightType === "inbound") {
      params = {
        originLocationCode: to,
        destinationLocationCode: from,
        departureDate: formatDateToLocalISOString(endDate instanceof Date ? endDate : new Date(endDate || '')),
        adults: adults?.toString(),
        ...(flight_route_type && { flightTransit: flight_route_type })
      };
    }
    //console.log('Calling Amadeus API with params:', params);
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
  // const departureAmadeusSearch = useCallback(async () => {
  //   const from = form.getValues('fromCode');
  //   const to = form.getValues('toCode');
  //   const startDate = form.getValues('startDate');
  //   const offerType = form.getValues('offerType');
  //   const adults = 1;

  //   // For hotel-only offers, we don't need fromCode
  //   if (offerType === 'hotelOnly') {
  //     if (!to || !startDate) {
  //       toast({
  //         variant: 'error',
  //         description: t('validationMessages.please_fill_all_fields'),
  //       });
  //       return;
  //     }
  //   } else {
  //     if (!from || !to || !startDate) {
  //       toast({
  //         variant: 'error',
  //         description: t('validationMessages.please_fill_all_fields'),
  //       });
  //       return;
  //     }
  //   }
  //   const flight_route_type = sessionStorage.getItem('flight_route_type')
  //   const params = {
  //     originLocationCode: from || '',
  //     destinationLocationCode: to,
  //     departureDate: formatDateToLocalISOString(startDate instanceof Date ? startDate : new Date(startDate)),
  //     adults: adults.toString(),
  //     ...(flight_route_type && { flightTransit: flight_route_type })
  //   };

  //   let waitingToast: { dismiss: () => void } | null = null;
  //   try {
  //     waitingToast = toast({
  //       description: 'Searching flights... This may take up to few seconds.',
  //     });
  //     await getFlights(new URLSearchParams(params).toString());
  //     waitingToast?.dismiss();
  //     toast({
  //       variant: 'success',
  //       description: 'flight fetched successfully',
  //     });
  //   }
  //   catch (error) {
  //     console.error('Error fetching flights:', error);
  //     waitingToast?.dismiss();
  //     toast({
  //       variant: 'error',
  //       description: 'error fetching data',
  //     });
  //   }
  // }, []);

  // const returnAmadeusSearch = useCallback(async () => {

  //   const from = form.getValues('toCode');
  //   const to = form.getValues('fromCode');
  //   const startDate = form.getValues('endDate');
  //   const adults = 1;

  //   if (!from || !to || !startDate) {
  //     toast({
  //       variant: 'error',
  //       description: t('validationMessages.please_fill_all_fields'),
  //     });
  //     return;
  //   }
  //   const flight_route_type = sessionStorage.getItem('flight_route_type')
  //   const params = {
  //     originLocationCode: from,
  //     destinationLocationCode: to,
  //     departureDate: formatDateToLocalISOString(startDate instanceof Date ? startDate : new Date(startDate)),
  //     adults: adults.toString(),
  //     ...(flight_route_type && { flightTransit: flight_route_type })
  //   };

  //   let waitingToast: { dismiss: () => void } | null = null;
  //   try {
  //     waitingToast = toast({
  //       description: 'Searching flights... This may take up to few seconds.',
  //     });
  //     await getReturnFlights(new URLSearchParams(params).toString());
  //     waitingToast?.dismiss();
  //     console.log({ amadeusReturnFlights })
  //   }
  //   catch (error) {
  //     console.error('Error fetching flights:', error);
  //     waitingToast?.dismiss();
  //     toast({
  //       variant: 'error',
  //       description: 'error fetching data',
  //     });
  //   }
  // }, []);

  const previousHotelValuesRef = useRef({
    toCode: offer?.to?.code || '',
    startDate: offer?.startDate || null,
    endDate: offer?.endDate || null
  });

  const previousValuesRef = useRef({
    toCode: offer?.to?.code,
    originalToCode: offer?.to?.code,
    offerType: offer?.offerType,
  });

  const [hotelSelectionReset, setHotelSelectionReset] = useState(false);

  useEffect(() => {
    if (isHotelModalOpen && hotelSelectionReset) {
      setHotelSelectionReset(false);

      const toCity = toCityLabel;
      if (toCity) {
        handleSearchHotels(toCity);
      }
    }
  }, [isHotelModalOpen, hotelSelectionReset]);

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

  useEffect(() => {
    if (isHotelModalOpen && (hotelSelectionReset || searchedHotels.length === 0)) {
      const start = form.watch('startDate');
      const end = form.watch('endDate');
      if (!start || !end) return;
      const searchId = `${toCityLabel}_${formatDateToLocalISOString(start instanceof Date ? start : new Date(start))}_${formatDateToLocalISOString(end instanceof Date ? end : new Date(end))}`;

      if (searchIdRef.current !== searchId) {
        searchIdRef.current = searchId;
        //console.log('Triggering hotel search with ID:', searchId);

        const timer = setTimeout(() => {
          const toCity = toCityLabel;
          if (toCity) {
            handleSearchHotels(toCity);
            setHotelSelectionReset(false);
          }
        }, 300);

        return () => clearTimeout(timer);
      } else {
        //console.log('Skipping duplicate hotel search, ID:', searchId);
      }
    }

    return () => { };
  }, [isHotelModalOpen, hotelSelectionReset, searchedHotels.length, form, handleSearchHotels]);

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

    const aNormalized = normalizeOfferForCompare({
      ...currentData,
      servicesIncluded: undefined,
    });

    const bNormalized = normalizeOfferForCompare({
      ...originalOfferRef.current,
      servicesIncluded: undefined,
    });

    const mainDataChanged = !isEqual(aNormalized, bNormalized);
    if (!mainDataChanged && !flightsChanged && !hotelChanged) {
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
    // Ensure we only include valid flights with IDs
    let flightIds = servicesIncluded?.flights
      ?.filter((f: any) => f && f.id)
      ?.map((f: any) => f.id) || [];

    //  NEW: If one-way (roundTrip === false), keep ONLY the departure flight
    if (data.offerType === "flightOnly" || data.offerType === "fullPackage") {
      if (data.roundTrip === false) {
        const departure = servicesIncluded.flights.find(
          (f: any) => f?.flightType === "departure"
        );

        flightIds = departure?.id ? [departure.id] : []; // ensure length = 1
      }
    }

    const updatedServicesIncluded = {
      ...servicesIncluded,
      flights: flightIds,
    };

    if (offerType === "fullPackage" || offerType === "hotelOnly") {

      data.servicesIncluded.hotel.room = selectedHotel?.rooms || selectedHotel?.room
    }
    if (uploadedMedia?.filter(Item => Item.type == 'image').length > 0) {

      data.images = [...(data?.images.map((item: any) => item.id) || []), ...uploadedMedia.filter(Item => Item.type == 'image').map(item => item.id)]
    } else {
      data.images = offer?.images.map((item: any) => item.id) ?? []
    }
    if (uploadedMedia?.filter(Item => Item.type == 'video').length > 0) {

      data.videos = [...(data?.videos?.map((item: any) => item.id) || []), ...uploadedMedia.filter(Item => Item.type == 'video').map(item => item.id)]
    } else {
      data.videos = offer?.videos.map((item: any) => item.id) ?? []
    }

    //console.log({ uploadedMedia })
    //console.log('data===>', data);
    const { ...rest } = {
      ...data,
      personsCount: +data?.personsCount || 0,
      servicesIncluded: updatedServicesIncluded,
    };

    // Normalize categories to array of string IDs (guard against any objects)
    if (Array.isArray(rest.categories)) {
      rest.categories = rest.categories
        .map((c: any) => (typeof c === 'object' && c !== null) ? String(c.id ?? '') : String(c))
        .filter((c: string) => c);
    } else {
      rest.categories = [];
    }

    // Format dates to YYYY-MM-DD format
    if (rest.startDate) {
      rest.startDate = dateFormatter(rest.startDate instanceof Date ? rest.startDate : new Date(rest.startDate));
    }
    if (rest.endDate) {
      rest.endDate = dateFormatter(rest.endDate instanceof Date ? rest.endDate : new Date(rest.endDate));
    }

    const payload = {
      ...rest,
    };
    await updateOffer({ id: offer?.id, data: payload });
    sessionStorage.removeItem('from_city')
    sessionStorage.removeItem('to_city')
    router.push(`/${locale}/panel/offers/${offerId}`);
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
    return <div>Loading...</div>;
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
                  className='rtl:font-["GOTHAM"]'
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.children_price')}
                  placeholder=" "
                  form={form}
                  name="price.children"
                  locale={locale}
                  className='rtl:font-["GOTHAM"]'
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.infant_price')}
                  placeholder=" "
                  form={form}
                  name="price.infant"
                  locale={locale}
                  className='rtl:font-["GOTHAM"]'
                />
              </div>
              <div className="w-full md:w-1/4">
                <FloatingInputField
                  label={t('components.table.fields.quantity')}
                  placeholder=" "
                  form={form}
                  name="quantity"
                  type="number"
                  className='rtl:font-["GOTHAM"]'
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
                      placeholder={t('components.table.fields.note_ar_placeholder')}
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
                  />
                </div>
              )}
              <div className={`w-full ${form.watch('offerType') === 'hotelOnly' ? 'lg:w-1/4' : 'lg:w-1/4'}`}>
                <DestinationSelect
                  disabled={isUmrahSelected}
                  form={form}
                  name="toCode"
                  cities={cities?.to?.filter(city => city.id !== form.watch('fromCode')) || []}
                  locale={locale}
                  getCities={(search: string) => getCities('to', search)}
                  label={form.watch('offerType') === 'hotelOnly' ? t('components.table.fields.destination') : t('components.table.fields.to_where')}
                  onCitySelect={(label: string) => setToCityLabel(label)}
                />
              </div>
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

          <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
              {t('components.table.fields.images')}
            </div>
            <div className="mb-4  w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              Formats: PNG, JPG, JPEG • Max size: 2MB
            </div>
            <ImageUploadSection
              images={[...images, ...videos]}
              loading={uploadLoading}
              onUpload={uploadFile}
              onContainerClick={handleContainerClick}
              fileInputRef={fileInputRef}
              onDelete={handleDelete}
            />
          </div>



          {((form.watch('offerType') === 'hotelOnly' && (form.watch('toCode') || selectedHotel)) || (form.watch('offerType') === 'fullPackage' && form.watch('fromCode') && form.watch('toCode'))) && (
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
                  startDate={form.watch('startDate')}
                  endDate={form.watch('endDate')}
                  fromCity={fromCityLabel || cities?.from?.find(c => c.code === form.watch('fromCode'))?.label || offer?.from?.label}
                  toCity={toCityLabel || cities?.to?.find(c => c.code === form.watch('toCode'))?.label || offer?.to?.label}
                />
              </div>
            </div>
          )}

          {(form.watch('offerType') === 'flightOnly' || form.watch('offerType') === 'fullPackage') && form.watch('fromCode') && form.watch('toCode') && (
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
                      <Edit borderColor="#F04438" />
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
                //console.log('Form has validation errors!', form);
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