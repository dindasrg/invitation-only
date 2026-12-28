import { defineConfig } from "drizzle-kit";

// Only generates SQL. Wrangler applies it to D1 (see the db:migrate scripts).
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/lib/db/schema.ts",
  out: "./migrations",
});
