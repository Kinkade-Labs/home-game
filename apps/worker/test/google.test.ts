import { afterEach, expect, test } from "bun:test";
import { testApp } from "./support";

const original = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = original;
});
const password = "correct horse";
const login = { username: "hunter", password };
async function setup() {
  const t = testApp();
  const admin = await t.call("POST", "/api/auth/sign-up", { ...login, key: "initial" });
  const key = t.env.GROUP_PASSCODE;
  t.signOutLocally();
  t.env.GOOGLE_CLIENT_ID = "client";
  t.env.GOOGLE_CLIENT_SECRET = "secret";
  const info = {
    name: "Robin Lee",
    email: "private@example.test",
    email_verified: true,
    sub: "123",
  };
  const exchanges: URLSearchParams[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    if (url === "https://oauth2.googleapis.com/token") {
      exchanges.push(init.body as URLSearchParams);
      return Response.json({ access_token: "access" });
    }
    if (
      url === "https://openidconnect.googleapis.com/v1/userinfo" &&
      new Headers(init.headers).get("Authorization") === "Bearer access"
    )
      return Response.json(info);
    throw new Error("Unexpected endpoint");
  }) as unknown as typeof fetch;
  async function start(connect = false) {
    const res = await t.call("GET", `/auth/google/start${connect ? "?connect=1" : ""}`);
    return new URL(res.location ?? "").searchParams;
  }
  async function callback(params: URLSearchParams) {
    return t.call("GET", `/auth/google/callback?code=code&state=${params.get("state")}`);
  }
  return { ...t, admin: admin.set?.split(";")[0] ?? "", key, info, exchanges, start, callback };
}

test("state and S256 bind the code exchange, and unverified email fails", async () => {
  const t = await setup();
  const wrong = await t.start();
  wrong.set("state", "wrong");
  expect((await t.callback(wrong)).location).toBe("/sign-in?google=failed");
  expect(t.exchanges).toHaveLength(0);
  t.info.email_verified = false;
  const params = await t.start();
  expect(params.get("code_challenge_method")).toBe("S256");
  expect(params.get("scope")).toBe("openid email profile");
  expect((await t.callback(params)).location).toBe("/sign-in?google=failed");
  const exchange = t.exchanges[0] as URLSearchParams;
  const verifier = exchange.get("code_verifier") ?? "";
  expect(verifier).toHaveLength(43);
  expect(new Bun.CryptoHasher("sha256").update(verifier).digest("base64url")).toBe(
    params.get("code_challenge") ?? "",
  );
  expect(exchange.get("redirect_uri")).toBe("http://localhost/auth/google/callback");
  expect(t.cookies.has("hg_google_pending")).toBe(false);
});

test("unlinked Google creates nothing until the passcode, keeps email private and releases the link on deletion", async () => {
  const t = await setup();
  const pending = await t.callback(await t.start());
  expect(pending.location).toBe("/join?google=pending");
  expect(pending.set).toContain("HttpOnly");
  expect(pending.set).toContain("Max-Age=600");
  expect((await t.call("GET", "/api/auth/options")).data.pendingName).toBe(t.info.name);
  const join = (key?: unknown) =>
    t.call("POST", "/api/auth/sign-up", { google: true, key, avatar: "shark", venmo: "robin" });
  expect((await join()).status).toBe(403);
  expect((await join("wrong")).status).toBe(403);
  expect(t.d1.db.query("SELECT username FROM players").all()).toHaveLength(1);
  expect((await t.call("GET", "/api/me")).status).toBe(401);
  const saved = t.cookies.get("hg_google_pending") ?? "";
  t.cookies.set("hg_google_pending", `${saved}x`);
  expect((await join(t.key)).status).toBe(401);
  t.cookies.set("hg_google_pending", saved);
  const result = await join(t.key);
  expect(result.status).toBe(200);
  const me = result.data.me as { username: string; name: string };
  expect(me.name).toBe(t.info.name);
  expect(me.username).toMatch(/^robinlee-/);
  expect(t.cookies.has("hg_google_pending")).toBe(false);
  expect(t.d1.db.query("SELECT google_email FROM players WHERE google_sub='123'").get()).toEqual({
    google_email: t.info.email,
  });
  expect(JSON.stringify([me, (await t.call("GET", "/api/group")).data])).not.toContain(
    t.info.email,
  );
  t.signOutLocally();
  expect((await t.callback(await t.start())).location).toBe("/");
  expect(
    (await t.call("DELETE", `/api/admin/players/${me.username}`, {}, { Cookie: t.admin })).status,
  ).toBe(200);
  t.signOutLocally();
  expect((await t.callback(await t.start())).location).toBe("/join?google=pending");
});

test("password proof links a pending account, refuses a different Google and signs in on return", async () => {
  const t = await setup();
  await t.callback(await t.start());
  const connect = (pw = password) =>
    t.call("POST", "/api/auth/sign-in", { ...login, password: pw, connectGoogle: true });
  expect((await connect("wrong")).status).toBe(401);
  expect((await connect()).status).toBe(200);
  expect(t.d1.db.query("SELECT username FROM players").all()).toHaveLength(1);
  t.signOutLocally();
  expect((await t.callback(await t.start())).location).toBe("/");
  expect((await t.call("GET", "/api/me")).data.username).toBe("hunter");
  t.signOutLocally();
  t.info.sub = "different";
  await t.callback(await t.start());
  const refused = await connect();
  expect(refused.status).toBe(409);
  expect(refused.data.error).toContain("different Google");
  expect((await t.call("GET", "/api/me")).status).toBe(401);
});

