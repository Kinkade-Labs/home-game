import { defineConfig } from "drizzle-kit";

// Generates SQL migrations from src/schema.ts into migrations/, which Wrangler applies to D1
// (`migrations_dir` in apps/worker/wrangler.jsonc): locally with `bun run db:migrate:dev`, in
// production only from CI.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./migrations",
});
