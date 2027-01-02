import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { guests } from "@/lib/db/schema";
import { guestSlug } from "@/lib/slug";
import { pick } from "../pick";
import { requireWedding } from "./require-wedding";

// The slug is never editable, so a sent link keeps working.
const editable = ["name", "maxPax"] as const;

type GuestInput = Pick<typeof guests.$inferInsert, (typeof editable)[number]>;

export async function listGuests() {
  const wedding = await requireWedding();
  return getDb().query.guests.findMany({
    where: eq(guests.weddingId, wedding.id),
    orderBy: asc(guests.createdAt),
  });
}

/** Adds all the guests or none, keeping the order they were given in. */
export async function createGuests(names: string[], maxPax: number) {
  const wedding = await requireWedding();
  const now = Date.now();
  const rows = names.map((name, index) => ({
    ...pick({ name, maxPax }, editable),
    // A slug collision (1 in 2^50) fails the unique index; the couple can simply retry.
    slug: guestSlug(name),
    weddingId: wedding.id,
    // The list is sorted by this, so rows added together must differ.
    createdAt: new Date(now + index),
  }));

  const db = getDb();
  // D1 allows 100 bound parameters per query, and a row takes 7.
  const chunks = Array.from({ length: Math.ceil(rows.length / 14) }, (_, i) => rows.slice(i * 14, i * 14 + 14));
  const [first, ...rest] = chunks.map((chunk) => db.insert(guests).values(chunk));
  if (first) await db.batch([first, ...rest]);
}

export async function updateGuest(id: string, patch: Partial<GuestInput>) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .update(guests)
    .set(pick(patch, editable))
    .where(and(eq(guests.id, id), eq(guests.weddingId, wedding.id)))
    .returning({ id: guests.id });
  return rows.length > 0;
}

export async function deleteGuest(id: string) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .delete(guests)
    .where(and(eq(guests.id, id), eq(guests.weddingId, wedding.id)))
    .returning({ id: guests.id });
  return rows.length > 0;
}
