import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PHOTO_WIDTHS, SHARE_WIDTH } from "@/lib/validation/limits";

/*
 * The files behind a photo row, kept in Workers KV. Each photo is a key prefix,
 * `{wedding}/{random}`, with one WebP per width. The free plan allows 1,000
 * writes and 1,000 deletes a day.
 */

const accepted = ["image/jpeg", "image/png", "image/webp"];
const filePath = new RegExp(`^[\\w-]+/[\\w-]+/(${PHOTO_WIDTHS.join("|")})\\.webp$`);

const bindings = () => getCloudflareContext().env;
/** Typed as optional, but declared in wrangler.jsonc. */
function images() {
  const { IMAGES } = bindings();
  if (!IMAGES) throw new Error("The IMAGES binding is missing");
  return IMAGES;
}
const stream = (bytes: ArrayBuffer) => new Blob([bytes]).stream();
const paths = (key: string) => PHOTO_WIDTHS.map((width) => `${key}/${width}.webp`);

/**
 * Makes the stored sizes, which also drops metadata such as GPS position. The
 * format is read from the bytes, never from the file name or declared type.
 * Returns null if this isn't a photo we accept.
 */
export async function makeVersions(bytes: ArrayBuffer) {
  const IMAGES = images();
  try {
    const info = await IMAGES.info(stream(bytes));
    if (!accepted.includes(info.format)) return null;
  } catch {
    return null;
  }

  const files = await Promise.all(
    PHOTO_WIDTHS.map(async (width) => {
      const result = await IMAGES.input(stream(bytes))
        .transform({ width, fit: "scale-down" })
        .output({ format: "image/webp", quality: 80 });
      return new Response(result.image()).arrayBuffer();
    }),
  );
  // Measured on the output, which is already turned the right way up.
  const largest = await IMAGES.info(stream(files[files.length - 1]));
  if (!("width" in largest)) return null;
  return { files, width: largest.width, height: largest.height };
}

/**
 * A JPEG copy for link previews, made when asked for: chat apps don't all show
 * WebP, and WhatsApp skips large images. Null if there is no such photo.
 */
export async function makeShareImage(key: string) {
  const original = await readFile(`${key}/${PHOTO_WIDTHS[1]}.webp`);
  if (!original) return null;
  const result = await images()
    .input(original)
    .transform({ width: SHARE_WIDTH, fit: "scale-down" })
    .output({ format: "image/jpeg", quality: 75 });
  return result.image();
}

export async function saveFiles(key: string, files: ArrayBuffer[]) {
  const { PHOTOS } = bindings();
  await Promise.all(paths(key).map((path, i) => PHOTOS.put(path, files[i])));
}

/**
 * Best effort: the row is already gone, so a failure here (such as the daily
 * limit) only leaves unused files behind and shouldn't fail the couple's action.
 */
export async function deleteFiles(keys: string[]) {
  const { PHOTOS } = bindings();
  const results = await Promise.allSettled(keys.flatMap(paths).map((path) => PHOTOS.delete(path)));
  const failed = results.filter((result) => result.status === "rejected").length;
  if (failed) console.error(`Could not delete ${failed} photo files`);
}

/** The file as a stream, or null. */
export async function readFile(path: string) {
  return filePath.test(path) ? bindings().PHOTOS.get(path, "stream") : null;
}
