import "server-only";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { weddings } from "@/lib/db/schema";

/*
 * Data access rules (D1 has no row-level security):
 * - every function in this folder derives the wedding from the session;
 * - none accepts a wedding or owner ID;
 * - every query filters by the derived ID, also when a child ID is given.
 */

/** The signed-in couple's wedding, or null if they haven't created one. */
export const findOwnWedding = cache(async () => {
  const user = await requireUser();
  const wedding = await getDb().query.weddings.findFirst({ where: eq(weddings.ownerId, user.id) });
  return wedding ?? null;
});

export async function requireWedding() {
  const wedding = await findOwnWedding();
  if (!wedding) throw new Error("This account has no wedding yet");
  return wedding;
}
