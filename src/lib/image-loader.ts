import { PHOTO_WIDTHS } from "@/lib/validation/limits";

/** Picks the closest stored size, so viewing a photo never uses the transformation allowance. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  // Demo artwork and other files have one size; Next wants the width in the address anyway.
  if (!src.startsWith("/media/")) return `${src}?w=${width}`;
  const stored = PHOTO_WIDTHS.find((size) => size >= width) ?? PHOTO_WIDTHS.at(-1);
  return src.replace(/\d+\.webp$/, `${stored}.webp`);
}
