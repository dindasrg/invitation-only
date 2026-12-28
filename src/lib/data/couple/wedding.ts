import "server-only";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { weddings } from "@/lib/db/schema";
import { pick } from "../pick";
import { findOwnWedding, requireWedding } from "./require-wedding";

// `status` is left out: publishing has its own rules (Phase 6).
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
