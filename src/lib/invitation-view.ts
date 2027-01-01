import { copy } from "@/lib/copy/id";
import { PHOTO_WIDTHS, type PhotoRole } from "@/lib/validation/limits";
import type { EventView, InvitationView, PhotoView } from "@/templates/types";

type WeddingRow = {
  brideName: string;
  brideNickname: string;
  brideParents: string | null;
  groomName: string;
  groomNickname: string;
  groomParents: string | null;
  openingText: string | null;
  additionalInfo: string | null;
};

// Guests are never given row IDs, so `id` is optional.
type EventRow = Omit<EventView, "id"> & { id?: string };

type PhotoRow = { id?: string; role: PhotoRole; storageKey: string; width: number; height: number };

/** The largest stored size; the image loader swaps in smaller ones. */
export function toPhotoView(row: PhotoRow, alt: string): PhotoView {
  const src = `/media/${row.storageKey}/${PHOTO_WIDTHS.at(-1)}.webp`;
  return { id: row.id ?? row.storageKey, src, width: row.width, height: row.height, alt };
}

/** The one way stored rows become what templates draw. `photoRows` come in the couple's order. */
export function toInvitationView(
  wedding: WeddingRow,
  rows: EventRow[],
  photoRows: PhotoRow[] = [],
): InvitationView {
  const single = (role: PhotoRole, alt: string) => {
    const row = photoRows.find((photo) => photo.role === role);
    return row ? toPhotoView(row, alt) : null;
  };
  const events: EventView[] = rows.map((row, index) => ({
    id: row.id ?? String(index),
    name: row.name,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    timezone: row.timezone,
    venueName: row.venueName,
    address: row.address,
    mapsUrl: row.mapsUrl,
    note: row.note,
  }));
  const earliest = events.reduce<EventView | null>(
    (first, event) => (!first || event.startsAt < first.startsAt ? event : first),
    null,
  );

  return {
    bride: {
      name: wedding.brideName,
      nickname: wedding.brideNickname,
      parents: wedding.brideParents,
      photo: single("bride", copy.photos.alt(wedding.brideNickname)),
    },
    groom: {
      name: wedding.groomName,
      nickname: wedding.groomNickname,
      parents: wedding.groomParents,
      photo: single("groom", copy.photos.alt(wedding.groomNickname)),
    },
    openingText: wedding.openingText,
    additionalInfo: wedding.additionalInfo,
    events,
    mainEvent: earliest,
    photos: {
      cover: single("cover", copy.photos.coverAlt),
      gallery: photoRows
        .filter((photo) => photo.role === "gallery")
        .map((photo, index) => toPhotoView(photo, copy.photos.galleryAlt(index + 1))),
    },
  };
}
