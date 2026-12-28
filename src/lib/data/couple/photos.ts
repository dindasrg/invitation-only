import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { photos } from "@/lib/db/schema";
import { pick } from "../pick";
import { requireWedding } from "./require-wedding";

const editable = ["role", "storageKey", "width", "height", "position"] as const;

type PhotoInput = Pick<typeof photos.$inferInsert, (typeof editable)[number]>;

export async function listPhotos() {
  const wedding = await requireWedding();
  return getDb().query.photos.findMany({
    where: eq(photos.weddingId, wedding.id),
    orderBy: asc(photos.position),
  });
}

/** `storageKey` must be made on the server, under this wedding's folder. */
export async function addPhoto(input: PhotoInput) {
  const wedding = await requireWedding();
  if (!input.storageKey.startsWith(`${wedding.id}/`)) throw new Error("Foreign storage key");
  await getDb()
    .insert(photos)
    .values({ ...pick(input, editable), weddingId: wedding.id });
}

/** Returns the storage key so the caller can remove the files, or null if not found. */
export async function deletePhoto(id: string) {
  const wedding = await requireWedding();
  const [row] = await getDb()
    .delete(photos)
    .where(and(eq(photos.id, id), eq(photos.weddingId, wedding.id)))
    .returning({ storageKey: photos.storageKey });
  return row?.storageKey ?? null;
}
