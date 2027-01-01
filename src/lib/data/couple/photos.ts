import "server-only";
import { and, asc, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { photos } from "@/lib/db/schema";
import { MAX_GALLERY_PHOTOS, type PhotoRole } from "@/lib/validation/limits";
import { deleteFiles, makeVersions, saveFiles } from "../photo-files";
import { requireWedding } from "./require-wedding";

export async function listPhotos() {
  const wedding = await requireWedding();
  return getDb().query.photos.findMany({
    where: eq(photos.weddingId, wedding.id),
    orderBy: asc(photos.position),
  });
}

/**
 * Stores a photo. A new cover or portrait replaces the old one; gallery photos
 * go at the end, up to the limit.
 */
export async function addPhoto(role: PhotoRole, bytes: ArrayBuffer) {
  const wedding = await requireWedding();
  const db = getDb();
  const sameRole = and(eq(photos.weddingId, wedding.id), eq(photos.role, role));

  // Checked early so a full gallery costs no image processing.
  if (role === "gallery") {
    const [{ total }] = await db.select({ total: count() }).from(photos).where(sameRole);
    if (total >= MAX_GALLERY_PHOTOS) return "full" as const;
  }

  const versions = await makeVersions(bytes);
  if (!versions) return "invalid" as const;
  const { files, width, height } = versions;
  const storageKey = `${wedding.id}/${crypto.randomUUID()}`;

  try {
    await saveFiles(storageKey, files);
    if (role === "gallery") {
      // One statement, so two uploads at once can't both take the last place.
      const result = await db.run(sql`
        INSERT INTO photos (id, wedding_id, role, storage_key, width, height, position, created_at)
        SELECT ${crypto.randomUUID()}, ${wedding.id}, ${role}, ${storageKey}, ${width}, ${height},
               COALESCE(MAX(position), -1) + 1, ${Date.now()}
        FROM photos WHERE wedding_id = ${wedding.id} AND role = ${role}
        HAVING COUNT(*) < ${MAX_GALLERY_PHOTOS}
      `);
      if (!result.meta.changes) {
        await deleteFiles([storageKey]);
        return "full" as const;
      }
    } else {
      const [replaced] = await db.batch([
        db.delete(photos).where(sameRole).returning({ storageKey: photos.storageKey }),
        db.insert(photos).values({ weddingId: wedding.id, role, storageKey, width, height, position: 0 }),
      ]);
      await deleteFiles(replaced.map((row) => row.storageKey));
    }
  } catch (error) {
    // Unless the row was saved, nothing points at these files.
    const saved = await db.query.photos.findFirst({ where: eq(photos.storageKey, storageKey) });
    if (!saved) await deleteFiles([storageKey]);
    throw error;
  }
  return "ok" as const;
}

/** Swaps a gallery photo with its neighbour. Positions are rewritten so they stay distinct. */
export async function movePhoto(id: string, direction: "earlier" | "later") {
  const wedding = await requireWedding();
  const rows = (await listPhotos()).filter((row) => row.role === "gallery");
  const from = rows.findIndex((row) => row.id === id);
  const to = from + (direction === "earlier" ? -1 : 1);
  if (from < 0 || to < 0 || to >= rows.length) return false;
  [rows[from], rows[to]] = [rows[to], rows[from]];

  const db = getDb();
  const [first, ...rest] = rows.map((row, position) =>
    db
      .update(photos)
      .set({ position })
      .where(and(eq(photos.id, row.id), eq(photos.weddingId, wedding.id))),
  );
  await db.batch([first, ...rest]);
  return true;
}

/** False if this couple has no such photo. */
export async function deletePhoto(id: string) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .delete(photos)
    .where(and(eq(photos.id, id), eq(photos.weddingId, wedding.id)))
    .returning({ storageKey: photos.storageKey });
  await deleteFiles(rows.map((row) => row.storageKey));
  return rows.length > 0;
}
