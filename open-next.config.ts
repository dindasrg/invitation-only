import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Read-only cache for prerendered pages. Nothing revalidates, so no R2 or KV is needed.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
