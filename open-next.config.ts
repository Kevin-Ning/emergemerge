import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The first release uses build-time static assets for prerendered pages.
// Dynamic SSR routes and API routes continue to run normally; ISR/on-demand
// revalidation is intentionally not enabled until shared cache storage is added.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
