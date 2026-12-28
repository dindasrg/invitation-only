import "server-only";
import { and, asc, count, eq, max } from "drizzle-orm";
import { MAX_EVENTS } from "@/lib/validation/limits";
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

/** Adds the event at the end and returns its ID, or null if the limit is reached. */
export async function createEvent(input: EventInput) {
  const wedding = await requireWedding();
  const db = getDb();
  const [last] = await db
    .select({ position: max(events.position), total: count() })
    .from(events)
    .where(eq(events.weddingId, wedding.id));
  if (last.total >= MAX_EVENTS) return null;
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

/** Swaps the event with its neighbour. Positions are rewritten so they stay distinct. */
export async function moveEvent(id: string, direction: "up" | "down") {
  const wedding = await requireWedding();
  const rows = await listEvents();
  const from = rows.findIndex((row) => row.id === id);
  const to = from + (direction === "up" ? -1 : 1);
  if (from < 0 || to < 0 || to >= rows.length) return false;
  [rows[from], rows[to]] = [rows[to], rows[from]];

  const db = getDb();
  const [first, ...rest] = rows.map((row, position) =>
    db
      .update(events)
      .set({ position })
      .where(and(eq(events.id, row.id), eq(events.weddingId, wedding.id))),
  );
  await db.batch([first, ...rest]);
  return true;
}

export async function deleteEvent(id: string) {
  const wedding = await requireWedding();
  const rows = await getDb()
    .delete(events)
    .where(and(eq(events.id, id), eq(events.weddingId, wedding.id)))
    .returning({ id: events.id });
  return rows.length > 0;
}
