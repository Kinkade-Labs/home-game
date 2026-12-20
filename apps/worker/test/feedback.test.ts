import { expect, test } from "bun:test";
import { testApp } from "./support";

async function signedIn() {
  const t = testApp();
  await t.call("POST", "/api/auth/sign-up", {
    username: "hunter",
    password: "correct horse",
    key: "initial",
  });
  return t;
}

test("feedback needs a session, valid text and a real game when supplied", async () => {
  const t = await signedIn();
  for (const text of ["   ", "x".repeat(1001), 42, null])
    expect((await t.call("POST", "/api/feedback", { text })).status).toBe(400);
  expect((await t.call("POST", "/api/feedback", { text: "test", gameId: "missing" })).status).toBe(
    404,
  );
  expect((await t.call("POST", "/api/feedback", { text: "test", gameId: 7 })).status).toBe(400);
  t.signOutLocally();
  expect((await t.call("GET", "/api/feedback")).status).toBe(401);
  expect((await t.call("POST", "/api/feedback", { text: "test" })).status).toBe(401);
});

test("players share notes, newest open first, and only admins can close and reopen them", async () => {
  const t = await signedIn();
  t.d1.db.exec(
    "INSERT INTO games(id,name,host,status,settings,created_at) VALUES ('fri','Friday','hunter','ended','{}',1)",
  );
  const admin = new Map(t.cookies);
  t.signOutLocally();
  await t.call("POST", "/api/auth/sign-up", {
    username: "marcus",
    password: "correct horse",
    key: "initial",
  });
  t.d1.db.exec("UPDATE players SET display_name='Marc' WHERE username='marcus'");
  const create = (text: string, gameId?: string) =>
    t.call("POST", "/api/feedback", { text, gameId, author: "hunter", cards: ["private"] });
  await create("first");
  const note = await create("  fix this  ", "fri");
  expect(note.status).toBe(201);
  await create("last");
  const path = `/api/feedback/${note.data.id}`;
  const list = async () => (await t.call("GET", "/api/feedback")).data;
  expect(await list()).toMatchObject([
    { text: "last" },
    { text: "fix this", author: "marcus", displayName: "Marc", gameId: "fri", gameName: "Friday" },
    { text: "first" },
  ]);
  expect(JSON.stringify(await list())).not.toContain("private");
  expect((await t.call("PATCH", path, { done: true })).status).toBe(403);
  t.cookies.clear();
  for (const [key, value] of admin) t.cookies.set(key, value);
  expect((await t.call("PATCH", path, { done: "yes" })).status).toBe(400);
  expect((await t.call("PATCH", path, { done: true })).status).toBe(200);
  expect(await list()).toMatchObject([
    { text: "last" },
    { text: "first" },
    { doneBy: "hunter", doneAt: expect.any(Number) },
  ]);
  expect((await t.call("PATCH", path, { done: false })).status).toBe(200);
  t.d1.db.exec("DELETE FROM games WHERE id='fri'");
  expect(await list()).toMatchObject([
    {},
    { text: "fix this", gameId: null, gameName: null, doneBy: null, doneAt: null },
    {},
  ]);
  expect((await t.call("DELETE", "/api/admin/players/marcus", {})).status).toBe(200);
  expect(await list()).toHaveLength(0);
});

test("the rolling hourly limit applies separately to each player", async () => {
  const t = await signedIn();
  const save = () => t.call("POST", "/api/feedback", { text: "note" });
  for (let i = 0; i < 20; i++) expect((await save()).status).toBe(201);
  expect((await save()).status).toBe(429);
  const admin = new Map(t.cookies);
  t.signOutLocally();
  await t.call("POST", "/api/auth/sign-up", {
    username: "marcus",
    password: "correct horse",
    key: "initial",
  });
  expect((await save()).status).toBe(201);
  t.cookies.clear();
  for (const [key, value] of admin) t.cookies.set(key, value);
  t.d1.db.exec("UPDATE feedback_notes SET created_at=created_at-3600001");
  expect((await save()).status).toBe(201);
});
