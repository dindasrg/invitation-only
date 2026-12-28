/**
 * Copies only the listed columns. Types don't stop extra properties at runtime,
 * so every write goes through this to keep out `id`, `weddingId` and the like.
 */
export function pick<T extends object, K extends keyof T>(source: T, keys: readonly K[]) {
  return Object.fromEntries(
    keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]),
  ) as Pick<T, K>;
}
