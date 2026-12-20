import { mock } from "bun:test";
import { TestD1 } from "./d1-stand-in";

// The table's Durable Object base class only exists in the Workers runtime; the route tests
// don't run tables, so a bare class stands in for it.
mock.module("cloudflare:workers", () => ({ DurableObject: class {} }));

const { app } = await import("../src/app");

/** The Worker's app on an in-memory D1 with the real migrations, and a cookie jar. */
export function testApp(admins = "hunter") {
  const d1 = new TestD1();
  const opened: unknown[] = [];
  const livePlayers = new Set<string>();
  const env = {
    DB: d1.asD1(),
    ADMINS: admins,
    ASSETS: { fetch: async () => new Response("<html>home</html>") },
    TABLES: {
      idFromName: (name: string) => name,
      get: () => ({
        open: async (input: unknown) => {
          opened.push(input);
        },
        summary: async () => null,
        prepareAccountDeletion: async (username: string) => livePlayers.has(username),
        finishAccountDeletion: async () => {},
      }),
    },
  };
  let cookie = "";
  async function call(
    method: string,
    path: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ) {
    const response = await app.request(
      `http://localhost${path}`,
      {
        method,
        headers: {
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...(cookie ? { Cookie: cookie } : {}),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      env,
    );
    const set = response.headers.get("Set-Cookie");
    if (set) cookie = set.split(";")[0] as string;
    const data = response.headers.get("Content-Type")?.includes("json")
      ? await response.json()
      : await response.text();
    return { status: response.status, data: data as Record<string, unknown>, set };
  }
  return {
    d1,
    env,
    opened,
    livePlayers,
    call,
    signOutLocally: () => {
      cookie = "";
    },
  };
}
