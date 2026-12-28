import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

// Only lib/data and lib/auth may import this (enforced by ESLint).
export function getDb() {
  const { env } = getCloudflareContext();
  return drizzle(env.DB, { schema });
}
