/**
 * Production deploys run only in GitHub Actions, from the app's deploy job, started by hand on
 * `main`. Each deploy script starts with `bun scripts/require-ci.ts &&` (a file that imports
 * this), so running one from a laptop stops here. Migrations have no such guard: `db:migrate` migrates whatever
 * DATABASE_URL names, and only the workflow sets it to production's. To try a branch on real
 * Cloudflare, use `bun run preview`.
 */
if (process.env.GITHUB_ACTIONS !== "true") {
  console.error(
    [
      "Production deploys only run in GitHub Actions: merge to main, then start the app's workflow there",
      "(`gh workflow run <app>.yml --ref main`, or Command Center's Deploy button).",
      "To try this branch on real Cloudflare, run `bun run preview`.",
      "In an emergency, roll back with your own Wrangler login: `bunx wrangler rollback`.",
    ].join("\n"),
  );
  process.exit(1);
}
