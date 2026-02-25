import { useTranslations } from 'next-intl';
import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import ReactStars from 'react-stars';
import { ChevronDown, Hotel, Lock, Search, Star, X } from 'lucide-react';
import { motion } from 'framer-motion';

import { Button } from '@/components/common/button';
import { Spinner } from '@/components/common/loading';
import { Input } from '@/components/common/input';
import HotelCardSkeleton from './HotelCardSkeleton';
import { HotelInfiniteScrollLoader } from './HotelInfiniteScrollLoader';
import { format } from 'date-fns';

/**
 * HotelDrawer Component
 *
 * Usage Notes:
 * 1. The component does NOT make any API calls when it first opens
 * 2. Initial hotels should be provided in the 'hotels' prop
 * 3. API calls are ONLY made when:
 *    - The user clicks the Search button (calls handleSearch with query and page=1)
 *    - The user scrolls to the loader or clicks Load More (calls handleSearch with query and incremented page)
 * 4. The parent component must implement handleSearch to perform the actual API calls
 * 5. The component maintains all loaded hotels until the drawer is completely closed
 * 6. When navigating back from room selection, no new API calls are made
 */
interface HotelDrawerProps {
    isOpen: boolean;
    hotelSelected?: { id: string; name: string;[key: string]: any };
    onClose: (open: boolean) => void;
    position?: 'left' | 'right';
    title?: string;
    locale: string;
    hotels: any[];
    isLoading: boolean;
    showLoadMore?: boolean;
    handleSearch?: (query?: string, page?: number, rating?: number) => void;
    onHotelSelect: (hotel: any) => void;
    startDate?: Date;
    endDate?: Date;
    /** Canonical YYYY-MM-DD from parent (SSOT) */
    checkInDateStr?: string;
    checkOutDateStr?: string;
    fromCity?: string;
    toCity?: string;
    /** Hotel city for search location and header display (RHF single source from Create Offer) */
    hotelCity?: string;
    initialShowHotelsMode?: boolean;
    dontAutoSearch?: boolean;
    /** When true, destination (To) is fixed from request and shown as read-only. */
    toCityLocked?: boolean;
}

