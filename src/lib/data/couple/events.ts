import "server-only";
import { and, asc, eq, max } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { pick } from "../pick";
import { requireWedding } from "./require-wedding";

const editable = [
  "name",
  "startsAt",
  "endsAt",
  "timezone",
  "venueName",
  "address",
  "mapsUrl",
  "note",
  "position",
] as const;

type EventInput = Omit<Pick<typeof events.$inferInsert, (typeof editable)[number]>, "position">;

export async function listEvents() {
  const wedding = await requireWedding();
  return getDb().query.events.findMany({
    where: eq(events.weddingId, wedding.id),
    orderBy: asc(events.position),
  });
}

/** Adds the event at the end and returns its ID. */
export async function createEvent(input: EventInput) {
  const wedding = await requireWedding();
  const db = getDb();
  const [last] = await db
    .select({ position: max(events.position) })
    .from(events)
    .where(eq(events.weddingId, wedding.id));
  const values = { ...input, position: (last?.position ?? -1) + 1 };
  const [row] = await db
    .insert(events)
    .values({ ...pick(values, editable), weddingId: wedding.id })
    .returning({ id: events.id });
  return row.id;
}

/** False if this couple has no such event. */
export async function updateEvent(id: string, patch: Partial<EventInput & { position: number }>) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .update(events)
    .set(pick(patch, editable))
    .where(and(eq(events.id, id), eq(events.weddingId, wedding.id)))
    .returning({ id: events.id });
  return rows.length > 0;
}

export async function deleteEvent(id: string) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .delete(events)
    .where(and(eq(events.id, id), eq(events.weddingId, wedding.id)))
    .returning({ id: events.id });
  return rows.length > 0;
}
