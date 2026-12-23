import { expect, test } from "bun:test";
import { testApp } from "./support";

const password = "correct horse";

/** Hunter (an admin), and Connor twice: "ceedee" with a password, "connor-2" with Google. */
async function setup() {
  const t = testApp();
  const join = (username: string) =>
    t.call("POST", "/api/auth/sign-up", { username, password, key: "initial" });
  const admin = (await join("hunter")).set?.split(";")[0] as string;
  await join("ceedee");
  const second = (await join("connor-2")).set?.split(";")[0] as string;
  t.signOutLocally();
  const run = (query: string) => t.d1.db.exec(query);
  run("UPDATE players SET google_sub='g', google_email='c@example.test' WHERE username='connor-2'");
  const game = (id: string, host: string, status = "ended") =>
    run(
      `INSERT INTO games (id,name,host,status,settings,created_at) VALUES ('${id}','','${host}','${status}','{}',0)`,
    );
  const result = (id: string, username: string) =>
    run(
      `INSERT INTO game_results (game_id,username,bought_in,cashed_out,net,stats) VALUES ('${id}','${username}',100,150,50,'{}')`,
    );
  game("one", "hunter");
  result("one", "hunter");
  result("one", "ceedee");
  game("two", "connor-2");
  result("two", "hunter");
  result("two", "connor-2");
  const log = t.d1.db.query("INSERT INTO game_log (game_id,seq,at,event) VALUES ('two',?,0,?)");
  // More than one statement's worth.
  for (let seq = 1; seq <= 1100; seq++)
    log.run(seq, JSON.stringify({ type: "fold", player: seq % 2 ? "connor-2" : "hunter" }));
  log.run(1101, JSON.stringify({ type: "game-end", stacks: { "connor-2": 5 }, ledger: {} }));
  run("INSERT INTO hole_cards VALUES ('two',1,'connor-2','[]')");
  run("INSERT INTO game_chat VALUES ('two',1,0,'connor-2','hi')");
  run(
    "INSERT INTO payments (id,game_id,from_user,to_user,amount) VALUES ('p','two','hunter','connor-2',50)",
  );
  run("INSERT INTO feedback_notes (id,author,text,created_at) VALUES ('n','connor-2','x',0)");
  run("INSERT INTO arcade_runs VALUES ('r','connor-2','rat-and-man','men',1,90,1,2,3,0)");
  run("INSERT INTO arcade_spots VALUES ('owl','connor-2',1)");
  const merge = (keep: string, duplicate: string, cookie = admin) =>
    t.call("POST", "/api/admin/merge", { keep, duplicate }, { Cookie: cookie });
  const all = (query: string) => t.d1.db.query(query).all();
  return { ...t, merge, second, game, result, run, all };
}

test("everything the duplicate did becomes the kept account's, Google and sign-in included", async () => {
  const t = await setup();
  expect((await t.merge("ceedee", "connor-2")).data).toEqual({ ok: true });
  const dump = JSON.stringify(
    [
      "players",
      "sessions",
      "games",
      "game_log",
      "game_results",
      "hole_cards",
      "game_chat",
      "payments",
      "feedback_notes",
      "arcade_runs",
      "arcade_spots",
    ].map((table) => t.all(`SELECT * FROM ${table}`)),
  );
  expect(dump).not.toContain("connor-2");
  expect(t.all("SELECT google_sub, google_email FROM players WHERE username='ceedee'")).toEqual([
    { google_sub: "g", google_email: "c@example.test" },
  ]);
  expect(t.all("SELECT game_id FROM game_results WHERE username='ceedee'")).toHaveLength(2);
  expect(t.all("SELECT claimed_by FROM arcade_spots")).toEqual([{ claimed_by: "ceedee" }]);
  // The log keeps every entry, in order, with only the name changed.
  const log = t.all("SELECT seq, event FROM game_log ORDER BY seq") as { event: string }[];
  expect(log).toHaveLength(1101);
  expect(JSON.parse(log[0]?.event ?? "")).toEqual({ type: "fold", player: "ceedee" });
  expect(JSON.parse(log[1]?.event ?? "")).toEqual({ type: "fold", player: "hunter" });
  expect(JSON.parse(log[1100]?.event ?? "").stacks).toEqual({ ceedee: 5 });
  // Signed in on the duplicate: still signed in, as the kept account.
  const me = await t.call("GET", "/api/me", undefined, { Cookie: t.second });
  expect(me.data.username).toBe("ceedee");
});

test("refuses what can't be merged, and changes nothing", async () => {
  const t = await setup();
  const before = t.all("SELECT * FROM game_log");
  expect((await t.merge("ceedee", "connor-2", t.second)).status).toBe(403);
  expect((await t.merge("ceedee", "ceedee")).status).toBe(400);
  expect((await t.merge("ceedee", "nobody")).status).toBe(404);
  expect((await t.merge("ceedee", "hunter")).status).toBe(403);
  t.env.ADMINS = "hunter,ceedee";
  expect((await t.merge("ceedee", "connor-2")).status).toBe(403);
  expect((await t.merge("connor-2", "ceedee")).status).toBe(409);
  t.env.ADMINS = "hunter";
  // In a live game: at the table, or its host.
  t.game("live", "hunter", "live");
  t.livePlayers.add("connor-2");
  expect((await t.merge("ceedee", "connor-2")).status).toBe(409);
  t.livePlayers.clear();
  t.run("UPDATE games SET host='connor-2' WHERE id='live'");
  expect((await t.merge("ceedee", "connor-2")).status).toBe(409);
  t.run("DELETE FROM games WHERE id='live'");
  // Both in one game: two people, or a game that can't be added up.
  t.result("one", "connor-2");
  const same = await t.merge("ceedee", "connor-2");
  expect(same.status).toBe(409);
  expect(same.data.error).toContain("same game");
  expect(t.all("SELECT * FROM game_log")).toEqual(before);
  expect(t.all("SELECT username FROM players")).toHaveLength(3);
});

test("signing up as someone who's already here asks first", async () => {
  const t = testApp();
  const join = (username: string, extra: Record<string, unknown>) =>
    t.call("POST", "/api/auth/sign-up", { username, password, key: "initial", ...extra });
  await join("hunter", { name: "Hunter Lee", displayName: "hunt", venmo: "hlee" });
  await join("ceedee", { name: "Connor", displayName: "CeeDee", venmo: "cdamon" });
  for (const extra of [
    { name: "Connor Damon", displayName: "CD" },
    { name: "Someone", displayName: "ceedee" },
    { name: "Someone", displayName: "CD", venmo: "@CDamon" },
  ]) {
    const asked = await join("second", extra);
    expect(asked.status).toBe(409);
    expect(asked.data.similar).toBe("CeeDee");
  }
  // A different person with the same name can still join.
  const namesake = { name: "Connor Damon", displayName: "CD", newPlayer: true };
  expect((await join("second", namesake)).status).toBe(200);
  expect((await join("third", { name: "Robin", displayName: "Robin" })).status).toBe(200);
});
