"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { createEvent, deleteEvent, listEvents, moveEvent, updateEvent } from "@/lib/data/couple/events";
import { createWedding, getWedding, setPublished, updateWedding } from "@/lib/data/couple/wedding";
import { copy } from "@/lib/copy/id";
import { MAX_EVENTS } from "@/lib/validation/limits";
import { createWeddingSchema, detailsSchema, eventSchema } from "@/lib/validation/wedding";
import { getTemplate } from "@/templates/registry";
import type { ActionResult } from "@/templates/types";

/*
 * Anyone can call these directly, so every input is checked here. Who is signed
 * in, and which wedding is theirs, is decided inside lib/data/couple.
 */

function parse<T extends z.ZodType>(schema: T, form: FormData) {
  const result = schema.safeParse(Object.fromEntries(form));
  if (result.success) return { data: result.data, failure: null };
  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
  const failure: ActionResult = { ok: false, message: copy.wedding.checkFields, fieldErrors };
  return { data: null, failure };
}

const fail = (message: string): ActionResult => ({ ok: false, message });

function done(): ActionResult {
  refresh();
  return { ok: true };
}

export async function createWeddingAction(form: FormData): Promise<ActionResult> {
  const { data, failure } = parse(createWeddingSchema, form);
  if (failure) return failure;
  if (!getTemplate(data.templateId)) return fail(copy.wedding.saveFailed);
  await createWedding(data);
  redirect("/dashboard");
}

export async function saveDetails(form: FormData): Promise<ActionResult> {
  const { data, failure } = parse(detailsSchema, form);
  if (failure) return failure;
  await updateWedding(data);
  return done();
}

export async function switchTemplate(templateId: string): Promise<ActionResult> {
  if (typeof templateId !== "string" || !getTemplate(templateId)) return fail(copy.wedding.saveFailed);
  await updateWedding({ templateId });
  return done();
}

export async function publishWedding(published: boolean): Promise<ActionResult> {
  if (typeof published !== "boolean") return fail(copy.wedding.saveFailed);
  if (!(await setPublished(published))) return fail(copy.publish.needsEvent);
  return done();
}

/** `id` is null for a new event. */
export async function saveEvent(id: string | null, form: FormData): Promise<ActionResult> {
  const { data, failure } = parse(eventSchema, form);
  if (failure) return failure;
  if (id === null) {
    if (!(await createEvent(data))) return fail(copy.events.limit(MAX_EVENTS));
  } else if (!(await updateEvent(String(id), data))) {
    return fail(copy.events.missing);
  }
  return done();
}

export async function reorderEvent(id: string, direction: "up" | "down"): Promise<ActionResult> {
  if (direction !== "up" && direction !== "down") return fail(copy.wedding.saveFailed);
  await moveEvent(String(id), direction);
  return done();
}

export async function removeEvent(id: string): Promise<ActionResult> {
  const [wedding, events] = await Promise.all([getWedding(), listEvents()]);
  if (wedding?.status === "published" && events.length <= 1) return fail(copy.events.lastPublished);
  if (!(await deleteEvent(String(id)))) return fail(copy.events.missing);
  return done();
}
