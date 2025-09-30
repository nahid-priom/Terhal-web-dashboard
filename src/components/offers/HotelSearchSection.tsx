'use client';
import React, { useState, useEffect } from 'react';
import ReactStars from 'react-stars';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

import { Spinner } from '@/components/common/loading';
import { Button } from '@/components/common/button';
import { useHotelSearchBooking } from '@/components/hooks/hotels/useHotelSearchBooking';
import { formatDateToLocalISOString } from '@/utils/dateUtils';

interface Hotel {
    id: string;
    name: string;
    image?: string;
    images?: string[];
    address?: string | {
        city?: string;
        country?: string;
        coordinates?: {
            latitude: number;
            longitude: number;
        }
    };
    location?: string;
    starRating?: string | number;
    reviewScore?: number;
    reviewCount?: number;
    facilities?: string[];
    amenities?: string[];
    price?: number;
    pricePerNight?: number;
}



// Additional type for when API response might have different structures

interface HotelSearchSectionProps {
    onHotelSelect: (hotel: Hotel) => void;
    form: any;
    locale: string;
    handleSearch?: () => Promise<any>;
    isSearchLoading?: boolean;
    showSearchButton?: boolean;
}

// Helper function to convert star rating to number
const getStarRatingNumber = (rating: string | number | undefined): number => {
    if (typeof rating === 'number') return rating;
    if (!rating) return 0;

    const ratingMap: Record<string, number> = {
        'ONE': 1,
        'TWO': 2,
        'THREE': 3,
        'FOUR': 4,
        'FIVE': 5
    };

    return ratingMap[rating] || 0;
};

