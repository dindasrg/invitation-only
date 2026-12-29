import type { EventView, InvitationView } from "@/templates/types";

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

/** The one way stored rows become what templates draw. Photos arrive in Phase 5. */
export function toInvitationView(wedding: WeddingRow, rows: EventRow[]): InvitationView {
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
      photo: null,
    },
    groom: {
      name: wedding.groomName,
      nickname: wedding.groomNickname,
      parents: wedding.groomParents,
      photo: null,
    },
    openingText: wedding.openingText,
    additionalInfo: wedding.additionalInfo,
    events,
    mainEvent: earliest,
    photos: { cover: null, gallery: [] },
  };
}
