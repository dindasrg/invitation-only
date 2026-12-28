// Secrets aren't in wrangler.jsonc, so `wrangler types` can't see them in CI.
// Locally they come from .dev.vars; in production from `wrangler secret put`.
interface CloudflareEnv {
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
}
