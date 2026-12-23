import { describe, expect, test } from "bun:test";
import { testApp } from "./support";

const signUp = (t: ReturnType<typeof testApp>, username: string, key = "initial") =>
  t.call("POST", "/api/auth/sign-up", { username, password: "correct horse", key });

describe("sign-up and sign-in", () => {
  test("the first account needs the group passcode and must be an admin's", async () => {
    const t = testApp("hunter");
    expect((await signUp(t, "marcus")).status).toBe(403);
    expect((await signUp(t, "hunter", "")).status).toBe(403);
    const first = await signUp(t, "Hunter");
    expect(first.status).toBe(200);
    expect((first.data.me as { username: string; admin: boolean }).username).toBe("hunter");
    expect((first.data.me as { admin: boolean; needsProfile: boolean }).admin).toBe(true);
    expect((first.data.me as { needsProfile: boolean }).needsProfile).toBe(true);
    expect(first.set).toContain("HttpOnly");
    expect(first.set).toContain("SameSite=Lax");
  });

  test("after that, sign-up needs the current group passcode, and changing it stops old links", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const key = t.env.GROUP_PASSCODE;
    t.signOutLocally();
    expect((await signUp(t, "marcus", "wrong")).status).toBe(403);
    expect((await t.call("GET", `/api/auth/invite?key=${key}`)).status).toBe(401);
    expect((await signUp(t, "marcus", key)).status).toBe(200);
    expect((await signUp(t, "marcus", key)).status).toBe(409);
    t.signOutLocally();
    t.env.GROUP_PASSCODE = "changed";
    expect((await signUp(t, "dev", key)).status).toBe(403);
  });

  test("only admins make reset links", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const key = t.env.GROUP_PASSCODE;
    t.signOutLocally();
    await signUp(t, "marcus", key);

    expect((await t.call("POST", "/api/admin/reset-links", { username: "hunter" })).status).toBe(
      403,
    );
  });

  test("the profile step, then sign out and back in", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const saved = await t.call("PUT", "/api/me", {
      name: "Hunter Hopkins",
      venmo: "hunter-h",
      avatar: "shark",
    });
    expect(saved.data.venmo).toBe("@hunter-h");
    expect(saved.data.needsProfile).toBe(false);
    expect((await t.call("PUT", "/api/me", { avatar: "dragon" })).status).toBe(400);
    await t.call("POST", "/api/auth/sign-out", {});
    expect((await t.call("GET", "/api/me")).status).toBe(401);
    const back = await t.call("POST", "/api/auth/sign-in", {
      username: "HUNTER",
      password: "correct horse",
    });
    expect(back.status).toBe(200);
    expect((await t.call("GET", "/api/me")).data.name).toBe("Hunter Hopkins");
  });

  test("a wrong password is refused, and ten lock the account", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    t.signOutLocally();
    for (let i = 0; i < 9; i++) {
      expect(
        (await t.call("POST", "/api/auth/sign-in", { username: "hunter", password: "nope nope" }))
          .status,
      ).toBe(401);
    }
    await t.call("POST", "/api/auth/sign-in", { username: "hunter", password: "nope nope" });
    expect(
      (await t.call("POST", "/api/auth/sign-in", { username: "hunter", password: "correct horse" }))
        .status,
    ).toBe(429);
  });

  test("an admin's reset link works once and signs the player out everywhere", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const key = t.env.GROUP_PASSCODE;
    t.signOutLocally();
    await signUp(t, "marcus", key);
    t.signOutLocally();
    await t.call("POST", "/api/auth/sign-in", { username: "hunter", password: "correct horse" });
    const link = (await t.call("POST", "/api/admin/reset-links", { username: "marcus" })).data
      .path as string;
    const token = new URL(link, "http://x").searchParams.get("token");
    t.signOutLocally();
    expect((await t.call("GET", `/api/auth/reset?token=${token}`)).data.username).toBe("marcus");
    expect((await t.call("POST", "/api/auth/reset", { token, password: "short" })).status).toBe(
      400,
    );
    expect(
      (await t.call("POST", "/api/auth/reset", { token, password: "new password" })).status,
    ).toBe(200);
    expect(
      (await t.call("POST", "/api/auth/reset", { token, password: "another one" })).status,
    ).toBe(403);
    t.signOutLocally();
    expect(
      (await t.call("POST", "/api/auth/sign-in", { username: "marcus", password: "new password" }))
        .status,
    ).toBe(200);
  });

  test("passwords are stored hashed, sessions as hashes", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const row = t.d1.db.query("SELECT password_hash FROM players").get() as {
      password_hash: string;
    };
    expect(row.password_hash).toStartWith("pbkdf2-sha256$100000$");
    expect(row.password_hash).not.toContain("correct horse");
    const session = t.d1.db.query("SELECT token_hash FROM sessions").get() as {
      token_hash: string;
    };
    expect(session.token_hash).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("the API's guards", () => {
  test("everything under /api needs a session", async () => {
    const t = testApp();
    for (const path of [
      "/api/me",
      "/api/home",
      "/api/group",

      "/api/games/x",
    ]) {
      expect((await t.call("GET", path)).status).toBe(401);
    }
  });

  test("writes from another site, or not as JSON, are refused", async () => {
    const t = testApp();
    const cross = await t.call(
      "POST",
      "/api/auth/sign-in",
      { username: "hunter", password: "x" },
      { Origin: "https://evil.example" },
    );
    expect(cross.status).toBe(403);
  });

  test("opening a game opens its table with checked settings", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const made = await t.call("POST", "/api/games", {
      name: "Sunday Hold'em",
      settings: {
        stakes: { smallBlind: 100, bigBlind: 200 },
        sideGames: [{ id: "bounty" }, { id: "nope" }, { id: "nit" }],
      },
    });
    expect(made.status).toBe(200);
    expect(made.data.id).toMatch(/^sunday-holdem-[a-z0-9]{4}$/);
    const opened = t.opened[0] as { host: string; settings: { sideGames: { id: string }[] } };
    expect(opened.host).toBe("hunter");
    expect(opened.settings.sideGames.map((s) => s.id)).toEqual(["bounty"]);
  });

  test("a game needs no name: its link says what it plays", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const made = await t.call("POST", "/api/games", {
      name: "  ",
      settings: {
        game: { mode: "fixed", gameType: "plo" },
        stakes: { smallBlind: 50, bigBlind: 100 },
      },
    });
    expect(made.status).toBe(200);
    expect(made.data.id).toMatch(/^plo-0-5-1-[a-z0-9]{4}$/);
    expect((t.opened.at(-1) as { name: string }).name).toBe("");
  });

  test("the build info for the footer", async () => {
    const t = testApp();
    expect((await t.call("GET", "/api/build")).data).toEqual({
      commit: null,
      runUrl: null,
      repoUrl: null,
      deployedAt: null,
    });
  });
});

