import React from "react";
import { useTranslations } from "next-intl";
import HotelDetails from "./HotelDetails";

/**
 * This is an example component showing how to integrate the HotelDetails component
 * with the EditOfferForm.
 * 
 * Note: This is not a working component, but a demonstration of the integration approach.
 */
export default function HotelDetailsIntegration() {
    const t = useTranslations("translations");

    // In a real implementation, this would come from form state or API
    const [selectedHotel, setSelectedHotel] = React.useState<any>(null);
    const [isHotelModalOpen, setIsHotelModalOpen] = React.useState<boolean>(false);




    return (
        <div className="p-6 bg-[#FCFCFD] rounded-lg border border-[#F2F4F7]">
            <h2 className="text-xl font-medium mb-6">Integration with Edit Offer Form</h2>

            {/* 1. Add the Hotel Section component (as in EditOfferForm) */}
            <div className="mb-8 p-4 bg-gray-100 rounded-lg">
                <h3 className="text-lg font-medium mb-4">Step 1: Add HotelSection Component</h3>
                <pre className="bg-white p-4 rounded-lg overflow-auto">
                    {`// In your EditOfferForm.tsx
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
  fromCity={cities?.from?.find(c => c.code === form.watch('fromCode'))?.label}
  toCity={cities?.to?.find(c => c.code === form.watch('toCode'))?.label}
/>`}
                </pre>
            </div>

            {/* 2. Add the Hotel Details component to display selected hotel */}
            <div className="mb-8 p-4 bg-gray-100 rounded-lg">
                <h3 className="text-lg font-medium mb-4">Step 2: Add HotelDetails Component</h3>
                <pre className="bg-white p-4 rounded-lg overflow-auto">
                    {`// In your EditOfferForm.tsx
{selectedHotel && (
  <HotelDetails 
    hotel={selectedHotel} 
    locale={locale} 
  />
)}`}
                </pre>
            </div>

            {/* Visual example of how it might look when integrated */}
            <div className="mb-4 border-b border-[#E4E7EC]  text-base font-medium leading-6 text-[#1A1A1E]">
                {t("components.table.fields.hotel")}
            </div>

            {/* Button to add hotel similar to HotelSection */}
            <div className="flex justify-between items-center mb-4">
                <div className="text-lg font-medium">Add a hotel to your offer</div>
                <button
                    className="px-4 py-2 bg-[#5E9EA6] text-white rounded-lg flex items-center gap-2"
                    onClick={() => setIsHotelModalOpen(true)}
                >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 4.16667V15.8333" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M4.16663 10H15.8333" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Add Hotel
                </button>
            </div>

            {/* Display the HotelDetails component with a sample hotel */}
            {selectedHotel ? (
                <HotelDetails
                    hotel={selectedHotel}
                    locale="en"
                />
            ) : (
                <div className="p-6 border border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                    No hotel selected. Click "Add Hotel" to select a hotel for this offer.
                </div>
            )}

            {/* Simulate the modal being open */}
            {isHotelModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="bg-white p-6 rounded-lg max-w-2xl w-full">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-medium">Select a Hotel</h3>
                            <button
                                onClick={() => setIsHotelModalOpen(false)}
                                className="p-2 rounded-full hover:bg-gray-100"
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </div>
                        <p className="mb-4">This would be your HotelDrawer component with hotel search functionality.</p>
                        <div className="flex justify-end">
                            <button
                                className="px-4 py-2 bg-gray-200 rounded-lg mr-2"
                                onClick={() => setIsHotelModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-[#5E9EA6] text-white rounded-lg"
                                onClick={() => {
                                    // Simulate selecting a hotel
                                    setSelectedHotel({
                                        data: {
                                            id: "hotel-1",
                                            name: "Grand Hyatt Hotel",
                                            address: {
                                                city: "Kuwait City",
                                                country: "Kuwait"
                                            },
                                            starRating: 5,
                                            description: "Luxury hotel located in the heart of Kuwait City with stunning views of the Arabian Gulf.",
                                            amenities: [
                                                { title: "Free WiFi" },
                                                { title: "Swimming Pool" },
                                                { title: "Fitness Center" }
                                            ]
                                        },
                                        roomType: "Deluxe King Room"
                                    });
                                    setIsHotelModalOpen(false);
                                }}
                            >
                                Select
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
} 