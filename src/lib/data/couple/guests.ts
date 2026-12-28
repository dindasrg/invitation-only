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

export async function createGuest(input: GuestInput) {
  const wedding = await requireWedding();
  const [row] = await getDb()
    .insert(guests)
    // A slug collision (1 in 2^50) fails the unique index; the couple can simply retry.
    .values({ ...pick(input, editable), slug: guestSlug(input.name), weddingId: wedding.id })
    .returning({ id: guests.id, slug: guests.slug });
  return row;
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
