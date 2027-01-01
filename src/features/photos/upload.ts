import { copy } from "@/lib/copy/id";
import { PHOTO_WIDTHS, type PhotoRole } from "@/lib/validation/limits";

/** `retry` is false when sending the same file again can't work. */
export class UploadError extends Error {
  constructor(
    message: string,
    readonly retry: boolean,
  ) {
    super(message);
  }
}

/** Shrinks a phone photo in the browser, so only what will be shown is sent. */
export async function resize(file: File): Promise<Blob> {
  // Turns the picture the right way up; fails for anything that isn't an image.
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new UploadError(copy.photos.unreadable, false);
  });
  const scale = Math.min(1, PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1] / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new UploadError(copy.photos.failed, true);
  // JPEG has no transparency; without this, see-through areas turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  if (!blob) throw new UploadError(copy.photos.failed, true);
  return blob;
}

/** XMLHttpRequest, because fetch can't report upload progress. */
export function send(role: PhotoRole, blob: Blob, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const body = new FormData();
    body.set("role", role);
    body.set("file", blob, "photo.jpg");

    const request = new XMLHttpRequest();
    request.open("POST", "/api/photos");
    request.responseType = "json";
    request.timeout = 90_000;
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      if (request.status === 200) return resolve();
      const retry = request.status >= 500;
      reject(new UploadError(request.response?.message ?? copy.photos.failed, retry));
    };
    request.onerror = request.ontimeout = () => reject(new UploadError(copy.photos.failed, true));
    request.send(body);
  });
}
