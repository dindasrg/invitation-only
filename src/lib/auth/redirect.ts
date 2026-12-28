const fallback = "/dashboard";

/** Accepts only a path on this site, so sign-in can't be used to send people elsewhere. */
export function safeNextPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  // Browsers treat "//host" and "/\host" as another site, and drop tabs and newlines.
  if (/^\/[/\\]|[\\\u0000-\u001f]/.test(value)) return fallback;
  return value;
}
