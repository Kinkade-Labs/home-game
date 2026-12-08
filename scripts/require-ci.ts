// Stops a production command run outside GitHub Actions: each deploy script starts with
// `bun scripts/require-ci.ts &&` (scripts/deploy/require-ci.ts).
import "./deploy/require-ci";
