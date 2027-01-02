import "server-only";
import { count, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { events, weddings } from "@/lib/db/schema";
import { pick } from "../pick";
import { findOwnWedding, requireWedding } from "./require-wedding";

// `status` is left out: publishing has its own rules, in `setPublished`.
const editable = [
  "templateId",
  "brideName",
  "brideNickname",
  "brideParents",
  "groomName",
  "groomNickname",
  "groomParents",
  "openingText",
  "additionalInfo",
] as const;

type WeddingInput = Pick<typeof weddings.$inferInsert, (typeof editable)[number]>;

export const getWedding = findOwnWedding;

/** Does nothing if the account already has a wedding. */
export async function createWedding(input: WeddingInput) {
  const user = await requireUser();
  await getDb()
    .insert(weddings)
    .values({ ...pick(input, editable), ownerId: user.id })
    .onConflictDoNothing({ target: weddings.ownerId });
}

export async function updateWedding(patch: Partial<WeddingInput>) {
  const wedding = await requireWedding();
  await getDb().update(weddings).set(pick(patch, editable)).where(eq(weddings.id, wedding.id));
}

/**
 * False if the invitation isn't ready: publishing needs an event. Names, and each
 * event's date, venue and address, are already required by their forms.
 */
export async function setPublished(published: boolean) {
  const wedding = await requireWedding();
  const db = getDb();
  if (published) {
    const [{ total }] = await db.select({ total: count() }).from(events).where(eq(events.weddingId, wedding.id));
    if (total === 0) return false;
  }
  await db
    .update(weddings)
    .set({ status: published ? "published" : "draft" })
    .where(eq(weddings.id, wedding.id));
  return true;
}
