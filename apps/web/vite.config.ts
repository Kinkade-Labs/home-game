/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { trainingOutline } from "./training-outline";

/**
 * Home Game's front end. It builds into dist/, which the Worker serves as its assets
 * (apps/worker/wrangler.jsonc), so pages, the API and the table's socket share one origin and the
 * session cookie. In development this server hands /api (sockets too) to the Worker on 6210.
 */
export default defineConfig({
  plugins: [react(), trainingOutline()],
  server: {
    host: "127.0.0.1",
    port: 6200,
    strictPort: true,
    proxy: {
      "/auth/google": "http://127.0.0.1:6210",
      "/api": { target: "http://127.0.0.1:6210", ws: true },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    css: false,
  },
});
