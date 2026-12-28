import "server-only";
import { getDb } from "@/lib/db";
import { rsvps, wishes } from "@/lib/db/schema";
import { findPublishedGuest } from "./guest";

export const wishMaxLength = 500;

/** False if the link can't answer or the input breaks a limit. */
export async function saveRsvp(slug: string, input: { status: "attending" | "declined"; pax: number }) {
  const guest = await findPublishedGuest(slug);
  if (!guest) return false;

  const { status } = input;
  if (status !== "attending" && status !== "declined") return false;
  const pax = status === "attending" ? input.pax : 0;
  if (status === "attending" && !(Number.isInteger(pax) && pax >= 1 && pax <= guest.maxPax)) {
    return false;
  }

  await getDb()
    .insert(rsvps)
    .values({ guestId: guest.id, status, pax })
    .onConflictDoUpdate({ target: rsvps.guestId, set: { status, pax, updatedAt: new Date() } });
  return true;
}

export async function saveWish(slug: string, input: { message: string }) {
  const guest = await findPublishedGuest(slug);
  if (!guest || typeof input.message !== "string") return false;

  const message = input.message.trim();
  if (!message || message.length > wishMaxLength) return false;

  await getDb()
    .insert(wishes)
    .values({ guestId: guest.id, message })
    // isHidden is not reset: editing a hidden wish doesn't bring it back.
    .onConflictDoUpdate({ target: wishes.guestId, set: { message, updatedAt: new Date() } });
  return true;
}
