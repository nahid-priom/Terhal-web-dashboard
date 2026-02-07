# Create Offer — API Schema & Conventions

**Purpose:** Single source of truth for the Create Offer payload (POST `/offers`). Use this document when extending the offer flow, adding fields, or aligning frontend/backend.

**Audience:** Frontend and backend engineers, QA.

**Last aligned with backend:** See backend OpenAPI/JSON schema for `POST /offers`.

---

## 1. Overview

| Item | Value |
|------|--------|
| **Endpoint** | `POST /offers` |
| **Content-Type** | `application/json` |
| **Frontend payload builder** | `src/lib/offers/buildCreateOfferPayload.ts` |
| **Frontend validation (Zod)** | `src/lib/offers/createOffer.schema.ts` |
| **Upload constraints** | `src/lib/offers/createOffer.constants.ts` |

Payload must match the backend DTO exactly. No extra top-level keys unless the backend schema is updated. Unknown keys may result in `400` when backend uses `forbidNonWhitelisted`.

---

## 2. Required Fields

| Field | Type | Validation | Description |
|-------|------|------------|-------------|
| `name` | `string` | Non-empty | Offer display name |
| `price` | `object` | See below | Price per person type |
| `to` | `string` | Non-empty (ObjectId or code) | Destination location id/code |
| `startDate` | `string` | ISO 8601 date-time | Offer start |
| `images` | `string[]` | `minItems: 1` | Image file ObjectIds (from `/files/upload`) |
| `servicesIncluded` | `object` | Required; structure below | Flights, hotel, activities |
| `isRefundable` | `boolean` | — | Whether the offer is refundable |

**price**

| Key | Type |
|-----|------|
| `adult` | `number` |
| `children` | `number` |
| `infant` | `number` |

---

## 3. Optional Fields

| Field | Type | Notes |
|-------|------|--------|
| `from` | `string` | Origin (ObjectId/code); used for flight/full-package |
| `endDate` | `string` | ISO 8601; optional for one-way |
| `videos` | `string[]` | Max **3** items; ObjectIds from `/files/upload` |
| `agency` | `string` | ObjectId of agency (e.g. when admin creates for agency) |
| `offerType` | `"flightOnly" \| "hotelOnly" \| "fullPackage"` | Package type |
| `status` | `"pending" \| "active" \| "deactive" \| "completed" \| "expired"` | Default: `"active"` |
| `category` | `string[]` | Category ObjectIds |
| `request` | `string` | Request id (e.g. short code `RBVNY`) when created from a request |
| `returnHour` | `string` | Passthrough (FE); e.g. `"14:30"` |
| `hour` | `string` | Passthrough (FE); e.g. `"10:00"` |
| `toLabel` | `string` | Passthrough; display label for destination |
| `toCityCode` | `string` | Passthrough; e.g. `"KWI"` |
| `roundTrip` | `boolean` | Round-trip flag |
| `expiredDate` | `string \| null` | ISO 8601; offer expiration |
| `description` | `string` | Offer description |
| `expiredHours` | `number` | Expiration in hours |
| `expireDuration` | `number` | Expiration duration (e.g. minutes from request) |
| `totalPrice` | `number` | Total price |
| `quantity` | `number` | Available quantity |
| `personsCount` | `number` | Min persons to book |
| `terminal` | `string` | Terminal info |
| `notes` | `string` | Notes (e.g. EN) |
| `notesAr` | `string` | Notes (e.g. AR) |

---

## 4. servicesIncluded

| Key | Type | Description |
|-----|------|-------------|
| `flights` | `array` | Flight objects or ObjectIds; can be empty |
| `hotel` | `object` | See below; omit for flight-only |
| `activities` | `string[]` | Optional activity ids/labels |

**hotel**

| Key | Type | Description |
|-----|------|-------------|
| `data` | `string` | Hotel ObjectId |
| `roomType` | `string` | Optional |
| `roomAvailability` | `Record<string, number>` | Room type → count |
| `room` | `array` | HotelRoomDto[] (legacy) |
| `rooms` | `array` | HotelRoomDto[] |
| `availableRoomTypes` | `string[]` | Optional; FE/backend convention |

---

## 5. File Upload (Create Offer)

Files are uploaded via `POST /files/upload`; returned `id` is used in `images` / `videos`.

| Media | Allowed types | Max size | Max count |
|-------|----------------|----------|-----------|
| **Images** | PNG, JPG, JPEG | 10 MB each | ≥ 1 (required) |
| **Videos** | MP4, WebM, OGG | 50 MB each | 3 |

- **PDF is not used** in the Create Offer flow.
- Frontend validates type and size before calling upload; invalid files are rejected with a toast.

---

## 6. Payload Shape Examples

**Minimal (required only)**

```json
{
  "name": "Summer Deal",
  "price": { "adult": 100, "children": 50, "infant": 0 },
  "to": "507f1f77bcf86cd799439012",
  "startDate": "2024-06-15T00:00:00.000Z",
  "images": ["6984b9f55f338d10c7e030c0"],
  "servicesIncluded": { "flights": [], "activities": [] },
  "isRefundable": false
}
```

**With optional and passthrough**

```json
{
  "name": "Full Package",
  "price": { "adult": 200, "children": 100, "infant": 0 },
  "from": "507f1f77bcf86cd799439011",
  "to": "507f1f77bcf86cd799439012",
  "startDate": "2024-06-15T00:00:00.000Z",
  "endDate": "2024-06-20T00:00:00.000Z",
  "images": ["6984b9f55f338d10c7e030c0", "6984ba025f338d10c7e030e3"],
  "videos": ["6984b9f55f338d10c7e030c0"],
  "offerType": "fullPackage",
  "status": "active",
  "category": ["507f1f77bcf86cd799439014"],
  "servicesIncluded": {
    "flights": [{ "id": "..." }],
    "hotel": { "data": "507f...", "rooms": [], "roomAvailability": {} },
    "activities": []
  },
  "isRefundable": true,
  "toLabel": "Kuwait City",
  "toCityCode": "KWI",
  "roundTrip": true,
  "expiredDate": "2024-07-01T23:59:00.000Z",
  "notes": "Special instructions"
}
```

---

## 7. Validation & Errors

**Frontend (before submit)**

- `buildCreateOfferPayload()` builds the payload from form state and uploaded media.
- `validateCreateOfferPayload(payload)` runs Zod; on failure, errors are shown (e.g. toast) and submit is blocked.

**Backend (400)**

Expected error body when validation fails:

```json
{
  "code": "VALIDATION_ERROR",
  "errors": [
    { "field": "images", "message": "images must have at least 1 item" }
  ]
}
```

Frontend displays `errors[].field` and `errors[].message` on submit failure.

---

## 8. Extending the Schema

When adding or changing fields:

1. **Backend first:** Update the backend DTO and validation (and OpenAPI/JSON schema if present).
2. **Frontend Zod:** Add or adjust the field in `src/lib/offers/createOffer.schema.ts` (required vs optional, type, enum).
3. **Payload builder:** In `buildCreateOfferPayload.ts`, read from form state and set the new field on the payload; update `CreateOfferFormState` if needed.
4. **Form UI:** If the field is user-editable, add it to the Create Offer form and default values.
5. **This doc:** Update the tables and examples above; add a short note in the changelog below.

**Changelog (extensions)**

| Date | Change |
|------|--------|
| — | Initial schema aligned with backend JSON schema; status enum, offerType enum, passthrough fields. |

---

## 9. References

- Backend: Create Offer DTO / OpenAPI for `POST /offers`
- Frontend: `src/apis/offers.ts` (`ICreateOffer`), `src/lib/offers/*`
