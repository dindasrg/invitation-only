import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { cache } from "react";
import { getDb } from "@/lib/db";
import * as schema from "@/lib/db/schema";

// Built per request: bindings and secrets don't exist at module load on Workers.
export const getAuth = cache(() => {
  const { env } = getCloudflareContext();
  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), { provider: "sqlite", schema }),
    socialProviders: {
      google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
    },
    plugins: [nextCookies()], // must stay last
  });
});
