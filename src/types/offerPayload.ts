/**
 * Backend offer payload types — must match backend JSON exactly.
 * Reference: backendschema.md
 */

export type OfferType = 'hotelOnly' | 'fullPackage' | 'flightOnly';

/** Segment as sent to backend (city = city ID string) */
export interface BackendSegment {
  segmentNumber: number;
  flightNumber: string;
  airline: string;
  luggageKG: number;
  from: { airport: string | null; city: string; date: string; hour: string };
  to: { airport: string | null; city: string; date: string; hour: string };
  durationMinutes: number;
  class: string;
  terminal?: string;
  pieces: number;
}

/** Single flight item in servicesIncluded.flights — no duplicate/alias fields */
export interface BackendFlightItem {
  amadeusOffer: Record<string, unknown>;
  flightType: string;
  flightNumber: string;
  segments: BackendSegment[];
  class: string;
  luggage: number;
  pieces: number;
  carryOnPieces: number;
}

/** Hotel room as expected by backend */
export interface BackendHotelRoom {
  roomId?: string;
  roomName: string;
  description?: string;
  maxOccupancy?: number;
  maxChildren?: number;
  roomSize?: string;
  bedTypes?: Array<{ name: string; count: number }>;
  facilities?: Array<{ name: string; type?: string }>;
  highlights?: Array<{ name?: string; translatedName?: string }>;
  photos?: Array<{ url: string; urlMax?: string; urlOriginal?: string }>;
  price?: { currency: string; amount: number; amountFormatted?: string };
  isRefundable?: boolean;
  isBestDeal?: boolean;
}

export interface BackendServicesIncludedHotel {
  data: string; // hotel id
  rooms: BackendHotelRoom[];
  availableRoomTypes: string[];
  roomAvailability: Record<string, number>;
}

export interface BackendServicesIncluded {
  flights: BackendFlightItem[];
  hotel?: BackendServicesIncludedHotel;
}

export interface BackendOfferPayload {
  name: string;
  nameAr: string;
  notes?: string;
  price: { adult: number; children: number; infant: number };
  quantity: number;
  personsCount?: number;
  offerType: OfferType;
  isRefundable: boolean;
  roundTrip: boolean;
  category: string[];
  startDate: string; // UTC ISO
  endDate: string; // UTC ISO
  expiredDate: string; // UTC ISO
  hour: string;
  returnHour: string;
  from?: string; // city ID
  to: string; // city ID
  fromLabel?: string;
  toLabel?: string;
  fromCityCode?: string;
  toCityCode?: string;
  hotelCity?: string; // city ID — only for hotelOnly / fullPackage
  servicesIncluded: BackendServicesIncluded;
  images: string[];
  videos: string[];
  agency?: string;
}

export type BuildOfferPayloadInput = {
  formState: Record<string, unknown>;
  selectedHotel?: { id: string; rooms?: unknown[] } | null;
  selectedRooms?: unknown[];
  selectedFlightOffers?: unknown[]; // already has amadeusOffer + segments
  offerType: OfferType;
  locale: 'en' | 'ar';
  fromCityLabel?: string;
  toCityLabel?: string;
  uploadedMedia?: Array<{ id?: string; type: 'image' | 'video' }>;
  cities?: {
    from?: Array<{ id: string; code: string }>;
    to?: Array<{ id: string; code: string }>;
    hotelCity?: Array<{ id: string; code: string }>;
  };
};

export type BuildOfferPayloadResult =
  | { ok: true; payload: BackendOfferPayload }
  | { ok: false; error: string };
