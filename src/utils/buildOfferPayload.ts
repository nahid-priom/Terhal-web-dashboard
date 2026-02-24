/**
 * buildOfferPayload — Transforms form + selection state into exact backend offer JSON.
 *
 * MISMATCH REPORT (Current vs Backend Expected)
 * --------------------------------------------
 * 1) WRONG FIELD NAMES / ALIASES (removed or fixed)
 *    - Sent fromCode/toCode → Backend expects from/to as city IDs; fromCityCode/toCityCode allowed as extra.
 *    - hotelCity was sent as label → Backend expects hotelCity as city ID. Now store id in form and send as-is.
 *    - note → Backend expects "notes". Mapped in transformer.
 *
 * 2) WRONG TYPES
 *    - quantity, personsCount, price.adult|children|infant must be number (not string). Coerced.
 *    - category must be string[] (ids). Normalized from object[] or string[].
 *    - isRefundable, roundTrip must be boolean. Coerced.
 *    - dates must be UTC ISO strings (YYYY-MM-DDTHH:mm:ss.sssZ). Normalized.
 *
 * 3) MISSING FIELDS
 *    - servicesIncluded.hotel.availableRoomTypes, roomAvailability when hotel present. Built from selectedRooms.
 *    - hour, returnHour as strings (e.g. "0"). Defaulted when missing.
 *    - from/to as city IDs for flight-based offers; hotelCity as city ID for hotel-based.
 *
 * 4) EXTRA FIELDS REMOVED
 *    - No fromCode/toCode (backend has from, to, fromCityCode, toCityCode).
 *    - No hotelCityCode (backend has hotelCity id only).
 *    - No "id" on each servicesIncluded.flights[] item (backend has flightNumber from amadeus).
 *    - No status, note, or other UI-only keys in final payload.
 *
 * 5) INVALID FORMATS FIXED
 *    - All dates to UTC ISO.
 *    - Segment from/to.city as city ID strings; segment from/to.date as UTC ISO.
 *    - Flight pieces, luggage, carryOnPieces as numbers.
 *
 * EDGE CASES
 * ----------
 * - offerType hotelOnly: servicesIncluded.flights = []; servicesIncluded.hotel required; from omitted; to + hotelCity required.
 * - offerType fullPackage: both servicesIncluded.hotel and servicesIncluded.flights required; from, to, hotelCity required.
 * - offerType flightOnly: servicesIncluded.hotel omitted; servicesIncluded.flights required; to required; from required.
 * - roundTrip true/false and returnHour: passed through; returnHour default "0" when missing.
 * - Missing rooms: hotel still sent with rooms: [], availableRoomTypes/roomAvailability from form or derived.
 * - Empty flights array for hotelOnly: sent as [].
 * - Empty images/videos: sent as [].
 *
 * CORRECT FINAL PAYLOAD EXAMPLE (structure only, placeholders for ids)
 * --------------------------------------------------------------------
 * {
 *   "servicesIncluded": {
 *     "flights": [ { "amadeusOffer": {...}, "flightType": "departure", "flightNumber": "9", "segments": [...], "class": "economy", "luggage": 12, "pieces": 2, "carryOnPieces": 1 } ],
 *     "hotel": { "data": "<hotelId>", "rooms": [...], "availableRoomTypes": ["Single Room"], "roomAvailability": { "Single Room": 1 } }
 *   },
 *   "to": "<cityId>", "hotelCity": "<cityId>", "returnHour": "0", "hour": "0", "offerType": "fullPackage",
 *   "from": "<cityId>", "isRefundable": true, "category": ["<categoryId>"], "roundTrip": false,
 *   "endDate": "2026-01-30T00:00:00.000Z", "expiredDate": "2026-01-09T21:59:00.000Z", "startDate": "2026-01-16T00:00:00.000Z",
 *   "quantity": 12, "personsCount": 2, "notes": "...", "price": { "infant": 80, "children": 311, "adult": 322 },
 *   "nameAr": "...", "name": "...", "fromLabel": "...", "toLabel": "...", "fromCityCode": "CAI", "toCityCode": "YXU",
 *   "images": ["<fileId>"], "videos": []
 * }
 */

