

import { z } from 'zod';

const priceSchema = z.object({
  adult: z.number(),
  children: z.number(),
  infant: z.number(),
});


const servicesIncludedSchema = z.object({
  flights: z.array(z.unknown()).optional().default([]),
  hotel: z
    .object({
      data: z.union([z.string(), z.object({ id: z.string() })]).optional(),
      roomType: z.string().optional(),
      roomAvailability: z.record(z.number()).optional(),
      room: z.array(z.unknown()).optional(),
      rooms: z.array(z.unknown()).optional(),
      availableRoomTypes: z.array(z.string()).optional(),
    })
    .optional(),
  activities: z.array(z.string()).optional().default([]),
});

export const createOfferPayloadSchema = z
  .object({
    name: z.string().min(1, 'name is required'),
    price: priceSchema,
    to: z.string().min(1, 'to (destination) is required'),
    startDate: z.string().min(1, 'startDate is required'),
    images: z.array(z.string()).min(1, 'at least one image is required'),
    videos: z.array(z.string()).max(3, 'videos: max 3').optional().default([]),
    servicesIncluded: servicesIncludedSchema,
    isRefundable: z.boolean(),
    status: z.enum(['pending', 'active', 'deactive', 'completed', 'expired']).optional().default('active'),
    endDate: z.string().optional(),
    from: z.string().optional(),
    agency: z.string().optional(),
    offerType: z.enum(['flightOnly', 'hotelOnly', 'fullPackage']).optional(),
    category: z.array(z.string()).optional(),
    request: z.string().optional(),
    returnHour: z.string().optional(),
    hour: z.string().optional(),
    toLabel: z.string().optional(),
    toCityCode: z.string().optional(),
    roundTrip: z.boolean().optional(),
    expiredDate: z.string().nullable().optional(),
    description: z.string().optional(),
    expiredHours: z.number().optional(),
    expireDuration: z.number().optional(),
    totalPrice: z.number().optional(),
    quantity: z.number().optional(),
    personsCount: z.number().optional(),
    terminal: z.string().optional(),
    notes: z.string().optional(),
    notesAr: z.string().optional(),
  })
  .strict();

export type CreateOfferPayloadInput = z.infer<typeof createOfferPayloadSchema>;

export function validateCreateOfferPayload(
  payload: unknown,
): { success: true; data: CreateOfferPayloadInput } | { success: false; errors: { field: string; message: string }[] } {
  const result = createOfferPayloadSchema.safeParse(payload);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors = result.error.flatten().fieldErrors;
  const list: { field: string; message: string }[] = [];
  for (const [field, messages] of Object.entries(errors)) {
    const msg = Array.isArray(messages) ? messages[0] : messages;
    if (msg) list.push({ field, message: msg });
  }
  return { success: false, errors: list };
}
