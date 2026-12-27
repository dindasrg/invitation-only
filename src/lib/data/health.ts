import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function isDatabaseReachable(): Promise<boolean> {
  try {
    const { env } = getCloudflareContext();
    await env.DB.prepare("SELECT 1").first();
    return true;
  } catch (error) {
    console.error("D1 health check failed", error);
    return false;
  }
}
