import React from "react";
import HotelDetails from "./HotelDetails";

export default function HotelDetailsDemo() {
    // Sample hotel data structure matching what's expected in the HotelDetails component
    const sampleHotel = {
        data: {
            id: "hotel-1",
            name: "Grand Hyatt Hotel",
            address: {
                city: "Kuwait City",
                country: "Kuwait"
            },
            starRating: 5,
            description: "Luxury hotel located in the heart of Kuwait City with stunning views of the Arabian Gulf. The hotel features multiple restaurants, a spa, fitness center, and swimming pool.",
            amenities: [
                { title: "Free WiFi" },
                { title: "Swimming Pool" },
                { title: "Fitness Center" },
                { title: "Spa" },
                { title: "Room Service" },
                { title: "Restaurant" },
                { title: "Bar" },
                { title: "Business Center" },
                { title: "Concierge" }
            ]
        },
        roomType: "Deluxe King Room"
    };

    return (
        <div className="p-6 bg-[#FCFCFD] rounded-lg border border-[#F2F4F7]">
            <h2 className="text-xl font-medium mb-6">Hotel Details Component Demo</h2>

            {/* Usage of the HotelDetails component */}
            <HotelDetails
                hotel={sampleHotel}
                locale="en"
            />

            <div className="mt-8">
                <h3 className="text-lg font-medium mb-4">How to Use:</h3>
                <pre className="bg-gray-100 p-4 rounded-lg overflow-auto">
                    {`// Import the component
import HotelDetails from "./HotelDetails";

// In your component:
const selectedHotel = {
  data: { 
    // Hotel data from API
    id: "hotel-id",
    name: "Hotel Name",
    address: { city: "City Name" },
    starRating: 5,
    description: "Hotel description...",
    amenities: [{ title: "Amenity 1" }, { title: "Amenity 2" }]
  },
  roomType: "Room Type Name" // Optional
};

// Then in your JSX
<HotelDetails 
  hotel={selectedHotel}
  locale="en"
/>`}
                </pre>
            </div>
        </div>
    );
} 