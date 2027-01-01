import { getUser } from "@/lib/auth/session";
import { copy } from "@/lib/copy/id";
import { addPhoto } from "@/lib/data/couple/photos";
import { getWedding } from "@/lib/data/couple/wedding";
import { MAX_GALLERY_PHOTOS, MAX_PHOTO_BYTES, PHOTO_ROLES } from "@/lib/validation/limits";

// Room for the multipart wrapping around the file.
const maxBody = MAX_PHOTO_BYTES + 16 * 1024;

const fail = (status: number, message: string) => Response.json({ message }, { status });

/** One photo per request. A route, not a Server Action, so only this accepts large bodies. */
export async function POST(request: Request) {
  // Browsers always send Origin here, and other sites can't forge it.
  const origin = URL.parse(request.headers.get("origin") ?? "");
  if (!origin || origin.host !== request.headers.get("host")) return fail(403, copy.photos.failed);
  if (!(await getUser())) return fail(401, copy.photos.signedOut);
  if (!(await getWedding())) return fail(403, copy.photos.failed);

  const length = Number(request.headers.get("content-length"));
  if (!length) return fail(411, copy.photos.failed);
  if (length > maxBody) return fail(413, copy.photos.tooLarge);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const role = PHOTO_ROLES.find((name) => name === form?.get("role"));
  if (!(file instanceof File) || !role) return fail(400, copy.photos.failed);
  if (file.size > MAX_PHOTO_BYTES) return fail(413, copy.photos.tooLarge);

  const result = await addPhoto(role, await file.arrayBuffer());
  if (result === "invalid") return fail(415, copy.photos.unreadable);
  if (result === "full") return fail(409, copy.photos.full(MAX_GALLERY_PHOTOS));
  return Response.json({ ok: true });
}
