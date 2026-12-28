// 32 characters without the look-alikes 0/o and 1/l, so one random byte maps evenly.
const alphabet = "23456789abcdefghijkmnpqrstuvwxyz";
const randomLength = 10; // 50 bits

export const slugPattern = new RegExp(`^(?:[a-z0-9]+-)*[${alphabet}]{${randomLength}}$`);

/** "Budi & Partner" -> "budi-partner-x7k2m9qa4c" */
export function guestSlug(name: string) {
  const readable = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40)
    .replace(/^-+|-+$/g, "");
  const bytes = crypto.getRandomValues(new Uint8Array(randomLength));
  const random = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return readable ? `${readable}-${random}` : random;
}