// Image Slider Component
const ImageSlider = ({ images = [] }: { images: string[] }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Reset current image index when images array changes
    useEffect(() => {
        setCurrentImageIndex(0);
    }, [images]);

    const nextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentImageIndex((prevIndex) =>
            prevIndex === images.length - 1 ? 0 : prevIndex + 1
        );
    };

    const prevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentImageIndex((prevIndex) =>
            prevIndex === 0 ? images.length - 1 : prevIndex - 1
        );
    };

    if (!images.length) {
        return (
            <div className="h-40 w-full overflow-hidden rounded-lg bg-gray-200">
                <div className="flex h-full items-center justify-center">
                    <span className="text-gray-400">No image available</span>
                </div>
            </div>
        );
    }

    return (
        <div className="relative h-40 w-full overflow-hidden rounded-lg">
            <img
                src={images[currentImageIndex] || '/images/placeholder-hotel.png'}
                alt="Hotel"
                className="h-full w-full object-cover"
            />

            {images.length > 1 && (
                <>
                    <button
                        onClick={prevImage}
                        type="button"
                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/70 p-1 text-gray-800 transition-all hover:bg-white z-10"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        onClick={nextImage}
                        type="button"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/70 p-1 text-gray-800 transition-all hover:bg-white z-10"
                    >
                        <ChevronRight size={20} />
                    </button>
                    <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
                        {images.map((_, index) => (
                            <div
                                key={index}
                                className={`h-1.5 w-1.5 rounded-full ${currentImageIndex === index ? 'bg-white' : 'bg-white/50'}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default function HotelSearchSection({
    onHotelSelect,
    form,
    handleSearch: externalHandleSearch,
    isSearchLoading: externalSearchLoading,
}: HotelSearchSectionProps) {
    const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
    const [hotels, setHotels] = useState<Hotel[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [expandedFacilities, setExpandedFacilities] = useState<Record<number, boolean>>({});

    // Check if there's already a selected hotel in the form when component mounts
    useEffect(() => {
        const existingHotelId = form.getValues('servicesIncluded.hotel.data');
        const existingHotelData = form.getValues('servicesIncluded.hotel.fullData');

        if (existingHotelId && existingHotelData && !selectedHotel) {
            console.log('Found existing hotel selection in form:', existingHotelData);
            setSelectedHotel(existingHotelData);
        }
    }, [form, selectedHotel]);

    // Watch for changes in the parent form's startDate and endDate or destination
    useEffect(() => {
        // Reset hotel selection when dates or destination change
        if (selectedHotel) {
            setSelectedHotel(null);
            form.setValue('servicesIncluded.hotel.data', null);
        }
    }, [form.watch('startDate'), form.watch('endDate'), form.watch('to'), form.watch('toCode'), form, selectedHotel]);

    // Use external search loading state if provided
    const { mutateAsync: searchHotelsInternal, isPending: internalLoading } = useHotelSearchBooking();
    const isPending = externalSearchLoading !== undefined ? externalSearchLoading : internalLoading;

    const toggleFacilities = (index: number, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedFacilities(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    // Add effect to handle external search completion
    useEffect(() => {
        // Create a special update function that doesn't trigger the effect again
        const processExternalSearchResults = async () => {
            // When external search loading changes from true to false, and hotels array is empty
            if (externalSearchLoading === false && !isPending && hotels.length === 0) {
                console.log('External search completed, processing results');

                try {
                    // Similar to handleSearch but without changing loading state
                    const startDate = form.watch('startDate');
                    const endDate = form.watch('endDate');
                    const toCity = form.watch('toCode');

                    if (!startDate || !endDate || !toCity) {
                        return;
                    }

                    if (externalHandleSearch) {
                        const response = await externalHandleSearch();
                        if (response) {
                            console.log('Processing external search response:', response);

                            // Use same hotel data processing logic as in handleSearch
                            let hotelsData: Hotel[] = [];

                            if (response && typeof response === 'object') {
                                if ('data' in response && Array.isArray(response.data)) {
                                    hotelsData = response.data;
                                } else if (Array.isArray(response)) {
                                    hotelsData = response;
                                } else if ('data' in response) {
                                    const dataValue = response.data;
                                    hotelsData = Array.isArray(dataValue) ? dataValue : [dataValue];
                                } else if ('id' in response && 'name' in response) {
                                    hotelsData = [response as Hotel];
                                }
                            }

                            setHotels(hotelsData);
                            setHasMore(hotelsData.length === 10);
                        }
                    }
                } catch (error) {
                    console.error('Error processing external search results:', error);
                }
            }
        };

        processExternalSearchResults();
    }, [externalSearchLoading, isPending, hotels.length, form, externalHandleSearch]);

    const loadMore = async () => {
        try {
            const nextPage = page + 1;
            const startDate = form.watch('startDate');
            const endDate = form.watch('endDate');
            const toCity = form.watch('toCode'); // Use the destination value from the parent form

            if (!startDate || !endDate) {
                console.error('Start date or end date is missing');
                return;
            }

            if (!toCity) {
                console.error('Destination city is missing');
                return;
            }

            const payload = {

                searchQuery: toCity,
                arrival_date: dateFormatter(startDate instanceof Date ? startDate : new Date(startDate)),
                departure_date: dateFormatter(endDate instanceof Date ? endDate : new Date(endDate)),
                page: nextPage
            };

            const response = await searchHotelsInternal(payload);

            // Log the actual response structure to debug
            console.log('Load More API Response structure:', {
                isArray: Array.isArray(response),
                hasData: response && typeof response === 'object' && 'data' in response,
                dataIsArray: response && typeof response === 'object' && 'data' in response && Array.isArray(response.data),
                fullResponse: response
            });

            // Handle different possible response structures
            let newHotels: Hotel[] = [];

            if (response && typeof response === 'object') {
                // Case 1: Standard response with data array
                if ('data' in response && Array.isArray(response.data)) {
                    console.log('Load More - Processing Case 1: data is an array in response');
                    newHotels = response.data;
                }
                // Case 2: Array response with first item containing data array
                else if (Array.isArray(response) && response.length > 0 &&
                    typeof response[0] === 'object' && response[0] !== null &&
                    'data' in response[0] && Array.isArray(response[0].data)) {
                    console.log('Load More - Processing Case 2: Array response with first item containing data array');
                    newHotels = response[0].data;
                }
                // Case 3: Direct array of hotels
                else if (Array.isArray(response)) {
                    console.log('Load More - Processing Case 3: Direct array of hotels');
                    newHotels = response;
                }
                // Case 4: Response with data that's a single object or needs flattening
                else if ('data' in response) {
                    console.log('Load More - Processing Case 4: Response with data that needs flattening');
                    const dataValue = response.data;
                    newHotels = Array.isArray(dataValue) ? dataValue : [dataValue];
                }
                // Case 5: Response is an object with hotel properties
                else if ('id' in response && 'name' in response) {
                    console.log('Load More - Processing Case 5: Response is a single hotel object');
                    newHotels = [response as Hotel];
                }
            }

            console.log('Processed new hotel data:', newHotels);
            if (newHotels.length) {
                setHotels([...hotels, ...newHotels]);
                setPage(nextPage);
                setHasMore(newHotels.length === 10); // Assuming 10 items per page
            } else {
                setHasMore(false);
            }
        } catch (error) {
            console.error('Error loading more hotels:', error);
        }
    };

    const handleSelectHotel = (hotel: Hotel) => {
        // Update the selected hotel in the component state
        setSelectedHotel(hotel);

        // Call the parent component's callback with the selected hotel
        onHotelSelect(hotel);

        // Save the selected hotel ID to the form 
        // Make sure to save both the hotel ID and the entire hotel object for the offer
        form.setValue('servicesIncluded.hotel.data', hotel.id, { shouldValidate: true });

        // Also save the hotel name to another field to make selection more visible in the form
        if (form.setValue && typeof form.setValue === 'function') {
            try {
                form.setValue('servicesIncluded.hotel.name', hotel.name, { shouldDirty: true });

                // Try to store additional hotel data that might be needed for the offer
                form.setValue('servicesIncluded.hotel.fullData', hotel, { shouldDirty: true });
            } catch (error) {
                console.error('Error setting additional hotel form values:', error);
            }
        }

        // Log the selection for debugging
        console.log('Selected hotel:', hotel);
        console.log('Form data after selection:', form.getValues('servicesIncluded'));

        // Force the form to update
        form.trigger('servicesIncluded.hotel.data');

        // Scroll to the selected hotel details section
        setTimeout(() => {
            const selectedHotelElement = document.getElementById('selected-hotel-details');
            if (selectedHotelElement) {
                selectedHotelElement.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    // Helper function to get address display string
    const getAddressString = (hotel: Hotel) => {
        if (typeof hotel.address === 'string') return hotel.address;

        if (typeof hotel.address === 'object' && hotel.address) {
            const { city, country } = hotel.address;
            if (city && country) return `${city}, ${country}`;
            if (city) return city;
            if (country) return country;
        }

        return hotel.location || 'Address not available';
    };

    console.log(hotels);
    return (
        <div className="w-full">
            <style jsx>{`
                @keyframes pulse-border {
                    0% {
                        box-shadow: 0 0 0 0 rgba(94, 158, 166, 0.7);
                    }
                    70% {
                        box-shadow: 0 0 0 6px rgba(94, 158, 166, 0);
                    }
                    100% {
                        box-shadow: 0 0 0 0 rgba(94, 158, 166, 0);
                    }
                }
                .pulse-animation {
                    animation: pulse-border 2s infinite;
                }
                @keyframes bounce-in {
                    0% {
                        opacity: 0;
                        transform: scale(0.3);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.05);
                    }
                    70% {
                        transform: scale(0.9);
                    }
                    100% {
                        transform: scale(1);
                    }
                }
                .bounce-animation {
                    animation: bounce-in 0.6s ease-out;
                }
                .corner-ribbon {
                    width: 150px;
                    position: absolute;
                    top: 25px;
                    right: -40px;
                    text-align: center;
                    font-size: 12px;
                    font-weight: bold;
                    line-height: 24px;
                    letter-spacing: 1px;
                    color: #f0f0f0;
                    transform: rotate(45deg);
                    -webkit-transform: rotate(45deg);
                    background: #5E9EA6;
                    z-index: 10;
                }
            `}</style>

            {isPending && (
                <div className="flex justify-center py-8">
                    <Spinner />
                </div>
            )}

            {!isPending && (
                <>
                    {hotels.length > 0 ? (
                        <div className="mb-4">
                            <h3 className="mb-4 text-lg font-semibold text-[#1A1A1E]">Search Results</h3>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {hotels.map((hotel, index) => (
                                    <div
                                        key={hotel.id}
                                        className={`cursor-pointer overflow-hidden rounded-lg border-2 transition-all duration-300 relative ${selectedHotel?.id === hotel.id
                                            ? 'border-[#5E9EA6] bg-[#F0F9FA] shadow-lg transform hover:scale-[1.03] hover:shadow-xl hover:border-[#3a7c85] pulse-animation'
                                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md hover:scale-[1.01]'
                                            }`}
                                        onClick={() => handleSelectHotel(hotel)}
                                    >
                                        {selectedHotel?.id === hotel.id && (
                                            <div className="corner-ribbon">SELECTED</div>
                                        )}
                                        <div className="relative">
                                            <ImageSlider key={`hotel-${hotel.id}`} images={hotel.images || (hotel.image ? [hotel.image] : [])} />
                                            {selectedHotel?.id === hotel.id && (
                                                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-[#5E9EA6]/20">
                                                    <div className="bg-[#5E9EA6] rounded-full p-3 shadow-lg bounce-animation">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-4">
                                            <div className="mb-2">
                                                <h4 className="text-lg font-medium text-[#1A1A1E]">{hotel.name}</h4>

                                                <div className="mb-1 flex items-center gap-1">
                                                    <MapPin size={14} className="text-gray-500" />
                                                    <span className="text-sm text-gray-600">
                                                        {getAddressString(hotel)}
                                                    </span>
                                                </div>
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
                                                    {hotel.reviewScore ? `${hotel.reviewScore}/10` : 'No reviews'}
                                                    {hotel.reviewCount ? ` (${hotel.reviewCount})` : ''}
                                                </div>
                                            </div>

                                            {((hotel.facilities && hotel.facilities.length > 0) || (hotel.amenities && hotel.amenities.length > 0)) && (
                                                <div className="mb-3">
                                                    <div className="mb-1 text-sm font-medium text-gray-700">Amenities & Facilities</div>
                                                    <div className="flex flex-wrap gap-1">
                                                        {(expandedFacilities[index]
                                                            ? [...(hotel.amenities || []), ...(hotel.facilities || [])]
                                                            : [...(hotel.amenities || []), ...(hotel.facilities || [])].slice(0, 5)
                                                        ).map((item, facilityIndex) => (
                                                            <span
                                                                key={facilityIndex}
                                                                className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                            >
                                                                {item}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    {[...(hotel.amenities || []), ...(hotel.facilities || [])].length > 5 && (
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

                                            {selectedHotel?.id === hotel.id && (
                                                <div className="mt-2 bg-[#5E9EA6] text-white p-2 rounded-md flex items-center justify-center text-sm font-bold">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                    SELECTED FOR YOUR OFFER
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {hasMore && (
                                <div className="mt-4 flex justify-center">
                                    <Button
                                        variant="outline"
                                        onClick={loadMore}
                                        disabled={isPending}
                                    >
                                        {isPending ? <Spinner /> : null}
                                        Load More
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        hotels.length === 0 && !isPending && (
                            <div className="flex justify-center py-8 text-gray-500">
                                No results found
                            </div>
                        )
                    )}
                </>
            )}

            {selectedHotel && (
                <div id="selected-hotel-details" className="mt-6 rounded-lg border-4 border-[#5E9EA6] bg-white p-6 shadow-lg">
                    <div className="bg-[#5E9EA6] text-white py-3 px-4 -mt-6 -mx-6 mb-4 rounded-t-lg flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <h3 className="text-xl font-bold">Hotel Selected for Your Offer</h3>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row">
                        <div className="w-full sm:w-1/3">
                            <ImageSlider key={`selected-${selectedHotel.id}`} images={selectedHotel.images || (selectedHotel.image ? [selectedHotel.image] : [])} />
                        </div>

                        <div className="flex-1">
                            <h4 className="mb-1 text-xl font-medium text-[#1A1A1E]">{selectedHotel.name}</h4>

                            <div className="mb-2 flex items-center gap-1">
                                <MapPin size={14} className="text-gray-500" />
                                <span className="text-sm text-gray-600">
                                    {getAddressString(selectedHotel)}
                                </span>
                            </div>

                            <div className="mb-3 flex items-center gap-3">
                                <div className="flex items-center gap-1">
                                    <ReactStars
                                        count={5}
                                        value={getStarRatingNumber(selectedHotel.starRating)}
                                        size={20}
                                        color1="#b5b4b4"
                                        color2="#F3B81F"
                                        edit={false}
                                    />
                                </div>

                                {selectedHotel.reviewScore !== undefined && (
                                    <div className="flex items-center gap-1">
                                        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#5E9EA6] text-xs font-bold text-white">
                                            {selectedHotel.reviewScore}
                                        </div>
                                        <span className="text-sm text-gray-600">
                                            {selectedHotel.reviewCount ? `(${selectedHotel.reviewCount} reviews)` : 'No reviews'}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="mb-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {selectedHotel.amenities && selectedHotel.amenities.length > 0 && (
                                    <div>
                                        <h5 className="mb-2 text-sm font-medium text-gray-700">Amenities</h5>
                                        <div className="flex flex-wrap gap-1">
                                            {selectedHotel.amenities.map((amenity, index) => (
                                                <span
                                                    key={index}
                                                    className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                >
                                                    {amenity}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {selectedHotel.facilities && selectedHotel.facilities.length > 0 && (
                                    <div>
                                        <h5 className="mb-2 text-sm font-medium text-gray-700">Facilities</h5>
                                        <div className="flex flex-wrap gap-1">
                                            {selectedHotel.facilities.map((facility, index) => (
                                                <span
                                                    key={index}
                                                    className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                >
                                                    {facility}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {(selectedHotel.pricePerNight || selectedHotel.price) && (
                                <div className="text-lg font-semibold text-[#5E9EA6]">
                                    ${selectedHotel.pricePerNight || selectedHotel.price}
                                    <span className="text-sm font-normal text-gray-600">/night</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
} 