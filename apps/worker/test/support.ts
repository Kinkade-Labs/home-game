import { mock } from "bun:test";
import { TestD1 } from "./d1-stand-in";

// The table's Durable Object base class only exists in the Workers runtime; the route tests
// don't run tables, so a bare class stands in for it.
mock.module("cloudflare:workers", () => ({ DurableObject: class {} }));

const { app } = await import("../src/app");

/** The Worker's app on an in-memory D1 with the real migrations, and a cookie jar. */
export function testApp(admins = "hunter", origin = "http://localhost") {
  const d1 = new TestD1();
  const opened: unknown[] = [];
  const livePlayers = new Set<string>();
  const table: { status?: "open" | "ending" | "ended" } = {};
  const env = {
    DB: d1.asD1(),
    ADMINS: admins,
    GROUP_PASSCODE: "initial",
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
    ASSETS: { fetch: async () => new Response("<html>home</html>") },
    BATTLES: {
      idFromName: (name: string) => name,
      get: (id: string) => ({
        open: async (...input: unknown[]) => {
          opened.push(input);
        },
        callOff: async () => {
          d1.db.exec(`UPDATE arcade_battles SET status='off' WHERE id='${id}'`);
        },
      }),
    },
    TABLES: {
      idFromName: (name: string) => name,
      get: () => ({
        open: async (input: unknown) => {
          opened.push(input);
        },
        summary: async () => (table.status ? table : null),
        prepareAccountDeletion: async (username: string) => livePlayers.has(username),
        finishAccountDeletion: async () => {},
      }),
    },
  };
  const cookies = new Map<string, string>();
  async function call(
    method: string,
    path: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ) {
    const response = await app.request(
      `${origin}${path}`,
      {
        method,
        headers: {
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; "),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      env,
    );
    const set = response.headers.get("Set-Cookie");
    for (const header of response.headers.getSetCookie()) {
      const [name = "", value] = (header.split(";")[0] ?? "").split("=");
      if (value) cookies.set(name, value);
      else cookies.delete(name);
    }
    const data = response.headers.get("Content-Type")?.includes("json")
      ? await response.json()
      : await response.text();
    return {
      location: response.headers.get("Location"),
      status: response.status,
      data: data as Record<string, unknown>,
      set,
    };
  }
  return {
    table,
    d1,
    cookies,
    env,
    opened,
    livePlayers,
    call,
    signOutLocally: () => {
      cookies.clear();
    },
  };
}
