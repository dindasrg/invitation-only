import type { FC } from "react";

export type TimeZone = "Asia/Jakarta" | "Asia/Makassar" | "Asia/Jayapura";

export type PhotoView = { id: string; src: string; width: number; height: number; alt: string };

export type PersonView = {
  name: string;
  nickname: string;
  parents: string | null;
  photo: PhotoView | null;
};

export type EventView = {
  id: string;
  name: string;
  startsAt: number; // UTC ms
  endsAt: number | null;
  timezone: TimeZone;
  venueName: string;
  address: string;
  mapsUrl: string | null;
  note: string | null;
};

export type InvitationView = {
  bride: PersonView;
  groom: PersonView;
  openingText: string | null;
  additionalInfo: string | null;
  events: EventView[]; // in the couple's order
  mainEvent: EventView | null; // earliest
  photos: { cover: PhotoView | null; gallery: PhotoView[] };
};

export type GuestView = { name: string; maxPax: number };
export type RsvpView = { status: "attending" | "declined"; pax: number };
export type WishView = { message: string };
export type PublicWish = { id: string; name: string; message: string };

export type ActionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export type GuestActions = {
  rsvp: (input: RsvpView) => Promise<ActionResult>;
  wish: (input: WishView) => Promise<ActionResult>;
};

export type CoverProps = { invitation: InvitationView; guest: GuestView };

export type TemplateProps = CoverProps & {
  responses: {
    rsvp: RsvpView | null;
    rsvpClosed?: boolean;
    wish: WishView | null;
    wishes: PublicWish[];
  };
  /** null in demo and preview: forms don't submit. */
  actions: GuestActions | null;
};

export type TemplateDefinition = {
  id: string;
  name: string;
  tagline: string;
  load: () => Promise<{ Template: FC<TemplateProps>; Cover: FC<CoverProps> }>;
};
