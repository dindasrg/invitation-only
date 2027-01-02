"use server";

import { refresh } from "next/cache";
import { copy } from "@/lib/copy/id";
import { deleteWish, resetRsvp, setWishHidden } from "@/lib/data/couple/responses";
import type { ActionResult } from "@/templates/types";

/* Which wedding these belong to is decided inside lib/data/couple. */

function finish(found: boolean): ActionResult {
  if (!found) return { ok: false, message: copy.responses.missing };
  refresh();
  return { ok: true };
}

export async function hideWish(guestId: string, hidden: boolean) {
  return finish(await setWishHidden(String(guestId), hidden === true));
}

export async function removeWish(guestId: string) {
  return finish(await deleteWish(String(guestId)));
}

export async function clearRsvp(guestId: string) {
  return finish(await resetRsvp(String(guestId)));
}
