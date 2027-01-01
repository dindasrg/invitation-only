"use server";

import { refresh } from "next/cache";
import { copy } from "@/lib/copy/id";
import { createGuests, deleteGuest, updateGuest } from "@/lib/data/couple/guests";
import { addGuestsSchema, guestSchema } from "@/lib/validation/guest";
import type { ActionResult } from "@/templates/types";

/*
 * Anyone can call these directly, so every input is checked here. Which wedding
 * the guests belong to is decided inside lib/data/couple.
 */

const fail = (message: string): ActionResult => ({ ok: false, message });

function done(): ActionResult {
  refresh();
  return { ok: true };
}

export async function addGuests(names: string[], maxPax: number): Promise<ActionResult> {
  const result = addGuestsSchema.safeParse({ names, maxPax });
  if (!result.success) return fail(result.error.issues[0].message);
  await createGuests(result.data.names, result.data.maxPax);
  return done();
}

export async function saveGuest(id: string, form: FormData): Promise<ActionResult> {
  const result = guestSchema.safeParse(Object.fromEntries(form));
  if (!result.success) {
    const fieldErrors = { [String(result.error.issues[0].path[0])]: result.error.issues[0].message };
    return { ok: false, message: copy.wedding.checkFields, fieldErrors };
  }
  if (!(await updateGuest(String(id), result.data))) return fail(copy.guests.missing);
  return done();
}

export async function removeGuest(id: string): Promise<ActionResult> {
  if (!(await deleteGuest(String(id)))) return fail(copy.guests.missing);
  return done();
}
