import { useTranslations } from 'next-intl';
import React, { useMemo, useState, useEffect } from 'react';
import ReactStars from 'react-stars';
import { Search, X } from 'lucide-react';

import { Button } from '@/components/common/button';
import { Spinner } from '@/components/common/loading';
import { Input } from '@/components/common/input';

/**
 * HotelDrawer Component
 * 
 * Usage Notes:
 * 1. The component does NOT make any API calls when it first opens
 * 2. Initial hotels should be provided in the 'hotels' prop
 * 3. API calls are ONLY made when:
 *    - The user clicks the Search button (calls handleSearch with query and page=1)
 *    - The user clicks the Load More button (calls handleSearch with query and incremented page)
 * 4. The parent component must implement handleSearch to perform the actual API calls
 */
interface HotelDrawerProps {
    isOpen: boolean;
    onClose: (open: boolean) => void;
    position?: 'left' | 'right';
    title?: string;
    locale: string;
    hotels: any[];
    isLoading: boolean;
    handleSearch?: (query?: string, page?: number) => void;
    onHotelSelect: (hotel: any) => void;
    startDate?: Date;
    endDate?: Date;
    fromCity?: string;
    toCity?: string;
}


const HotelDrawer: React.FC<HotelDrawerProps> = ({
    isOpen,
    onClose,
    position = 'right',
    hotels,
    isLoading,
    handleSearch,
    onHotelSelect,
    startDate,
    endDate,
    fromCity,
    toCity,
}) => {
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedHotel, setSelectedHotel] = useState<any>(null);
    const [page, setPage] = useState<number>(1);
    const [lastLoadedPage, setLastLoadedPage] = useState<number>(1);
    const [allHotels, setAllHotels] = useState<any[]>([]);
    const [showSearchInput, setShowSearchInput] = useState<boolean>(false);
    const [hasSearched, setHasSearched] = useState<boolean>(false);
    const [expandedFacilities, setExpandedFacilities] = useState<Record<number, boolean>>({});
    const t = useTranslations('translations');

    // Reset state when drawer opens/closes
    useEffect(() => {
        if (isOpen) {
            if (!hasSearched) {
                // Only reset if this is a fresh open, not a back navigation
                setPage(1);
                setLastLoadedPage(1);
                setAllHotels(hotels);
            }
        } else {
            setSearchQuery(''); // Reset search query when drawer closes
            setShowSearchInput(false); // Also hide search input when closed
            // Don't reset pages or hotels when closing to maintain state
        }
    }, [isOpen, hotels, hasSearched]);

    // Update allHotels when new hotels are received after search
    useEffect(() => {
        if (hotels.length === 0) return;

        if (page === 1) {
            // For a fresh search, replace all hotels
            setAllHotels(hotels);
            setLastLoadedPage(1);
        } else if (hotels.length > 0) {
            // Append new hotels to existing ones for pagination
            setAllHotels(prevHotels => {
                // Check if the new hotels are different to avoid duplicates
                const existingIds = new Set(prevHotels.map(h => h.id));
                const newHotels = hotels.filter(h => !existingIds.has(h.id));
                setLastLoadedPage(page);
                return [...prevHotels, ...newHotels];
            });
        }
    }, [hotels, page]);

    const toggleFacilities = (index: number, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedFacilities(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const handleSave = () => {
        if (selectedHotel) {
            onHotelSelect(selectedHotel);
            // onClose(false);
        }
    };

    // This function is ONLY called when the search button is clicked
    const handleSearchSubmit = () => {
        if (handleSearch) {
            setPage(1);
            setLastLoadedPage(1);
            setHasSearched(true);
            // Use format "City label + search query" when search query is provided
            // If no search query is entered, just use the city name
            const finalSearchQuery = searchQuery
                ? `${toCity} ${searchQuery}`
                : toCity || '';

            handleSearch(finalSearchQuery, 1);
        }
    };

    // Function to show hotels without dates
    const handleShowHotels = () => {
        if (handleSearch) {
            setPage(1);
            setLastLoadedPage(1);
            setHasSearched(true);
            const finalSearchQuery = toCity || '';
            handleSearch(finalSearchQuery, 1);
        }
    };

    // This function is ONLY called when the load more button is clicked
    const handleLoadMore = () => {
        const nextPage = lastLoadedPage + 1;
        setPage(nextPage);
        if (handleSearch) {
            // Use format "City label + search query" when search query is provided
            // If no search query is entered, just use the city name
            const finalSearchQuery = searchQuery
                ? `${toCity} ${searchQuery}`
                : toCity || '';

            handleSearch(finalSearchQuery, nextPage);
        }
    };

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
                case 'ONE': return 1;
                case 'TWO': return 2;
                case 'THREE': return 3;
                case 'FOUR': return 4;
                case 'FIVE': return 5;
                default: return 0;
            }
        }
        return 0;
    };

    // Filtered hotels based on search query only
    const filteredHotels = useMemo(() => {
        if (!handleSearch) {
            // Only filter locally if there's no external search handler
            return hotels.filter(hotel => {
                const matchesSearchQuery = searchQuery === '' ||
                    hotel.name.toLowerCase().includes(searchQuery.toLowerCase());

                return matchesSearchQuery;
            });
        }
        // If using external search, just return all hotels
        return allHotels;
    }, [hotels, allHotels, searchQuery, handleSearch]);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex">
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black bg-opacity-50"
                onClick={() => onClose(false)}
            />
            {/* Drawer Content */}
            <div
                className={`fixed top-0 ${position === 'left' ? 'left-0' : 'right-0'} w-full overflow-auto bg-white shadow-lg lg:h-full lg:w-[50%] xl:w-2/5`}
            >
                <div className="flex h-full flex-col justify-between p-6">
                    <div>
                        <div className="mb-4 flex items-center justify-between">
                            <div className="text-lg font-medium">Search Hotels</div>
                            <button
                                onClick={() => onClose(false)}
                                className="rounded-full p-1 hover:bg-gray-100"
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Trip info summary */}
                        <div className="mb-4 rounded-lg bg-gray-50 p-4">
                            <div className="mb-2 flex justify-between">
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.from')}</div>
                                    <div className="font-medium">{fromCity || 'From'}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.to')}</div>
                                    <div className="font-medium">{toCity || 'To'}</div>
                                </div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.start_date')}</div>
                                    <div className="font-medium">
                                        {startDate && startDate instanceof Date && !isNaN(startDate.getTime())
                                            ? startDate.toLocaleDateString()
                                            : 'Select date'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.end_date')}</div>
                                    <div className="font-medium">
                                        {endDate && endDate instanceof Date && !isNaN(endDate.getTime())
                                            ? endDate.toLocaleDateString()
                                            : 'Select date'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Search and Hotel List Section */}
                        <div className="mb-6">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-base font-medium">Hotels</h3>
                                <button
                                    type="button"
                                    className="text-sm font-medium text-[#5E9EA6]"
                                    onClick={() => setShowSearchInput(!showSearchInput)}
                                >
                                    {showSearchInput ? "Hide Search" : "Search by Name"}
                                </button>
                            </div>

                            {/* Initial Show Hotels button */}
                            {!showSearchInput && (
                                <div className="mb-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleShowHotels}
                                        disabled={isLoading}
                                        className="w-full"
                                    >
                                        Show Hotels
                                    </Button>
                                </div>
                            )}

                            {/* Search Input (only shown when showSearchInput is true) */}
                            {showSearchInput && (
                                <div className="mb-4">
                                    <div className="relative">
                                        <Input
                                            type="text"
                                            placeholder="Search hotels..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pr-10"
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            onClick={handleSearchSubmit}
                                        >
                                            <Search size={18} />
                                        </button>
                                    </div>
                                    <div className="mt-2 flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleSearchSubmit}
                                            disabled={isLoading}
                                            className="w-full"
                                        >
                                            Search
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Hotels List */}
                            {isLoading ? (
                                <div className="flex h-32 items-center justify-center">
                                    <Spinner />
                                </div>
                            ) : (
                                <div className="h-[60vh] overflow-auto">
                                    {filteredHotels.length > 0 ? (
                                        <>
                                            <div className="space-y-4">
                                                {filteredHotels.map((hotel: any, index: number) => (
                                                    <div
                                                        key={hotel.id}
                                                        className={`cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 ${selectedHotel?.id === hotel.id
                                                            ? 'border-[#5E9EA6] bg-[#F0F9FA] shadow-lg'
                                                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                                                            }`}
                                                        onClick={() => setSelectedHotel(hotel)}
                                                    >
                                                        <div className="flex flex-col sm:flex-row">
                                                            <div className="mb-3 h-33 w-full overflow-hidden rounded-2xl sm:mb-0 sm:w-1/3 sm:mr-4 relative">
                                                                <img
                                                                    src={hotel.image || (hotel.images && hotel.images.length > 0 ? hotel.images[0] : '/images/placeholder-hotel.jpg')}
                                                                    alt={hotel.name}
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            </div>
                                                            <div className="flex-1 p-3 sm:p-0">
                                                                <div className="flex flex-col gap-2 py-2">
                                                                    <h4 className="mb-1 text-lg font-medium text-[#1A1A1E]">
                                                                        {hotel.name}
                                                                    </h4>

                                                                    <div className="mb-2 flex items-center gap-2">
                                                                        <span className="rounded-full bg-[#F0F9FA] px-2 py-1 text-xs text-[#5E9EA6]">
                                                                            {getAddressString(hotel)}
                                                                        </span>
                                                                    </div>

                                                                    <div className="mb-2 flex items-center gap-2">
                                                                        <ReactStars
                                                                            count={5}
                                                                            value={getStarRatingNumber(hotel.starRating)}
                                                                            size={16}
                                                                            color1="#b5b4b4"
                                                                            color2="#F3B81F"
                                                                            edit={false}
                                                                        />
                                                                    </div>

                                                                    <div className="text-sm text-gray-600">
                                                                        {hotel.reviewScore ? `${hotel.reviewScore}/10` : ''}
                                                                        {hotel.reviewCount ? ` (${hotel.reviewCount})` : ''}
                                                                    </div>

                                                                    {((hotel.facilities && hotel.facilities.length > 0) || (hotel.amenities && hotel.amenities.length > 0)) && (
                                                                        <div className="mb-2">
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
                                                                                        ? "Show less"
                                                                                        : `See all ${[...(hotel.amenities || []), ...(hotel.facilities || [])].length} items`}
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                    )}

                                                                </div>
                                                            </div>



                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Load More Button */}
                                            {handleSearch && filteredHotels.length >= 20 && (
                                                <div className="mt-4 flex justify-center">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={handleLoadMore}
                                                        disabled={isLoading}
                                                        className="w-full"
                                                    >
                                                        {isLoading ? <Spinner /> : "Load More"}
                                                    </Button>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="flex h-[60vh] items-center justify-center text-center">
                                            <div className="text-lg font-medium text-gray-600">
                                                {hasSearched ? "No hotels found" : "Search or click 'Show Hotels' to view available options"}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {selectedHotel && (
                        <div className="mt-4">
                            <Button
                                type="button"
                                className="w-full"
                                size="xl"
                                onClick={handleSave}
                            >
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