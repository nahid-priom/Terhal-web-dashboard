/**
 * Create Offer upload constraints (aligned with backend).
 * Used for file picker restriction and pre-upload validation.
 */

export const CREATE_OFFER_IMAGE_MAX_MB = 10;
export const CREATE_OFFER_VIDEO_MAX_MB = 50;

/** MIME types accepted for Create Offer images (PNG/JPG/JPEG only). */
export const CREATE_OFFER_IMAGE_ACCEPT = 'image/png,image/jpeg,image/jpg';

/** MIME types accepted for Create Offer videos. */
export const CREATE_OFFER_VIDEO_ACCEPT = 'video/mp4,video/webm,video/ogg';

/** All allowed MIME types for Create Offer (images + videos). No PDF. */
export const CREATE_OFFER_UPLOAD_ACCEPT = `${CREATE_OFFER_IMAGE_ACCEPT},${CREATE_OFFER_VIDEO_ACCEPT}`;

export const CREATE_OFFER_IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/jpg'] as const;
export const CREATE_OFFER_VIDEO_MIMES = ['video/mp4', 'video/webm', 'video/ogg'] as const;

export function isCreateOfferImageMime(type: string): boolean {
  return CREATE_OFFER_IMAGE_MIMES.includes(type as (typeof CREATE_OFFER_IMAGE_MIMES)[number]);
}

export function isCreateOfferVideoMime(type: string): boolean {
  return CREATE_OFFER_VIDEO_MIMES.includes(type as (typeof CREATE_OFFER_VIDEO_MIMES)[number]);
}

export function getCreateOfferMaxSizeMB(mime: string): number {
  return isCreateOfferVideoMime(mime) ? CREATE_OFFER_VIDEO_MAX_MB : CREATE_OFFER_IMAGE_MAX_MB;
}
