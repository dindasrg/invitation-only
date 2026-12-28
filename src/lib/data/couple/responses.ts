import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { guests, rsvps, wishes } from "@/lib/db/schema";
import { requireWedding } from "./require-wedding";

/** RSVPs and wishes have no wedding column, so they are matched through this couple's guests. */
function ownGuest(weddingId: string, guestId: string) {
  return getDb()
    .select({ id: guests.id })
    .from(guests)
    .where(and(eq(guests.id, guestId), eq(guests.weddingId, weddingId)));
}

export async function listResponses() {
  const wedding = await requireWedding();
  return getDb()
    .select({
      guestId: guests.id,
      name: guests.name,
      rsvpStatus: rsvps.status,
      pax: rsvps.pax,
      wish: wishes.message,
      wishHidden: wishes.isHidden,
    })
    .from(guests)
    .leftJoin(rsvps, eq(rsvps.guestId, guests.id))
    .leftJoin(wishes, eq(wishes.guestId, guests.id))
    .where(eq(guests.weddingId, wedding.id))
    .orderBy(asc(guests.createdAt));
}

export async function resetRsvp(guestId: string) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .delete(rsvps)
    .where(inArray(rsvps.guestId, ownGuest(wedding.id, guestId)))
    .returning({ guestId: rsvps.guestId });
  return rows.length > 0;
}

export async function setWishHidden(guestId: string, hidden: boolean) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .update(wishes)
    .set({ isHidden: hidden })
    .where(inArray(wishes.guestId, ownGuest(wedding.id, guestId)))
    .returning({ guestId: wishes.guestId });
  return rows.length > 0;
}

export async function deleteWish(guestId: string) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .delete(wishes)
    .where(inArray(wishes.guestId, ownGuest(wedding.id, guestId)))
    .returning({ guestId: wishes.guestId });
  return rows.length > 0;
}
