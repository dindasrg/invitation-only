"use server";

import { refresh } from "next/cache";
import { copy } from "@/lib/copy/id";
import { deletePhoto, movePhoto } from "@/lib/data/couple/photos";
import type { ActionResult } from "@/templates/types";

// Uploads go through /api/photos. Ownership is checked inside lib/data/couple.

export async function removePhoto(id: string): Promise<ActionResult> {
  if (!(await deletePhoto(String(id)))) return { ok: false, message: copy.photos.missing };
  refresh();
  return { ok: true };
}

export async function reorderPhoto(id: string, direction: "earlier" | "later"): Promise<ActionResult> {
  if (direction !== "earlier" && direction !== "later") return { ok: false, message: copy.wedding.saveFailed };
  if (!(await movePhoto(String(id), direction))) return { ok: false, message: copy.photos.missing };
  refresh();
  return { ok: true };
}