test("settings link is bound to the initiating session and one player only", async () => {
  const t = await setup();
  await t.call("POST", "/api/auth/sign-in", login);
  const params = await t.start(true);
  await t.call("POST", "/api/auth/sign-in", login);
  expect((await t.callback(params)).location).toBe("/me?google=failed");
  expect((await t.callback(await t.start(true))).location).toBe("/me");
  t.signOutLocally();
  await t.call("POST", "/api/auth/sign-up", { username: "other", password, key: t.key });
  expect((await t.callback(await t.start(true))).location).toBe("/me?google=conflict");
  expect((await t.call("GET", "/api/me")).data.googleConnected).toBe(false);
});

test("password and Google share a passcode limit, and sessions roll for a year", async () => {
  const t = await setup();
  await t.callback(await t.start());
  expect((await t.call("POST", "/api/auth/passcode", { key: "bad" })).status).toBe(403);
  expect((await t.call("POST", "/api/auth/google/start", { key: "bad" })).status).toBe(403);
  for (let i = 0; i < 8; i++)
    expect(
      (await t.call("POST", "/api/auth/sign-up", { username: "other", password, key: "bad" }))
        .status,
    ).toBe(403);
  expect((await t.call("POST", "/api/auth/passcode", { key: t.key })).status).toBe(429);
  expect((await t.call("POST", "/api/auth/sign-up", { google: true, key: t.key })).status).toBe(
    429,
  );
  await t.call("POST", "/api/auth/sign-in", login);
  t.d1.db.exec(`UPDATE sessions SET expires_at=${Date.now() + 60000}`);
  expect((await t.call("GET", "/api/me")).set).toContain("Max-Age=31536000");
  expect(
    t.d1.db
      .query("SELECT username FROM sessions WHERE expires_at > ?")
      .all(Date.now() + 364 * 86400000),
  ).toHaveLength(1);
});

test("Google requires both credentials and uses the browser origin for each callback", async () => {
  for (const origin of ["http://127.0.0.1:6200", "https://home-game.hhop.workers.dev"]) {
    const t = testApp("hunter", origin);
    await t.call("POST", "/api/auth/sign-up", { ...login, key: "initial" });
    t.signOutLocally();
    t.env.GOOGLE_CLIENT_ID = "client";
    expect((await t.call("GET", "/api/auth/options")).data.google).toBe(false);
    expect((await t.call("GET", "/auth/google/start")).status).toBe(404);
    t.env.GOOGLE_CLIENT_SECRET = "secret";
    expect((await t.call("GET", "/api/auth/options")).data.google).toBe(true);
    const start = await t.call("GET", "/auth/google/start");
    expect(new URL(start.location ?? "").searchParams.get("redirect_uri")).toBe(
      `${origin}/auth/google/callback`,
    );
    expect(start.set?.includes("Secure")).toBe(origin.startsWith("https:"));
  }
});

test("only a checked Google signup carries proof through the callback to profile submission", async () => {
  const t = await setup();
  const start = (key?: string) => t.call("POST", "/api/auth/google/start", { key });
  expect((await start()).status).toBe(403);
  expect((await start("wrong")).status).toBe(403);
  expect(t.cookies.has("hg_google_flow")).toBe(false);
  const result = await start(t.key);
  expect(result.set).toContain("HttpOnly");
  expect(decodeURIComponent(result.set ?? "")).not.toContain(t.key);
  expect(result.data.url).not.toContain(t.key);
  const callback = await t.callback(new URL(String(result.data.url)).searchParams);
  expect(callback.location).toBe("/join?google=pending");
  expect((await t.call("GET", "/api/auth/options")).data.pendingVerified).toBe(true);
  expect(t.d1.db.query("SELECT username FROM players").all()).toHaveLength(1);
  expect((await t.call("GET", "/api/me")).status).toBe(401);
  const finish = () =>
    t.call("POST", "/api/auth/sign-up", {
      google: true,
      name: "Robin Lee",
      displayName: "Robin",
      avatar: "shark",
    });
  t.env.GROUP_PASSCODE = "rotated";
  expect((await finish()).status).toBe(403);
  t.env.GROUP_PASSCODE = "";
  expect((await finish()).status).toBe(403);
  t.env.GROUP_PASSCODE = t.key;
  expect((await finish()).data.me).toMatchObject({
    name: "Robin Lee",
    googleConnected: true,
    needsProfile: false,
  });
  expect((await t.call("GET", "/api/me")).status).toBe(200);
  t.signOutLocally();
  const again = await start(t.key);
  expect((await t.callback(new URL(String(again.data.url)).searchParams)).location).toBe("/");
  expect(t.d1.db.query("SELECT username FROM players").all()).toHaveLength(2);
});
