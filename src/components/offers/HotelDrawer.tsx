import { useTranslations } from 'next-intl';
import React, { useMemo, useState, useEffect } from 'react';
import ReactStars from 'react-stars';
import { MapPin, Search } from 'lucide-react';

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
    title,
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
    const [allHotels, setAllHotels] = useState<any[]>([]);
    const [showSearchInput, setShowSearchInput] = useState<boolean>(false);
    const [hasSearched, setHasSearched] = useState<boolean>(false);
    const t = useTranslations('translations');

    // Reset state when drawer opens - does NOT trigger any API calls
    // useEffect(() => {
    //     if (isOpen) {
    //         setPage(1);
    //         setAllHotels(hotels); // Just use the hotels passed in props
    //         setSearchQuery('');
    //     }
    // }, [isOpen]);

    // Update allHotels when new hotels are received after search
    useEffect(() => {
        if (page === 1) {
            setAllHotels(hotels);
        } else if (hotels.length > 0) {
            // Append new hotels to existing ones for pagination
            setAllHotels(prevHotels => {
                // Check if the new hotels are different to avoid duplicates
                const existingIds = new Set(prevHotels.map(h => h.id));
                const newHotels = hotels.filter(h => !existingIds.has(h.id));
                return [...prevHotels, ...newHotels];
            });
        }
    }, [hotels, page]);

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
            setHasSearched(true);
            const finalSearchQuery = toCity || '';
            handleSearch(finalSearchQuery, 1);
        }
    };

    // This function is ONLY called when the load more button is clicked
    const handleLoadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        if (handleSearch) {
            // Use format "City label + search query" when search query is provided
            // If no search query is entered, just use the city name
            const finalSearchQuery = searchQuery
                ? `${toCity} + ${searchQuery}`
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
                        {title && <div className="mb-4 text-lg font-medium">{title}</div>}

                        {/* Trip info summary */}
                        <div className="mb-4 rounded-lg bg-gray-50 p-4">
                            <div className="mb-2 flex justify-between">
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.from_where')}</div>
                                    <div className="font-medium">{fromCity}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.to_where')}</div>
                                    <div className="font-medium">{toCity}</div>
                                </div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.start_date')}</div>
                                    <div className="font-medium">
                                        {startDate ? startDate.toLocaleDateString() : ''}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500">{t('components.table.fields.end_date')}</div>
                                    <div className="font-medium">
                                        {endDate ? endDate.toLocaleDateString() : ''}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {!isLoading && (
                            <div>
                                {/* Action buttons */}
                                <div className="mb-4 flex justify-between">
                                    <Button
                                        type="button"
                                        onClick={handleShowHotels}
                                        className="flex-1 mr-2"
                                    >
                                        Show Hotels
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowSearchInput(!showSearchInput)}
                                        className="px-3"
                                    >
                                        <Search size={20} />
                                    </Button>
                                </div>

                                {/* Search bar - only visible when search icon is clicked */}
                                {showSearchInput && (
                                    <div className="mb-4">
                                        <div className="relative flex gap-2 items-center">
                                            <div className="flex-1 relative items-center">
                                                <Input
                                                    type="text"
                                                    placeholder="Search hotel name..."
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                    className="h-10 pl-10 pr-4 w-full"
                                                />
                                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                                    <Search size={16} className="text-gray-500" />
                                                </div>
                                                {searchQuery && (
                                                    <button
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3"
                                                        onClick={() => setSearchQuery('')}
                                                    >
                                                        <span className="text-gray-500 hover:text-gray-700">✕</span>
                                                    </button>
                                                )}
                                            </div>
                                            {handleSearch && (
                                                <Button
                                                    type="button"
                                                    onClick={handleSearchSubmit}
                                                >
                                                    Search
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {isLoading && page === 1 ? (
                            <div className="flex h-[60vh] items-center justify-center">
                                <Spinner />
                            </div>
                        ) : (
                            <div className={filteredHotels.length > 0 ? 'h-[60vh] overflow-auto' : ''}>
                                {filteredHotels.length > 0 ? (
                                    <>
                                        <div className="space-y-4">
                                            {filteredHotels.map((hotel: any) => (
                                                <div
                                                    key={hotel.id}
                                                    className={`mb-4 cursor-pointer overflow-hidden rounded-2xl border bg-[#F6F6F6] p-4  transition-all duration-300 ${selectedHotel?.id === hotel.id
                                                        ? 'border-[#5E9EA6] bg-[#F0F9FA] shadow-lg'
                                                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                                                        }`}
                                                    onClick={() => setSelectedHotel(hotel)}
                                                >
                                                    <div className="flex flex-col sm:flex-row">
                                                        <div className="mb-3 h-32 w-full overflow-hidden rounded-md sm:mb-0 sm:w-1/3 sm:mr-4">
                                                            <img
                                                                src={hotel.image || (hotel.images && hotel.images.length > 0 ? hotel.images[0] : '/images/placeholder-hotel.jpg')}
                                                                alt={hotel.name}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        </div>
                                                        <div className="flex-1">
                                                            <h4 className="mb-1 text-lg font-medium text-[#1A1A1E]">{hotel.name}</h4>

                                                            <div className="mb-2 flex items-center gap-1">
                                                                <MapPin size={14} className="text-gray-500" />
                                                                <span className="text-sm text-gray-600">
                                                                    {getAddressString(hotel)}
                                                                </span>
                                                            </div>

                                                            <div className="mb-3 flex items-center justify-between">
                                                                <div className="flex items-center gap-1">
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
                                                            </div>

                                                            {((hotel.facilities && hotel.facilities.length > 0) || (hotel.amenities && hotel.amenities.length > 0)) && (
                                                                <div className="mb-2">
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {[...(hotel.amenities || []), ...(hotel.facilities || [])]
                                                                            .slice(0, 3)
                                                                            .map((item, index) => (
                                                                                <span
                                                                                    key={index}
                                                                                    className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                                                >
                                                                                    {item}
                                                                                </span>
                                                                            ))}
                                                                        {[...(hotel.amenities || []), ...(hotel.facilities || [])].length > 3 && (
                                                                            <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                                                                +{[...(hotel.amenities || []), ...(hotel.facilities || [])].length - 3} more
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {(hotel.pricePerNight || hotel.price) && (
                                                                <div className="text-md font-semibold text-[#5E9EA6]">
                                                                    ${hotel.pricePerNight || hotel.price}
                                                                    <span className="text-sm font-normal text-gray-600">/night</span>
                                                                </div>
                                                            )}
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