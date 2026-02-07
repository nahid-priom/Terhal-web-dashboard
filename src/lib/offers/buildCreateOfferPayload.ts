/**
 * Single source for building Create Offer payload (aligned with backend DTO).
 * Normalizes images/videos to string[] and strips UI-only fields.
 */

import type { ICreateOffer } from '@/apis/offers';

const BACKEND_STATUS_VALUES = ['pending', 'active', 'deactive', 'completed', 'expired'] as const;

export type CreateOfferFormState = {
  name: string;
  nameAr?: string;
  price: { adult?: number; children?: number; infant?: number };
  to?: string;
  toCode?: string;
  from?: string;
  fromCode?: string;
  startDate?: Date | string;
  endDate?: Date | string | null;
  expiredDate?: string;
  expireDuration?: number;
  totalPrice?: number;
  quantity?: number;
  description?: string;
  offerType?: string;
  roundTrip?: boolean;
  category?: string[] | { id: string }[];
  isRefundable?: boolean;
  note?: string;
  notes?: string;
  notesAr?: string;
  personsCount?: number;
  status?: string;
  hour?: string;
  returnHour?: string;
  toLabel?: string;
  toCityCode?: string;
  expiredHours?: number;
  terminal?: string;
  agency?: string;
  request?: string;
  servicesIncluded?: {
    flights?: unknown[];
    hotel?: {
      data?: string | unknown;
      rooms?: unknown[];
      room?: unknown[];
      availableRoomTypes?: string[];
      roomAvailability?: Record<string, number>;
    };
    activities?: unknown[];
  };
};

export type UploadedMediaItem = { id?: string; type: 'image' | 'video' };

/** Normalize file ids to string[] (accept id string or { id }). */
function normalizeFileIds(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item : typeof item === 'object' && item !== null && 'id' in item ? String((item as { id: string }).id) : null))
      .filter((id): id is string => typeof id === 'string' && id.length > 0);
  }
  return [];
}

/** Build servicesIncluded for API (flights as ids when needed, hotel shape). */
function buildServicesIncluded(
  offerType: string,
  formServices: CreateOfferFormState['servicesIncluded'],
): ICreateOffer['servicesIncluded'] {
  const base = formServices ?? { flights: [], hotel: {} };
  const out: ICreateOffer['servicesIncluded'] = {
    flights: Array.isArray(base.flights) ? base.flights : [],
    hotel: base.hotel ? { ...base.hotel } : undefined,
    activities: Array.isArray(base.activities) ? base.activities : [],
  };

  if (offerType === 'hotelOnly' && out.flights) {
    out.flights = [];
  }
  if (offerType === 'flightOnly' && out.hotel) {
    delete out.hotel;
  }

  if (Array.isArray(out.flights)) {
    out.flights = out.flights.map((f: unknown) => {
      const flight = f as Record<string, unknown>;
      return {
        ...flight,
        id: flight?.id,
        pieces: Number(flight.pieces) ?? 1,
        luggage: Number(flight.luggage) ?? 0,
      };
    });
  }

  if (out.hotel && !out.hotel.data) {
    delete out.hotel;
  }
  if (out.hotel?.data && typeof out.hotel.data === 'object' && out.hotel.data !== null && 'id' in out.hotel.data) {
    out.hotel.data = (out.hotel.data as { id: string }).id;
  }
  if (out.hotel?.rooms?.length) {
    out.hotel.availableRoomTypes = (out.hotel.rooms as { type?: string; roomName?: string }[]).map((r) => r.type ?? r.roomName ?? 'Unknown');
    out.hotel.roomAvailability = (out.hotel.rooms as { type?: string; roomName?: string; count?: number }[]).reduce(
      (acc, r) => {
        const key = r.type ?? r.roomName ?? 'Unknown';
        acc[key] = r.count ?? 1;
        return acc;
      },
      {} as Record<string, number>,
    );
  }

  return out;
}

/**
 * Build the exact payload for POST /offers.
 * Images/videos are normalized to string[]; dates to ISO; UI-only fields omitted.
 */
export function buildCreateOfferPayload(
  formState: CreateOfferFormState,
  uploadedMedia: UploadedMediaItem[],
): ICreateOffer & { notes?: string; expiredDate?: string | null; personsCount?: number } {
  const imageIds = normalizeFileIds(uploadedMedia.filter((m) => m.type === 'image').map((m) => m.id ?? m));
  const videoIds = normalizeFileIds(uploadedMedia.filter((m) => m.type === 'video').map((m) => m.id ?? m));

  const startDate = formState.startDate
    ? new Date(formState.startDate).toISOString()
    : '';
  const endDate = formState.endDate
    ? new Date(formState.endDate).toISOString()
    : undefined;
  const expiredDate = formState.expiredDate
    ? new Date(new Date(formState.expiredDate).setHours(23, 59, 0, 0)).toISOString()
    : null;

  const category = Array.isArray(formState.category)
    ? formState.category.map((c) => (typeof c === 'object' && c !== null && 'id' in c ? String((c as { id: string }).id) : String(c))).filter(Boolean)
    : undefined;

  const servicesIncluded = buildServicesIncluded(formState.offerType ?? '', formState.servicesIncluded);

  const rawStatus = formState.status ?? 'active';
  const status = BACKEND_STATUS_VALUES.includes(rawStatus as (typeof BACKEND_STATUS_VALUES)[number])
    ? (rawStatus as (typeof BACKEND_STATUS_VALUES)[number])
    : 'active';

  const payload: ICreateOffer & {
    notes?: string;
    notesAr?: string;
    expiredDate?: string | null;
    personsCount?: number;
    returnHour?: string;
    hour?: string;
    toLabel?: string;
    toCityCode?: string;
    roundTrip?: boolean;
    expiredHours?: number;
    terminal?: string;
  } = {
    name: formState.name ?? '',
    price: {
      adult: Number(formState.price?.adult) ?? 0,
      children: Number(formState.price?.children) ?? 0,
      infant: Number(formState.price?.infant) ?? 0,
    },
    to: formState.to ?? formState.toCode ?? '',
    startDate,
    images: imageIds,
    servicesIncluded,
    isRefundable: Boolean(formState.isRefundable),
    status,
    request: formState.request as ICreateOffer['request'],
    expireDuration: Number(formState.expireDuration) ?? 0,
    totalPrice: Number(formState.totalPrice) ?? 0,
    quantity: formState.quantity != null ? Number(formState.quantity) : undefined,
    description: formState.description,
    offerType: formState.offerType,
    category,
    notes: formState.notes ?? formState.note ?? undefined,
    expiredDate,
    personsCount: formState.personsCount,
  };

  if (endDate) payload.endDate = endDate;
  if (formState.from ?? formState.fromCode) payload.from = formState.from ?? formState.fromCode;
  if (videoIds.length > 0) (payload as unknown as Record<string, unknown>).videos = videoIds;
  if (formState.returnHour != null) payload.returnHour = formState.returnHour;
  if (formState.hour != null) payload.hour = formState.hour;
  if (formState.toLabel != null) payload.toLabel = formState.toLabel;
  if (formState.toCityCode != null) payload.toCityCode = formState.toCityCode;
  if (formState.roundTrip != null) payload.roundTrip = formState.roundTrip;
  if (formState.expiredHours != null) payload.expiredHours = formState.expiredHours;
  if (formState.terminal != null) payload.terminal = formState.terminal;
  if (formState.notesAr != null) payload.notesAr = formState.notesAr;
  if (formState.agency != null) payload.agency = formState.agency;

  return payload;
}
