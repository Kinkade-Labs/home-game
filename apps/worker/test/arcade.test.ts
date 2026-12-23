import { expect, test } from "bun:test";
import type { RatAndManLobby } from "@home-game/protocol";
import { testApp } from "./support";

async function group() {
  const t = testApp();
  const cookies: Record<string, string> = {};
  for (const username of ["hunter", "marcus", "nate"])
    cookies[username] = (
      await t.call("POST", "/api/auth/sign-up", {
        username,
        password: "correct horse",
        key: "initial",
      })
    ).set?.split(";")[0] as string;
  t.signOutLocally();
  const as = async (who: string, method: string, path: string, body?: unknown) => {
    const r = await t.call(method, `/api/arcade/rat-and-man${path}`, body, {
      Cookie: cookies[who] ?? "",
    });
    return { status: r.status, lobby: r.data as unknown as RatAndManLobby };
  };
  return { ...t, as, cookie: (who: string) => cookies[who] ?? "" };
}
const run = { kingdom: "men", level: 2, points: 900, seconds: 100, kills: 5, taken: 10 };

test("the leaderboard is each player's best run, by level and then points", async () => {
  const t = await group();
  expect((await t.as("nobody", "GET", "")).status).toBe(401);
  await t.as("hunter", "POST", "/runs", run);
  await t.as("hunter", "POST", "/runs", { ...run, level: 3, points: 500, kingdom: "rats" });
  await t.as("hunter", "POST", "/runs", { ...run, points: 5000 });
  const { status, lobby } = await t.as("marcus", "POST", "/runs", {
    ...run,
    level: 3,
    points: 501,
  });
  expect(status).toBe(201);
  expect(lobby.best).toMatchObject([
    { username: "marcus", level: 3, points: 501 },
    { username: "hunter", level: 3, points: 500, kingdom: "rats" },
  ]);
  for (const bad of [
    { seconds: -1 },
    { level: 1.5 },
    { kills: "9" },
    { seconds: 1e6 },
    { kingdom: "cats" },
  ])
    expect((await t.as("nate", "POST", "/runs", { ...run, ...bad })).status).toBe(400);
});

test("an open spot is claimed once, one each, and a friend's own character never", async () => {
  const t = await group();
  const claim = (who: string, id: string, yes = true) =>
    t.as(who, "PUT", `/spots/${id}/claim`, { claim: yes });
  expect((await claim("marcus", "possum")).lobby.spots).toMatchObject([
    { character: "possum", claimedBy: { username: "marcus" }, active: true },
  ]);
  expect((await claim("nate", "possum")).status).toBe(409);
  // A no from somebody else doesn't let it go either.
  expect((await claim("nate", "possum", false)).status).toBe(409);
  const moved = (await claim("marcus", "raccoon")).lobby.spots;
  expect(moved.find((s) => s.character === "possum")?.claimedBy).toBeNull();
  expect((await claim("nate", "possum")).status).toBe(200);
  expect((await claim("nate", "possum", false)).status).toBe(200);
  for (const id of ["hunter", "jake", "rat", "nope"])
    expect((await claim("nate", id)).status).toBe(400);
});

test("only an admin switches a character off, and its claim stays", async () => {
  const t = await group();
  await t.as("marcus", "PUT", "/spots/possum/claim", { claim: true });
  expect((await t.as("marcus", "PATCH", "/spots/possum", { active: false })).status).toBe(403);
  expect(
    (await t.as("hunter", "PATCH", "/spots/possum", { active: false })).lobby.spots,
  ).toMatchObject([{ character: "possum", active: false, claimedBy: { username: "marcus" } }]);
  for (const id of ["townsman", "rat"])
    expect((await t.as("hunter", "PATCH", `/spots/${id}`, { active: false })).status).toBe(400);
});

test("battles: opened, listed, called off by the right people, and kept as records", async () => {
  const t = await group();
  for (const max of [1, 6, "2", 2.5])
    expect((await t.as("marcus", "POST", "/battles", { max })).status).toBe(400);
  const opened = await t.as("marcus", "POST", "/battles", { max: 2 });
  expect(opened.status).toBe(201);
  const { id } = opened.lobby as unknown as { id: string };
  // Asking for the same again gives the one already open.
  expect((await t.as("marcus", "POST", "/battles", { max: 2 })).lobby as unknown).toEqual({ id });
  t.d1.db.exec(`UPDATE arcade_battles SET people='["marcus"]' WHERE id='${id}'`);
  expect((await t.as("nate", "GET", "")).lobby.open).toMatchObject([
    { id, host: "marcus", status: "waiting", max: 2, people: ["marcus"] },
  ]);
  const waiting = async (who: string) =>
    (await t.call("GET", "/api/home", undefined, { Cookie: t.cookie(who) })).data.miniGamesWaiting;
  // The dot on Home is for everybody else.
  expect([await waiting("nate"), await waiting("marcus")]).toEqual([true, false]);
  expect((await t.as("nate", "DELETE", `/battles/${id}`, {})).status).toBe(403);
  expect((await t.as("marcus", "DELETE", `/battles/${id}`, {})).lobby.open).toEqual([]);

  const over = (b: string, at: number, first: string, second: string) =>
    t.d1.db.exec(`
      INSERT INTO arcade_battles (id,host,status,max,created_at,ended_at) VALUES ('${b}','marcus','done',2,1,${at});
      INSERT INTO arcade_battle_players VALUES ('${b}','${second}','rats',2,50,1,2),('${b}','${first}','men',1,90,3,4);
    `);
  over("one", 10, "nate", "marcus");
  over("two", 20, "nate", "hunter");
  const { lobby } = await t.as("hunter", "GET", "");
  expect(lobby.versus).toMatchObject([
    { username: "nate", wins: 2, battles: 2 },
    { username: "hunter", wins: 0, battles: 1 },
    { username: "marcus", wins: 0, battles: 1 },
  ]);
  expect(lobby.recent.map((b) => [b.id, b.people[0]?.username])).toEqual([
    ["two", "nate"],
    ["one", "nate"],
  ]);
});
