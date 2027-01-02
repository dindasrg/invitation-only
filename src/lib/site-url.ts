import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The public address, for links that other apps follow. */
export const siteUrl = () => new URL(getCloudflareContext().env.BETTER_AUTH_URL);