const HotelDrawer: React.FC<HotelDrawerProps> = ({
    isOpen,
    onClose,
    showLoadMore,
    position = 'right',
    hotels,
    isLoading,
    handleSearch,
    onHotelSelect,
    locale,
    hotelSelected,
    startDate,
    endDate,
    checkInDateStr,
    checkOutDateStr,
    fromCity,
    toCity,
    hotelCity: hotelCityProp,
    // initialShowHotelsMode,
    dontAutoSearch,
    toCityLocked,
}) => {
    const [nameQuery, setNameQuery] = useState<string>('');
    const [rating, setRating] = useState<number | null>(null);
    const [isNameFilterEnabled, setIsNameFilterEnabled] = useState<boolean>(false);
    const [isRatingFilterEnabled, setIsRatingFilterEnabled] = useState<boolean>(false);

    const [selectedHotel, setSelectedHotel] = useState<any>(hotelSelected);
    const [page, setPage] = useState<number>(1);
    const [highestLoadedPage, setHighestLoadedPage] = useState<number>(1);
    const [allHotels, setAllHotels] = useState<any[]>([]);
    const [hasSearched, setHasSearched] = useState<boolean>(false);
    const [expandedFacilities, setExpandedFacilities] = useState<Record<number, boolean>>({});
    const prevIsOpenRef = useRef<boolean>(false);
    const currentSearchQueryRef = useRef<string>('');
    const isBackNavigationRef = useRef<boolean>(false);
    const hasInitialDataRef = useRef<boolean>(false);
    const didInitialRender = useRef<boolean>(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const lastPageBeforeRoomListRef = useRef<number>(1);
    const isFetchingMoreRef = useRef<boolean>(false);
    const t = useTranslations('translations');

    const [addFilterOpen, setAddFilterOpen] = useState(false);
    const [ratingDropdownOpen, setRatingDropdownOpen] = useState(false);

    const dropdownOptions = [5, 4, 3, 2, 1];

    const safeHandleSearch = (query?: string, page?: number, ratingParam?: number) => {
        if (!handleSearch) return;
        handleSearch(query, page, ratingParam);
    };

    const applyFiltersAndRefetch = (name: string, ratingVal: number | null, resetPagination = true) => {
        if (resetPagination) {
            setPage(1);
            setHighestLoadedPage(1);
            setAllHotels([]);
            currentSearchQueryRef.current = name;
            isBackNavigationRef.current = false;
        }
        setHasSearched(true);
        const q = (name || '').trim();
        const r = ratingVal != null ? ratingVal : undefined;
        safeHandleSearch(q || undefined, 1, r);
    };

    const handleRatingChange = (rating: number | undefined) => {
        setSelectedStarRating(rating);
        setPage(1);

        // If name input is visible, wait for user to press Search
        if (showSearchInput) return;

        // If only rating filter active → auto search
        if (handleSearch) {
            safeHandleSearch(searchQuery?.trim() || '', 1, rating);
            setHasSearched(true);
        }
    };

    // When hotel list is initially shown and we're coming back from room selection,
    // we want to automatically show hotels without making a new API call
    useEffect(() => {
        // Only auto-show hotels if not prevented by dontAutoSearch
        if (isOpen && isBackNavigationRef?.current && hasInitialDataRef?.current && !dontAutoSearch) {
            setHasSearched(true); // Mark as searched without making API call
        } else if (isOpen && dontAutoSearch) {
            // Force hasSearched to false when dontAutoSearch is true
            setHasSearched(false);
        }
    }, [isOpen, dontAutoSearch]);

    const resetFiltersAndFetchAll = () => {
        // close UI
        setAddFilterOpen(false);
        setRatingDropdownOpen(false);
        setNameQuery('');
        setRating(null);
        setIsNameFilterEnabled(false);
        setIsRatingFilterEnabled(false);

        // reset pagination/results so UI doesn’t show stale list
        setPage(1);
        setHighestLoadedPage(1);
        setAllHotels([]);
        setExpandedFacilities({});

        // make UI show loading/“searched” state (optional but recommended)
        setHasSearched(true);

        // reset refs so next results are treated as “fresh”
        currentSearchQueryRef.current = '';
        isBackNavigationRef.current = false;
        hasInitialDataRef.current = false;
        lastPageBeforeRoomListRef.current = 1;

        //  fetch unfiltered hotels explicitly
        if (handleSearch) {
            safeHandleSearch('', 1, undefined);
        }
    };

    /** Closes ONLY the name filter. Does not affect rating filter. */
    const closeNameFilter = () => {
        setSearchQuery('');
        setShowSearchInput(false);
        setPage(1);
        if (searchMode === 'name') setSearchMode(null);

        if (!handleSearch) return;

        // If rating still selected → refetch with rating only
        if (selectedStarRating != null) {
            safeHandleSearch('', 1, selectedStarRating);
        } else {
            // No filters → fetch by city only
            safeHandleSearch('', 1, undefined);
        }

        setHighestLoadedPage(1);
        setAllHotels([]);
        setExpandedFacilities({});
        currentSearchQueryRef.current = '';
        isBackNavigationRef.current = false;
        hasInitialDataRef.current = false;
        lastPageBeforeRoomListRef.current = 1;
        setHasSearched(true);
    };

    /** Closes ONLY the rating filter. Does not affect name filter. */
    const closeRatingFilter = () => {
        setSelectedStarRating(undefined);
        setShowRatingInput(false);
        setRatingOpen(false);
        setPage(1);
        if (searchMode === 'rating') setSearchMode(null);

        if (!handleSearch) return;

        const trimmed = searchQuery?.trim() || '';

        if (trimmed) {
            // Name still active → search by name only
            safeHandleSearch(trimmed, 1, undefined);
        } else {
            // No filters → fetch by city only
            safeHandleSearch('', 1, undefined);
        }

        setHighestLoadedPage(1);
        setAllHotels([]);
        setExpandedFacilities({});
        currentSearchQueryRef.current = trimmed;
        isBackNavigationRef.current = false;
        hasInitialDataRef.current = false;
        lastPageBeforeRoomListRef.current = 1;
        setHasSearched(true);
    };

    const prevFromCityValueRef = useRef(fromCity);
    const prevToCityValueRef = useRef(toCity);
    const prevHotelCityValueRef = useRef(hotelCity);
    const prevStartDateValueRef = useRef(startDate);
    const prevEndDateValueRef = useRef(endDate);
    const prevHotelCityValueRef = useRef(hotelCityProp);

    useEffect(() => {
        if (isOpen && prevIsOpenRef.current) {
            const fromCityChanged = fromCity !== prevFromCityValueRef.current;
            const toCityChanged = toCity !== prevToCityValueRef.current;
            const hotelCityChanged = hotelCityProp !== prevHotelCityValueRef.current;

            const startDateChanged =
                startDate &&
                prevStartDateValueRef.current &&
                new Date(startDate).getTime() !== new Date(prevStartDateValueRef.current).getTime();
            const endDateChanged =
                endDate &&
                prevEndDateValueRef.current &&
                new Date(endDate).getTime() !== new Date(prevEndDateValueRef.current).getTime();

            if (fromCityChanged || toCityChanged || hotelCityChanged || startDateChanged || endDateChanged) {
                setPage(1);
                setHighestLoadedPage(1);
                setAllHotels([]);
                setHasSearched(false);
                setNameQuery('');
                setRating(null);
                setIsNameFilterEnabled(false);
                setIsRatingFilterEnabled(false);
                setExpandedFacilities({});

                currentSearchQueryRef.current = '';
                isBackNavigationRef.current = false;
                hasInitialDataRef.current = false;
                didInitialRender.current = false;
                lastPageBeforeRoomListRef.current = 1;
            }

            prevFromCityValueRef.current = fromCity;
            prevToCityValueRef.current = toCity;
            prevHotelCityValueRef.current = hotelCity;
            prevStartDateValueRef.current = startDate;
            prevEndDateValueRef.current = endDate;
            prevHotelCityValueRef.current = hotelCityProp;
        }
    }, [isOpen, fromCity, toCity, hotelCityProp, startDate, endDate]);

    // Reset state ONLY when drawer closes completely and opens again
    // This ensures we keep state during back navigation from room selection
    useEffect(() => {
        if (prevIsOpenRef.current && !isOpen) {
            setPage(1);
            setHighestLoadedPage(1);
            setAllHotels([]);
            setNameQuery('');
            setRating(null);
            setIsNameFilterEnabled(false);
            setIsRatingFilterEnabled(false);
            setHasSearched(false);
            setExpandedFacilities({});
            currentSearchQueryRef.current = '';
            isBackNavigationRef.current = false;
            hasInitialDataRef.current = false;
            didInitialRender.current = false;
            lastPageBeforeRoomListRef.current = 1;
        } else if (!prevIsOpenRef.current && isOpen) {
            setPage(1);
            setHighestLoadedPage(1);
            setAllHotels([]);
            setNameQuery('');
            setRating(null);
            setIsNameFilterEnabled(false);
            setIsRatingFilterEnabled(false);
            setHasSearched(false);
            setExpandedFacilities({});
            currentSearchQueryRef.current = '';
            isBackNavigationRef.current = false;
            hasInitialDataRef.current = false;
            didInitialRender.current = true;
            lastPageBeforeRoomListRef.current = 1;
        }

        // Update the ref to track drawer state changes
        prevIsOpenRef.current = isOpen;
    }, [isOpen]);

    useEffect(() => {
        if (hotels?.length === 0) {
            setAllHotels([]);
            setHighestLoadedPage(1);
            hasInitialDataRef.current = false;
            return;
        }

        if (isBackNavigationRef.current && hasInitialDataRef.current && allHotels.length > 0) {
            return;
        }

        if (page === 1) {
            setAllHotels(hotels);
            setHighestLoadedPage(1);
            hasInitialDataRef.current = true;
        } else if (hotels.length > 0) {
            setAllHotels((prevHotels) => {
                const existingIds = new Set(prevHotels.map((h) => h.id));
                const newHotels = hotels.filter((h) => !existingIds.has(h.id));
                if (page > highestLoadedPage) {
                    setHighestLoadedPage(page);
                }
                hasInitialDataRef.current = true;
                return [...prevHotels, ...newHotels];
            });
        }
        // NEW: if selectedHotel exists in fetched results, replace it with the fetched object (keeps it “as if fetched”)
        if (selectedHotel?.id) {
            const found = hotels.find((h) => h.id === selectedHotel.id);
            if (found) {
                setSelectedHotel((prev: any) => ({
                    ...found,
                    ...prev,
                }));
            }
        }
    }, [hotels, page, highestLoadedPage, allHotels?.length]);

    const toggleFacilities = (index: number, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedFacilities((prev) => ({
            ...prev,
            [index]: !prev[index],
        }));
    };

    const handleSave = () => {
        if (selectedHotel) {
            // Store current page before navigating to room list
            lastPageBeforeRoomListRef.current = page;

            // Flag that we're going to room selection,
            // so when coming back we know it's a back navigation
            isBackNavigationRef.current = true;

            // Clear any UI reset flags that might interfere with room display
            hasInitialDataRef.current = true;

            // Pass the selected hotel to the parent component
            onHotelSelect(selectedHotel);

            // Don't reset state here to preserve it when user navigates back
        }
    };

    // This function is ONLY called when the search button is clicked
    const handleSearchSubmit = () => {
        if (!handleSearch) return;

        const trimmed = searchQuery?.trim() || '';

        // If name input is visible and empty → block only if rating not selected
        if (showSearchInput && !trimmed && selectedStarRating == null) {
            return;
        }

        if (trimmed !== currentSearchQueryRef.current) {
            setPage(1);
            setHighestLoadedPage(1);
            setAllHotels([]);
            currentSearchQueryRef.current = trimmed;
            isBackNavigationRef.current = false;
        }

        if (showSearchInput && trimmed) {
            const q = trimmed.toLowerCase();
            const name = (selectedHotel?.name || '').toLowerCase();
            if (selectedHotel?.id && !name.includes(q)) {
                setSelectedHotel(null);
            }
        }

        setHasSearched(true);
        safeHandleSearch(trimmed, 1, selectedStarRating ?? undefined);
    };

    const handleShowHotels = () => {
        // If we already have hotels from a back navigation, just show them
        if (isBackNavigationRef.current && hasInitialDataRef.current && allHotels.length > 0) {
            setHasSearched(true);
            return;
        }

        // Otherwise make an API call if handleSearch is available
        if (handleSearch) {
            let finalSearchQuery = (hotelCity && hotelCity.trim()) ? hotelCity.trim() : (toCity || '');

            // Only reset pagination if the search query has changed
            if (finalSearchQuery !== currentSearchQueryRef.current) {
                setPage(1);
                setHighestLoadedPage(1);

                // clear current list immediately so preselected hotel doesn't appear alone while loading
                setAllHotels([]);
                currentSearchQueryRef.current = finalSearchQuery;
                isBackNavigationRef.current = false;
            }

            // Explicitly set hasSearched when user clicks Show Hotels
            setHasSearched(true);
            safeHandleSearch(finalSearchQuery, 1);
        } else {
            // Just mark as searched without making API call
            setHasSearched(true);
        }
    };

    useEffect(() => {
        if (!isLoading) {
            isFetchingMoreRef.current = false;
        }
    }, [isLoading]);

    const handleLoadMore = useCallback(() => {
        if (!handleSearch || isFetchingMoreRef.current) return;
        isFetchingMoreRef.current = true;

        const scrollContainer = scrollContainerRef.current;
        const scrollHeight = scrollContainer?.scrollHeight ?? 0;
        const scrollTop = scrollContainer?.scrollTop ?? 0;

        const nextPage = isBackNavigationRef.current
            ? lastPageBeforeRoomListRef.current + 1
            : highestLoadedPage + 1;
        setPage(nextPage);

        const finalSearchQuery = searchQuery || '';
        safeHandleSearch(finalSearchQuery, nextPage, selectedStarRating);

        const restoreScroll = () => {
            if (scrollContainer) {
                const newScrollHeight = scrollContainer.scrollHeight;
                const scrollDiff = newScrollHeight - scrollHeight;
                scrollContainer.scrollTop = scrollTop + scrollDiff;
            }
        };
        setTimeout(restoreScroll, 100);
    }, [handleSearch, searchQuery, selectedStarRating, highestLoadedPage]);

    // Helper function to get address display string
    const getAddressString = (hotel: any) => {
        if (typeof hotel.address === 'string') return hotel.address;

        if (typeof hotel.address === 'object' && hotel.address) {
            const { city, country } = hotel.address;
            if (city && country) return `${city}, ${country}`;
            if (city) return city;
            if (country) return country;
        }

        return hotel.location || 'Address not available';
    };

    // Helper function to get star rating as a number
    const getStarRatingNumber = (rating: any): number => {
        if (typeof rating === 'number') return rating;
        if (typeof rating === 'string') {
            // Handle string number values like "3.5"
            const parsedRating = parseFloat(rating);
            if (!isNaN(parsedRating)) return parsedRating;

            // Handle word values like ONE, TWO, THREE, etc.
            switch (rating.toUpperCase()) {
                case 'ONE':
                    return 1;
                case 'TWO':
                    return 2;
                case 'THREE':
                    return 3;
                case 'FOUR':
                    return 4;
                case 'FIVE':
                    return 5;
                default:
                    return 0;
            }
        }
        return 0;
    };

    const STAR_RATING_MAP: Record<string, number> = {
        ONE: 1,
        TWO: 2,
        THREE: 3,
        FOUR: 4,
        FIVE: 5,
    };

    const matchesFilters = (hotel: any) => {
        if (!hotel) return false;

        /**
         * When handleSearch exists, search is handled by the backend.
         * Do NOT enforce local matching here.
         */
        if (isNameFilterEnabled && nameQuery.trim()) {
            const q = nameQuery.trim().toLowerCase();
            if (!(hotel.name || '').toLowerCase().includes(q)) return false;
        }

        // Apply local rating filter only when no backend search
        if (!handleSearch && selectedStarRating != null) {
            const selected = Number(selectedStarRating);
            const rating = STAR_RATING_MAP[hotel.starRating?.toUpperCase?.()] ?? 0;
            if (rating !== selected) return false;
        }

        return true;
    };

    // Deduplicate drawer results: id → code → name-city-country (first occurrence wins)
    const dedupeHotelsForDrawer = (hotelList: typeof hotels): typeof hotels => {
        const seen = new Set<string>();
        return hotelList.filter((h) => {
            const key = (h?.id ?? h?.hotelId ?? '') || (h?.code ?? '') || `${(h?.name ?? '').trim()}-${(h?.city ?? h?.address?.city ?? '').trim()}-${(h?.country ?? h?.address?.country ?? '').trim()}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    };

    // Filtered hotels based on search query only
    const filteredHotels = useMemo(() => {
        let list = handleSearch && allHotels.length > 0 ? allHotels : hotels;
        list = dedupeHotelsForDrawer(list);

        if (isNameFilterEnabled && nameQuery.trim()) {
            const query = nameQuery.trim().toLowerCase();
            list = list.filter((hotel) => (hotel.name || '').toLowerCase().includes(query));
        }

        // Apply local rating filter only when no backend search
        if (!handleSearch && selectedStarRating != null) {
            const selected = Number(selectedStarRating);
            list = list.filter((hotel) => {
                const r = STAR_RATING_MAP[hotel.starRating?.toUpperCase?.()] ?? 0;
                return r === rating;
            });
        }

        const normalizedHotelCity = hotelCity?.trim().toLowerCase();

        return list?.filter(el => {
            const city = el?.address?.city?.trim().toLowerCase();

            if (!normalizedHotelCity) return true;

            return normalizedHotelCity?.includes(city);
        });;
    }, [
        hotels,
        allHotels,
        nameQuery,
        handleSearch,
        rating,
        isNameFilterEnabled,
        isRatingFilterEnabled,
        selectedHotel,
    ]);

    useEffect(() => {
        if (!selectedHotel) return;

        // if filters are active and selected hotel doesn't match -> remove it
        const filtersActive = (isNameFilterEnabled && nameQuery.trim()) || (isRatingFilterEnabled && rating != null);
        if (filtersActive && !matchesFilters(selectedHotel)) {
            setSelectedHotel(null);
        }
    }, [isNameFilterEnabled, nameQuery, isRatingFilterEnabled, rating, selectedHotel]);

    if (!isOpen) {
        return null;
    }
    return (
        <div className="fixed inset-0 z-50 flex">
            {/* Overlay */}
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => onClose(false)} />
            {/* Drawer Content */}
            <div
                className={`fixed top-4 rounded-lg ${position === 'left' ? 'left-2' : 'right-2'
                    } w-[97%] overflow-auto bg-white shadow-lg lg:h-[95%] lg:w-[50%] xl:w-2/5`}
                onWheel={() => {
                    setAddFilterOpen(false);
                    setRatingDropdownOpen(false);
                }}
            >
                <div className="flex h-full flex-col justify-start gap-2 overflow-auto pl-5">
                    <div
                        className={`${isNameFilterEnabled ? 'h-[90vh]' : 'h-[75vh] lg:h-[100vh] 2xl:h-[95vh]'
                            } overflow-scroll p-4`}
                    >
                        <div className="mb-2 flex items-center justify-between">
                            <div className="text-lg font-medium">{t('components.table.fields.search_hotels_button')}</div>
                            <button
                                onClick={() => onClose(false)}
                                className="rounded-full p-1 hover:bg-gray-100"
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Trip info summary: left = To; right = Hotel city + Name (flex justify-between) */}
                        <div className="mb-4 rounded-lg bg-gray-50 p-4">
                            <div className="mb-4 flex justify-between gap-4">
                                {toCity && (
                                    <div>
                                        <div className="text-lg text-black flex items-center gap-1.5">
                                            {t('components.table.fields.to')}
                                            {toCityLocked && (
                                                <span className="inline-flex items-center rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-600" title="Destination from request">
                                                    <Lock size={12} className="shrink-0" aria-hidden />
                                                    <span className="sr-only">(from request)</span>
                                                </span>
                                            )}
                                        </div>
                                        <div className="font-normal capitalize text-md text-primary-400">{toCity}</div>
                                    </div>
                                )}
                                <div className="flex flex-col items-end gap-2 text-right">
                                    {hotelCityProp && (
                                        <div>
                                            <div className="text-lg text-black">{t('components.table.fields.hotelCity') || 'Hotel city'}</div>
                                            <div className="font-normal capitalize text-md text-primary-400">{hotelCityProp}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <div className="text-lg text-black">{t('components.table.fields.start_date')}</div>
                                    <div className="font-normal text-md text-gray-700">
                                        {checkInDateStr || 'Select date'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-lg text-black">{t('components.table.fields.end_date')}</div>
                                    <div className="font-normal text-md text-gray-700">
                                        {checkOutDateStr || 'Select date'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {dontAutoSearch && (
                            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50/50 py-12 px-4 text-center">
                                <p className="text-base font-medium text-gray-700">
                                    Please select a hotel city first
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    Select a hotel city in the form above to see hotels here.
                                </p>
                            </div>
                        )}

                        {/* Search and Hotel List Section */}
                        {!dontAutoSearch && (
                            <div className="">
                                {/* Row 1: Hotels title + Search icon + Search dropdown */}
                                <div className="mb-3 flex items-center justify-between gap-4">
                                    <h3 className="text-base font-medium">{t('components.table.fields.hotels')}</h3>
                                    <div className="relative">
                                        <div
                                            className="border rounded-lg px-3 py-2 bg-white cursor-pointer flex items-center gap-2 min-w-[120px]"
                                            onClick={() => setSearchModeOpen((prev) => !prev)}
                                        >
                                            <Search size={18} className="text-gray-600 shrink-0" />
                                            <span className="text-gray-700 text-sm flex-1 text-left">
                                                {searchMode === 'name'
                                                    ? t('components.table.fields.search_by_name')
                                                    : searchMode === 'rating'
                                                        ? t('components.table.fields.search_by_rating')
                                                        : t('components.table.fields.search')}
                                            </span>
                                            <ChevronDown size={16} className="text-gray-500 shrink-0" />
                                        </div>
                                        {searchModeOpen && (
                                            <div className="absolute top-full left-0 mt-1 w-[152px] bg-white shadow rounded-lg border z-50">
                                                <div
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => {
                                                        setSearchMode('name');
                                                        setSearchModeOpen(false);
                                                        setShowSearchInput(true);
                                                    }}
                                                >
                                                    {t('components.table.fields.search_by_name')}
                                                </div>
                                                <div
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => {
                                                        setSearchMode('rating');
                                                        setSearchModeOpen(false);
                                                        setShowRatingInput(true);
                                                    }}
                                                >
                                                    {t('components.table.fields.search_by_rating')}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Row 2: Search by Name / Star Rating filters - show in new row when selected */}
                                {(showSearchInput || showRatingInput) && (
                                    <div className="mb-3 flex flex-wrap gap-4 relative">
                                        {/* Search by Name filter */}
                                        {showSearchInput && (
                                            <div className={`relative min-w-[180px] ${showRatingInput ? 'flex-[6]' : 'flex-1'}`}>
                                                <div className="flex items-center justify-between mb-1">
                                                    <label className="text-sm font-medium text-gray-700">
                                                        {t('components.table.fields.search_by_name')}
                                                    </label>
                                                    <button
                                                        type="button"
                                                        onClick={closeNameFilter}
                                                        className="rounded-full p-1 hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                                                        aria-label="Close"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                                <div className="relative">
                                                    <Input
                                                        type="text"
                                                        containerClassName="w-full"
                                                        placeholder={t('components.table.fields.search_hotels')}
                                                        value={searchQuery}
                                                        onChange={(e) => setSearchQuery(e.target.value)}
                                                        className="pr-10"
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                e.preventDefault();
                                                                handleSearchSubmit();
                                                            }
                                                        }}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                        onClick={() => handleSearchSubmit()}
                                                    >
                                                        <Search size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Star Rating filter - side by side with name */}
                                        {showRatingInput && (
                                            <div className={`relative min-w-[180px] ${showSearchInput ? 'flex-[4]' : 'flex-1'}`}>
                                                <div className="flex items-center justify-between mb-1">
                                                    <label className="text-sm font-medium text-gray-700">
                                                        {t('components.table.fields.star_rating')}
                                                    </label>
                                                    <button
                                                        type="button"
                                                        onClick={closeRatingFilter}
                                                        className="rounded-full p-1 hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                                                        aria-label="Close"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                                <div
                                                    className="border rounded-lg px-3 py-2 bg-white cursor-pointer flex items-center justify-between w-full"
                                                    onClick={() => setRatingOpen((prev) => !prev)}
                                                >
                                                    <span className="text-gray-700 text-sm">
                                                        {selectedStarRating
                                                            ? `${selectedStarRating} ${t('components.table.fields.stars')}`
                                                            : t('components.table.fields.star_rating')}
                                                    </span>
                                                    <ChevronDown size={16} className="text-gray-500" />
                                                </div>
                                                {ratingOpen && (
                                                    <div className="absolute mt-1 w-full bg-white shadow rounded-lg border z-20 min-w-[180px]">
                                                        <div
                                                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                            onClick={() => {
                                                                handleRatingChange(undefined);
                                                                setRatingOpen(false);
                                                            }}
                                                        >
                                                            {t('components.table.fields.all_rating')}
                                                        </div>
                                                        {dropdownOptions.map((num) => (
                                                            <div
                                                                key={num}
                                                                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                                onClick={() => {
                                                                    handleRatingChange(num);
                                                                    setRatingOpen(false);
                                                                }}
                                                            >
                                                                <span className="flex items-center gap-1">
                                                                    {Array.from({ length: num }).map((_, i) => (
                                                                        <Star key={i} color="#fce917" fill="#fce917" size={16} />
                                                                    ))}
                                                                    {Array.from({ length: 5 - num }).map((_, i) => (
                                                                        <Star key={i} color="#b5b4a8" fill="#b5b4a8" size={16} />
                                                                    ))}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Search button - full width below filters */}
                                {(showSearchInput || showRatingInput) && (
                                    <div className="mb-4 w-full">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleSearchSubmit()}
                                            disabled={isLoading}
                                            className="w-full bg-primary-300 text-white hover:!bg-primary-200 hover:!text-white"
                                        >
                                            {t('common.buttons.search')}
                                        </Button>
                                    </div>
                                )}

                                {/* Initial Show Hotels button — hide when loading so skeleton is visible */}
                                {!showSearchInput && !showRatingInput && !filteredHotels?.length && !isLoading && (
                                    <div className="mb-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleShowHotels}
                                            className="w-full bg-primary-300 text-white hover:!bg-primary-200 hover:!text-white"
                                        >
                                            {t('components.table.fields.show_hotels')}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    ref={scrollContainerRef}
                                    className={` ${selectedHotel ? 'h-[47vh] 2xl:h-[65vh] ' : 'h-[56vh] '
                                        } ${filteredHotels?.length > 0 ? 'overflow-y-auto' : ''} [@media(min-width:2000px)]:h-[75vh]`}
                                >
                                    {filteredHotels?.length > 0 ? (
                                        <>
                                            <div className="space-y-2">
                                                {(filteredHotels || [])?.map((hotel: any, index: number) => (
                                                    <div
                                                        key={hotel.id}
                                                        className={`cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 hover:bg-[#e8f6f8] hover:border-[#5E9EA6] shadow-sm ${selectedHotel?.id === hotel.id
                                                            ? 'border-[#5E9EA6] bg-[#e8f6f8]'
                                                            : 'border-gray-200 bg-white hover:border-gray-300'
                                                            }`}
                                                        onClick={() => {
                                                            setSelectedHotel(hotel);
                                                        }}
                                                    >
                                                        <div className="flex flex-col gap-3 sm:flex-row">
                                                            <div className="mb-3 h-[180px] w-full overflow-hidden rounded-2xl sm:mb-0 sm:w-1/3  relative p-3">
                                                                <img
                                                                    src={
                                                                        hotel.image ||
                                                                        (hotel.images && hotel.images.length > 0
                                                                            ? hotel.images[0]
                                                                            : '/images/placeholder-hotel.jpg')
                                                                    }
                                                                    alt={hotel.name}
                                                                    className="h-full w-full object-cover rounded-lg"
                                                                    onError={(e) => {
                                                                        e.currentTarget.src = '/images/placeholder-hotel.jpg';
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="flex-1 p-3 sm:p-0">
                                                                <div className="flex flex-col justify-start items-start gap-2 p-3">
                                                                    <h4 className="text-sm font-medium text-[#1A1A1E]">{hotel.name}</h4>

                                                                    <div className="flex items-center gap-2">
                                                                        <span className="rounded-full bg-[#F0F9FA] px-2 text-xs text-[#5E9EA6]">
                                                                            {getAddressString(hotel)}
                                                                        </span>
                                                                    </div>

                                {(isLoading && filteredHotels?.length === 0) ? (
                                    <div className="flex h-[55vh] 2xl:h-[75vh] w-full flex-col overflow-hidden">
                                        <div className="space-y-3 overflow-y-auto pr-1 w-full">
                                            {Array.from({ length: 8 }).map((_, i) => (
                                                <HotelCardSkeleton key={i} />
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        ref={scrollContainerRef}
                                        className={` ${selectedHotel ? 'h-[47vh] 2xl:h-[65vh] ' : 'h-[56vh] '
                                            } ${filteredHotels?.length > 0 ? 'overflow-y-auto' : ''} [@media(min-width:2000px)]:h-[75vh]`}
                                    >
                                        {filteredHotels?.length > 0 ? (
                                            <>
                                                <div className="space-y-1">
                                                    {(filteredHotels || [])?.map((hotel: any, index: number) => (
                                                        <motion.div
                                                            key={hotel.id ?? hotel.hotelId ?? `${hotel.name}-${index}`}
                                                            initial={{ opacity: 0, y: 12 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{
                                                                duration: 0.35,
                                                                ease: 'easeOut',
                                                                delay: Math.min(index * 0.04, 0.4),
                                                            }}
                                                            className={`cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 ${selectedHotel?.id === hotel.id
                                                                ? 'border-[#5E9EA6] bg-[#e8f6f8] shadow-lg'
                                                                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                                                                }`}
                                                            onClick={() => {
                                                                setSelectedHotel(hotel);
                                                            }}
                                                        >
                                                            <div className="flex flex-col gap-3 sm:flex-row">
                                                                <div className="mb-3 h-[180px] w-full overflow-hidden rounded-2xl sm:mb-0 sm:w-1/3  relative p-3">
                                                                    <img
                                                                        src={
                                                                            hotel.image ||
                                                                            (hotel.images && hotel.images.length > 0
                                                                                ? hotel.images[0]
                                                                                : '/images/placeholder-hotel.jpg')
                                                                        }
                                                                        alt={hotel.name}
                                                                        className="h-full w-full object-cover rounded-lg"
                                                                    />
                                                                </div>
                                                                <div className="flex-1 p-3 sm:p-0">
                                                                    <div className="flex flex-col justify-start items-start gap-2 p-3">
                                                                        <h4 className="text-sm font-medium text-[#1A1A1E]">{hotel.name}</h4>

                                                                        <div className="flex items-center gap-2">
                                                                            <span className="rounded-full bg-[#F0F9FA] px-2 text-xs text-[#5E9EA6]">
                                                                                {getAddressString(hotel)}
                                                                            </span>
                                                                        </div>

                                                                        <div className="flex items-center gap-2">
                                                                            <ReactStars
                                                                                count={5}
                                                                                value={getStarRatingNumber(hotel.starRating)}
                                                                                size={16}
                                                                                color1="#b5b4b4"
                                                                                color2="#F3B81F"
                                                                                edit={false}
                                                                            />
                                                                            <div className="text-sm text-gray-600">
                                                                                {hotel.reviewScore ? `${hotel.reviewScore}/10` : ''}
                                                                                {hotel.reviewCount ? ` (${hotel.reviewCount})` : ''}
                                                                            </div>
                                                                        </div>

                                                                        {((hotel.facilities && hotel.facilities.length > 0) ||
                                                                            (hotel.amenities && hotel.amenities.length > 0)) && (
                                                                                <div className="">
                                                                                    <div className="flex flex-wrap gap-1">
                                                                                        {(expandedFacilities[index]
                                                                                            ? [...(hotel.amenities || []), ...(hotel.facilities || [])]
                                                                                            : [...(hotel.amenities || []), ...(hotel.facilities || [])].slice(0, 3)
                                                                                        ).map((item, facilityIndex) => (
                                                                                            <span
                                                                                                key={facilityIndex}
                                                                                                className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                                                            >
                                                                                                {item}
                                                                                            </span>
                                                                                        ))}
                                                                                    </div>
                                                                                    {[...(hotel.amenities || []), ...(hotel.facilities || [])].length > 3 && (
                                                                                        <button
                                                                                            onClick={(e) => toggleFacilities(index, e)}
                                                                                            type="button"
                                                                                            className="mt-2 text-xs font-medium text-[#5E9EA6] hover:underline"
                                                                                        >
                                                                                            {expandedFacilities[index]
                                                                                                ? t('components.table.fields.show_less')
                                                                                                : ` ${t('components.table.fields.see_all')} ${[...(hotel.amenities || []), ...(hotel.facilities || [])].length
                                                                                                } ${t('components.table.fields.items')}`}
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    ))}
                                                </div>

                                                {/* Infinite Scroll Loader */}
                                                {handleSearch && (
                                                    <HotelInfiniteScrollLoader
                                                        onLoadMore={handleLoadMore}
                                                        isLoading={isLoading && filteredHotels.length > 0}
                                                        hasMore={!!showLoadMore}
                                                        loadingLabel={t('components.table.fields.loading_new_hotels')}
                                                        retryLabel={t('components.table.fields.try_again')}
                                                        rootRef={scrollContainerRef}
                                                        rootMargin="200px"
                                                        minItemsToShow={8}
                                                        itemCount={filteredHotels?.length ?? 0}
                                                        className="my-3"
                                                    />
                                                )}
                                            </>
                                        ) : (
                                            <div className="flex h-[60vh] items-center justify-center text-center">
                                                <div className="text-lg font-medium text-gray-600 flex flex-col justify-center items-center gap-3">
                                                    <Hotel size={50} />
                                                    {hasSearched
                                                        ? t('components.table.fields.no_hotels_found')
                                                        : t('components.table.fields.search_or_click_show_hotels')}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {selectedHotel && !isLoading && !dontAutoSearch && (
                        <div className="h-fit bg-white p-3">
                            <Button type="button" className="w-full relative z-60" size="xl" onClick={handleSave}>
                                {t('common.buttons.countinue')}
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HotelDrawer;
