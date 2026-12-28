import "server-only";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/lib/db";
import { guests, weddings } from "@/lib/db/schema";
import { slugPattern } from "@/lib/slug";

/**
 * The only way into this folder is a full guest slug.
 * The IDs returned here stay on the server.
 */
export const findGuest = cache(async (slug: string) => {
  if (typeof slug !== "string" || slug.length > 60 || !slugPattern.test(slug)) return null;
  const [row] = await getDb()
    .select({
      id: guests.id,
      weddingId: guests.weddingId,
      name: guests.name,
      maxPax: guests.maxPax,
      status: weddings.status,
    })
    .from(guests)
    .innerJoin(weddings, eq(weddings.id, guests.weddingId))
    .where(eq(guests.slug, slug));
  return row ?? null;
});

/** For writes: null unless the link is valid and the invitation is published. */
export async function findPublishedGuest(slug: string) {
  const guest = await findGuest(slug);
  return guest?.status === "published" ? guest : null;
}