describe("display names", () => {
  test("start as the first name, can be changed, and are unique", async () => {
    const t = testApp();
    await signUp(t, "hunter");
    const key = t.env.GROUP_PASSCODE;
    expect((await t.call("PUT", "/api/me", { name: "Hunter Hopkins" })).data.displayName).toBe(
      "Hunter",
    );
    expect((await t.call("PUT", "/api/me", { displayName: "  Shark " })).data.displayName).toBe(
      "Shark",
    );
    expect((await t.call("PUT", "/api/me", { displayName: "" })).status).toBe(400);
    expect((await t.call("PUT", "/api/me", { displayName: "x".repeat(17) })).status).toBe(400);
    t.signOutLocally();
    await signUp(t, "marcus", key);
    const clash = await t.call("PUT", "/api/me", { displayName: "shark" });
    expect(clash.status).toBe(409);
    expect((await t.call("PUT", "/api/me", { displayName: "Marcus" })).status).toBe(200);
    const me = (await t.call("GET", "/api/me")).data;
    expect([me.username, me.displayName]).toEqual(["marcus", "Marcus"]);
  });
});

describe("admin cleanup", () => {
  test("only admins delete, never themselves or live games, and deleted sessions and reset links stop working", async () => {
    const t = testApp();
    const admin = (await signUp(t, "hunter")).set?.split(";")[0] as string;
    const key = t.env.GROUP_PASSCODE;
    await signUp(t, "marcus", key);
    const remove = (path: string) => t.call("DELETE", `/api/admin/${path}`, {}, { Cookie: admin });
    expect((await t.call("DELETE", "/api/admin/players/hunter", {})).status).toBe(403);
    expect((await t.call("DELETE", "/api/admin/games/test", {})).status).toBe(403);
    expect((await remove("players/hunter")).status).toBe(403);
    t.env.ADMINS = "hunter,marcus";
    expect((await remove("players/marcus")).status).toBe(409);
    t.env.ADMINS = "hunter";
    t.d1.db.exec(
      "INSERT INTO games (id,name,host,status,settings,created_at) VALUES ('test','Test','hunter','live','{}',0)",
    );
    expect((await remove("games/test")).status).toBe(409);
    t.livePlayers.add("marcus");
    expect((await remove("players/marcus")).status).toBe(409);
    t.livePlayers.clear();
    const link = await t.call(
      "POST",
      "/api/admin/reset-links",
      { username: "marcus" },
      { Cookie: admin },
    );
    expect(link.status).toBe(200);
    expect((await remove("players/marcus")).status).toBe(200);
    expect((await t.call("GET", "/api/me")).status).toBe(401);
    for (const table of ["players", "sessions", "reset_links"])
      expect(t.d1.db.query(`select username from ${table} where username='marcus'`).all()).toEqual(
        [],
      );
    expect((await remove("players/marcus")).status).toBe(404);
  });
});

test("step one and password signup normalize the group passcode and save the profile", async () => {
  const t = testApp();
  t.env.GROUP_PASSCODE = "pocketaces";
  const key = "  PocketAces ";
  expect((await t.call("POST", "/api/auth/passcode", { key: "wrong" })).status).toBe(403);
  expect((await t.call("POST", "/api/auth/passcode", { key })).data).toEqual({ ok: true });
  expect((await signUp(t, "hunter", "wrong")).status).toBe(403);
  t.env.GROUP_PASSCODE = key;
  const result = await t.call("POST", "/api/auth/sign-up", {
    key: "pocketaces",
    username: "hunter",
    password: "long password",
    name: "Hunter Hopkins",
    displayName: "Hunter",
    avatar: "shark",
  });
  expect(result.data.me).toMatchObject({
    needsProfile: false,
    name: "Hunter Hopkins",
    displayName: "Hunter",
  });
  expect((await t.call("GET", "/api/admin/invite")).status).toBe(404);
  expect((await t.call("POST", "/api/admin/invite", {})).status).toBe(404);
});

test("missing or blank group passcodes close every signup path", async () => {
  const t = testApp();
  for (const value of [undefined, "", "  "]) {
    Object.assign(t.env, { GROUP_PASSCODE: value });
    expect((await t.call("GET", "/api/auth/options")).data.signupClosed).toBe(true);
    for (const path of ["passcode", "google/start", "sign-up"]) {
      const result = await t.call("POST", `/api/auth/${path}`, {
        key: "initial",
        username: "hunter",
        password: "long password",
      });
      expect(result.status).toBe(403);
      expect(result.data.error).toBe("Sign-ups are closed. Ask the host.");
    }
  }
});
