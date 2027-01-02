"use server";

import { refresh } from "next/cache";
import { copy } from "@/lib/copy/id";
import { saveRsvp, saveWish } from "@/lib/data/public/responses";
import { rsvpSchema, wishSchema } from "@/lib/validation/response";
import type { ActionResult, RsvpView, WishView } from "@/templates/types";

/*
 * For guests, who don't sign in: the link is the permission. Anyone can call
 * these directly, so the input is checked here and the link in lib/data/public.
 */

const fail = (message: string): ActionResult => ({ ok: false, message });

function done(): ActionResult {
  refresh();
  return { ok: true };
}

export async function submitRsvp(slug: string, input: RsvpView): Promise<ActionResult> {
  const result = rsvpSchema.safeParse(input);
  if (!result.success || !(await saveRsvp(slug, result.data))) return fail(copy.invitation.rejected);
  return done();
}

export async function submitWish(slug: string, input: WishView): Promise<ActionResult> {
  const result = wishSchema.safeParse(input);
  if (!result.success) return fail(result.error.issues[0].message);
  if (!(await saveWish(slug, result.data))) return fail(copy.invitation.rejected);
  return done();
}
