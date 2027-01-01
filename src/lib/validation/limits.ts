export const MAX_EVENTS = 10;
export const MAX_GALLERY_PHOTOS = 30;
/** Per file, after the browser has resized it. */
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
/** Stored sizes of every photo, smallest first. The browser resizes to the largest. */
export const PHOTO_WIDTHS = [480, 1080, 1920] as const;
export const PHOTO_ROLES = ["cover", "bride", "groom", "gallery"] as const;
export type PhotoRole = (typeof PHOTO_ROLES)[number];

export const maxLength = {
  name: 100,
  nickname: 30,
  parents: 200,
  openingText: 600,
  additionalInfo: 1000,
  eventName: 80,
  venueName: 120,
  address: 300,
  mapsUrl: 500,
  note: 300,
} as const;
