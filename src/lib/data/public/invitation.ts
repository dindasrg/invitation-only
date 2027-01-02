import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { cache } from "react";
import { rsvpClosed } from "@/lib/datetime";
import { getDb } from "@/lib/db";
import { events, guests, photos, rsvps, weddings, wishes } from "@/lib/db/schema";
import { findGuest } from "./guest";

/** What this guest may see: no IDs and no other slugs. */
export const getInvitationBySlug = cache(async (slug: string) => {
  const guest = await findGuest(slug);
  if (!guest) return { status: "notFound" as const };
  if (guest.status !== "published") return { status: "unpublished" as const };

  const db = getDb();
  const [wedding, eventRows, photoRows, rsvp, wish, publicWishes] = await Promise.all([
    db.query.weddings.findFirst({
      where: eq(weddings.id, guest.weddingId),
      columns: { id: false, ownerId: false, status: false, createdAt: false, updatedAt: false },
    }),
    db.query.events.findMany({
      where: eq(events.weddingId, guest.weddingId),
      orderBy: asc(events.position),
      columns: { id: false, weddingId: false, position: false, createdAt: false, updatedAt: false },
    }),
    db.query.photos.findMany({
      where: eq(photos.weddingId, guest.weddingId),
      orderBy: asc(photos.position),
      columns: { role: true, storageKey: true, width: true, height: true },
    }),
    db.query.rsvps.findFirst({
      where: eq(rsvps.guestId, guest.id),
      columns: { status: true, pax: true },
    }),
    db.query.wishes.findFirst({
      where: eq(wishes.guestId, guest.id),
      columns: { message: true },
    }),
    db
      .select({ name: guests.name, message: wishes.message })
      .from(wishes)
      .innerJoin(guests, eq(guests.id, wishes.guestId))
      .where(and(eq(guests.weddingId, guest.weddingId), eq(wishes.isHidden, false)))
      .orderBy(desc(wishes.createdAt)),
  ]);
  if (!wedding) return { status: "notFound" as const };

  return {
    status: "published" as const,
    wedding,
    events: eventRows,
    photos: photoRows,
    guest: { name: guest.name, maxPax: guest.maxPax },
    responses: {
      rsvp: rsvp ?? null,
      rsvpClosed: rsvpClosed(eventRows),
      wish: wish ?? null,
      wishes: publicWishes,
    },
  };
});