import type {
  BackendOfferPayload,
  BackendFlightItem,
  BackendSegment,
  BackendServicesIncluded,
  BackendServicesIncludedHotel,
  BuildOfferPayloadInput,
  BuildOfferPayloadResult,
} from '@/types/offerPayload';

const DEFAULT_HOUR = '0';

function toNum(value: unknown): number {
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  const n = Number(value);
  return Number.isNaN(n) ? 0 : n;
}

function toBool(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1) return true;
  if (value === 'false' || value === 0 || value === '' || value == null) return false;
  return Boolean(value);
}

/** Normalize date to UTC ISO YYYY-MM-DDTHH:mm:ss.sssZ */
function toUTCISO(value: unknown): string {
  if (value == null) return '';
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

/** End of day (23:59:59.999) in UTC for expiredDate */
function toExpiredDateUTC(value: unknown): string {
  if (value == null) return '';
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return '';
  d.setUTCHours(23, 59, 59, 999);
  return d.toISOString();
}

function normalizeSegment(seg: unknown, index: number): BackendSegment | null {
  if (!seg || typeof seg !== 'object') return null;
  const s = seg as Record<string, unknown>;
  const from = (s.from as Record<string, unknown>) || {};
  const to = (s.to as Record<string, unknown>) || {};
  const fromCity: string =
    typeof from.city === 'string'
      ? from.city
      : typeof (from.city as Record<string, unknown>)?.id === 'string'
        ? String((from.city as Record<string, unknown>).id)
        : '';
  const toCity: string =
    typeof to.city === 'string'
      ? to.city
      : typeof (to.city as Record<string, unknown>)?.id === 'string'
        ? String((to.city as Record<string, unknown>).id)
        : '';
  return {
    segmentNumber: index + 1,
    flightNumber: String(s.flightNumber ?? ''),
    airline: typeof s.airline === 'string' ? s.airline : String((s.airline as Record<string, unknown>)?.id ?? ''),
    luggageKG: toNum(s.luggageKG ?? s.luggage),
    from: {
      airport: (from.airport as string) ?? null,
      city: fromCity,
      date: toUTCISO(from.date) || String(from.date ?? ''),
      hour: String(from.hour ?? ''),
    },
    to: {
      airport: (to.airport as string) ?? null,
      city: toCity,
      date: toUTCISO(to.date) || String(to.date ?? ''),
      hour: String(to.hour ?? ''),
    },
    durationMinutes: toNum(s.durationMinutes),
    class: String(s.class ?? 'economy').toLowerCase(),
    terminal: s.terminal != null ? String(s.terminal) : '',
    pieces: toNum(s.pieces ?? 1),
  };
}

// function normalizeFlightItem(f: unknown): BackendFlightItem | null {
//   if (!f || typeof f !== 'object') return null;
//   const flight = f as Record<string, unknown>;
//   const amadeusOffer = flight.amadeusOffer;
//   if (!amadeusOffer || typeof amadeusOffer !== 'object') return null;
//   const rawSegments = Array.isArray(flight.segments) ? flight.segments : [];
//   const segments: BackendSegment[] = rawSegments
//     .map((seg, i) => normalizeSegment(seg, i))
//     .filter((s): s is BackendSegment => s !== null);
//   return {
//     amadeusOffer: amadeusOffer as Record<string, unknown>,
//     flightType: String(flight.flightType ?? 'departure'),
//     flightNumber: String(flight.flightNumber ?? (flight.amadeusOffer as Record<string, unknown>)?.id ?? ''),
//     segments,
//     class: String(flight.class ?? 'economy').toLowerCase(),
//     luggage: toNum(flight.luggage),
//     pieces: toNum(flight.pieces ?? 1),
//     carryOnPieces: toNum(flight.carryOnPieces ?? 1),
//   };
// }

function normalizeFlightItem(f: unknown): BackendFlightItem | null {
  if (!f || typeof f !== 'object') return null;

  const flight = f as Record<string, unknown>;

  const amadeusOffer =
    flight.amadeusOffer && typeof flight.amadeusOffer === 'object'
      ? (flight.amadeusOffer as Record<string, unknown>)
      : undefined;

  const rawSegments = Array.isArray(flight.segments) ? flight.segments : [];

  const segments: BackendSegment[] = rawSegments
    .map((seg, i) => normalizeSegment(seg, i))
    .filter((s): s is BackendSegment => s !== null);

  return {
    amadeusOffer: amadeusOffer as Record<string, unknown>,
    flightType: String(flight.flightType ?? 'departure'),
    flightNumber: String(
      flight.flightNumber ??
      (amadeusOffer as Record<string, unknown>)?.id ??
      ''
    ),
    segments,
    class: String(flight.class ?? 'economy').toLowerCase(),
    luggage: toNum(flight.luggage),
    pieces: toNum(flight.pieces ?? 1),
    carryOnPieces: toNum(flight.carryOnPieces ?? 1),
  };
}

function normalizeHotelRooms(rooms: unknown[]): BackendServicesIncludedHotel['rooms'] {
  return rooms.map((room) => {
    const r = (room && typeof room === 'object' ? room : {}) as Record<string, unknown>;
    return {
      roomId: r.roomId != null ? String(r.roomId) : undefined,
      roomName: String(r.roomName ?? r.type ?? r.roomType ?? ''),
      description: r.description != null ? String(r.description) : undefined,
      maxOccupancy: toNum(r.maxOccupancy),
      maxChildren: toNum(r.maxChildren),
      roomSize: r.roomSize != null ? String(r.roomSize) : undefined,
      bedTypes: Array.isArray(r.bedTypes) ? (r.bedTypes as BackendServicesIncludedHotel['rooms'][0]['bedTypes']) : undefined,
      facilities: Array.isArray(r.facilities) ? (r.facilities as BackendServicesIncludedHotel['rooms'][0]['facilities']) : undefined,
      highlights: Array.isArray(r.highlights) ? (r.highlights as BackendServicesIncludedHotel['rooms'][0]['highlights']) : undefined,
      photos: Array.isArray(r.photos) ? (r.photos as BackendServicesIncludedHotel['rooms'][0]['photos']) : undefined,
      price: r.price && typeof r.price === 'object' ? (r.price as BackendServicesIncludedHotel['rooms'][0]['price']) : undefined,
      isRefundable: toBool(r.isRefundable),
      isBestDeal: toBool(r.isBestDeal),
    };
  });
}

/**
 * Builds the exact backend offer payload. Single source of truth for API shape.
 * Throws on validation failure or returns { ok: false, error } when using validate-only.
 */
export function buildOfferPayload(input: BuildOfferPayloadInput): BuildOfferPayloadResult {
  const {
    formState,
    selectedHotel,
    selectedRooms = [],
    offerType,
    locale,
    fromCityLabel = '',
    toCityLabel = '',
    uploadedMedia = [],
    cities,
  } = input;

  const form = formState as Record<string, unknown>;

  // --- Validation guards ---
  if (!form.offerType) {
    return { ok: false, error: 'offerType is required' };
  }
  if (offerType === 'hotelOnly' || offerType === 'fullPackage') {
    const hotelId =
      typeof (form.servicesIncluded as Record<string, unknown>)?.hotel === 'object' &&
        typeof ((form.servicesIncluded as Record<string, unknown>).hotel as { data?: string })?.data === 'string'
        ? ((form.servicesIncluded as Record<string, unknown>).hotel as { data: string }).data
        : selectedHotel?.id;
    if (!(typeof form.hotelCity === 'string' && String(form.hotelCity).trim())) {
      return { ok: false, error: 'hotelCity (city ID) is required for hotel-only and full-package offers' };
    }
    if (offerType === 'fullPackage') {
      const flightsArr = (form.servicesIncluded as Record<string, unknown>)?.flights as unknown[] | undefined;
      if (!Array.isArray(flightsArr) || flightsArr.length === 0) {
        return { ok: false, error: 'At least one flight is required for full-package offers' };
      }
    }
    if (hotelId) {
      const roomsFromForm = ((form.servicesIncluded as Record<string, unknown>)?.hotel as { rooms?: unknown[] })?.rooms;
      const hasRooms = (Array.isArray(selectedRooms) && selectedRooms.length > 0) || (Array.isArray(roomsFromForm) && roomsFromForm.length > 0);
      if (!hasRooms) {
        return { ok: false, error: 'At least one room is required when a hotel is selected' };
      }
    }
  }

  if (offerType === 'flightOnly' || offerType === 'fullPackage') {
    const flightsArr = (form.servicesIncluded as Record<string, unknown>)?.flights as unknown[] | undefined;
    if (!Array.isArray(flightsArr) || flightsArr.length === 0) {
      return { ok: false, error: 'At least one flight is required for flight-included offers' };
    }
    const from = form.from ?? form.fromCode;
    const to = form.to ?? form.toCode;
    if (offerType === 'flightOnly') {
      if (!(typeof to === 'string' && String(to).trim())) {
        return { ok: false, error: 'Destination (to) is required' };
      }
    } else {
      if (!(typeof from === 'string' && String(from).trim())) {
        return { ok: false, error: 'Origin (from) city ID is required' };
      }
      if (!(typeof to === 'string' && String(to).trim())) {
        return { ok: false, error: 'Destination (to) city ID is required' };
      }
    }
  }

  // --- City IDs (no duplicates: only IDs for from/to/hotelCity) ---
  const fromId =
    typeof form.from === 'string' ? form.from.trim() : typeof form.fromCode === 'string' && cities?.from
      ? cities.from.find((c) => c.code === form.fromCode)?.id ?? ''
      : '';
  const toId =
    typeof form.to === 'string' ? form.to.trim() : typeof form.toCode === 'string' && cities?.to
      ? cities.to.find((c) => c.code === form.toCode)?.id ?? ''
      : '';
  const hotelCityCodeForm = (form as Record<string, unknown>).hotelCityCode as string | undefined;
  const hotelCityList = [...(cities?.hotelCity ?? []), ...(cities?.to ?? [])];
  let hotelCityId =
    typeof form.hotelCity === 'string'
      ? form.hotelCity.trim()
      : typeof hotelCityCodeForm === 'string' &&
        hotelCityCodeForm &&
        hotelCityList.length > 0
        ? hotelCityList.find((c) => c.code === hotelCityCodeForm)?.id ?? ''
        : '';
  if (offerType === 'fullPackage' && !hotelCityId && toId) hotelCityId = toId;

  const fromCode = typeof form.fromCode === 'string' ? form.fromCode : '';
  const toCode = typeof form.toCode === 'string' ? form.toCode : '';

  // --- servicesIncluded ---
  const flightsRaw =
    offerType === 'flightOnly' || offerType === 'fullPackage'
      ? ((form.servicesIncluded as Record<string, unknown>)?.flights as unknown[]) ?? []
      : [];
  const flights: BackendFlightItem[] = flightsRaw
    .map(normalizeFlightItem)
    .filter((f): f is BackendFlightItem => f !== null);

  let hotel: BackendServicesIncludedHotel | undefined;
  const hotelData = (form.servicesIncluded as Record<string, unknown>)?.hotel as
    | { data?: string; rooms?: unknown[]; availableRoomTypes?: string[]; roomAvailability?: Record<string, number> }
    | undefined;
  const hotelIdPayload = selectedHotel?.id ?? hotelData?.data ?? '';
  if ((offerType === 'hotelOnly' || offerType === 'fullPackage') && hotelIdPayload) {
    const rooms = selectedRooms?.length ? selectedRooms : hotelData?.rooms ?? [];
    const normalizedRooms = normalizeHotelRooms(Array.isArray(rooms) ? rooms : []);
    const availableRoomTypes = Array.isArray(hotelData?.availableRoomTypes)
      ? hotelData.availableRoomTypes
      : normalizedRooms.map((r) => r.roomName).filter(Boolean);
    const roomAvailability: Record<string, number> =
      typeof hotelData?.roomAvailability === 'object' && hotelData.roomAvailability
        ? hotelData.roomAvailability
        : normalizedRooms.reduce<Record<string, number>>((acc, r) => {
          const name = r.roomName || 'Room';
          acc[name] = (acc[name] ?? 0) + 1;
          return acc;
        }, {});
    hotel = {
      data: String(hotelIdPayload),
      rooms: normalizedRooms,
      availableRoomTypes,
      roomAvailability,
    };
  }

  const servicesIncluded: BackendServicesIncluded = {
    flights: offerType === 'hotelOnly' ? [] : flights,
    ...(hotel && { hotel }),
  };

  // --- Category: array of string IDs only ---
  const categoryRaw = form.category;
  const category: string[] = Array.isArray(categoryRaw)
    ? categoryRaw
      .map((c: unknown) => (c && typeof c === 'object' && 'id' in (c as object) ? (c as { id: string }).id : c))
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
    : [];

  // --- Dates UTC ISO ---
  const startDate = toUTCISO(form.startDate);
  const endDate = toUTCISO(form.endDate);
  const expiredDate = toExpiredDateUTC(form.expiredDate);

  if (!startDate) {
    return { ok: false, error: 'startDate is required' };
  }
  if (offerType !== 'flightOnly' && !endDate) {
    return { ok: false, error: 'endDate is required for this offer type' };
  }
  if (!expiredDate) {
    return { ok: false, error: 'expiredDate is required' };
  }

  // --- Images / videos: IDs only ---
  const mediaList = Array.isArray(uploadedMedia) ? uploadedMedia : [];
  const images: string[] = mediaList
    .filter((m) => m?.type === 'image')
    .map((m) => m.id)
    .filter((id): id is string => typeof id === 'string');
  const videos: string[] = mediaList
    .filter((m) => m?.type === 'video')
    .map((m) => m.id)
    .filter((id): id is string => typeof id === 'string');

  const priceObj = form.price && typeof form.price === 'object' ? (form.price as Record<string, unknown>) : {};
  const toPayload = toId || (typeof form.to === 'string' ? form.to : '');
  const payload: BackendOfferPayload = {
    name: String(form.name ?? ''),
    nameAr: String(form.nameAr ?? ''),
    notes: form.notes != null ? String(form.notes) : form.note != null ? String(form.note) : undefined,
    price: {
      adult: toNum(priceObj.adult),
      children: toNum(priceObj.children),
      infant: toNum(priceObj.infant),
    },
    quantity: Math.max(1, toNum(form.quantity)),
    personsCount: form.personsCount != null ? toNum(form.personsCount) : undefined,
    offerType: offerType as BackendOfferPayload['offerType'],
    isRefundable: toBool(form.isRefundable),
    roundTrip: toBool(form.roundTrip),
    category,
    startDate,
    endDate: endDate || startDate,
    expiredDate,
    hour: typeof form.hour === 'string' ? form.hour : DEFAULT_HOUR,
    returnHour: typeof form.returnHour === 'string' ? form.returnHour : DEFAULT_HOUR,
    to: toPayload,
    fromLabel: fromCityLabel ? String(fromCityLabel) : undefined,
    toLabel: toCityLabel ? String(toCityLabel) : undefined,
    fromCityCode: fromCode || undefined,
    toCityCode: toCode || undefined,
    servicesIncluded,
    images,
    videos,
  };

  if (offerType !== 'hotelOnly') {
    payload.from = fromId || undefined;
  }

  if (offerType === 'hotelOnly' || offerType === 'fullPackage') {
    payload.hotelCity = hotelCityId || undefined;
  }

  if (form.agency && typeof form.agency === 'string') {
    payload.agency = form.agency;
  }

  if (payload.to === '' && offerType !== 'hotelOnly') {
    return { ok: false, error: 'Destination (to) city ID is required' };
  }

  return { ok: true, payload };
}
