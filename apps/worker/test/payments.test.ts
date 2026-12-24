/** Payments between two people, marked together by their net. */
import { beforeEach, describe, expect, test } from "bun:test";
import type { Home } from "@home-game/protocol";
import { testApp } from "./support";

const { home, markCombined, markPayment } = await import("../src/home");

let t: ReturnType<typeof testApp>;
const env = () => t.env as never;
const pay = (id: string, from: string, to: string, amount: number) =>
  t.d1.db
    .query(
      "INSERT INTO payments (id, game_id, from_user, to_user, amount) VALUES (?, 'g', ?, ?, ?)",
    )
    .run(id, from, to, amount);
const rows = () =>
  t.d1.db
    .query("SELECT id, paid_at, received_at, disputed_at, combined_id FROM payments ORDER BY id")
    .all() as {
    id: string;
    paid_at: number | null;
    received_at: number | null;
    disputed_at: number | null;
    combined_id: string | null;
  }[];
const open = async (me: string): Promise<string[]> =>
  ((await home(env(), me, 100)) as Home).money.open.map((p) => p.id).sort();

beforeEach(() => {
  t = testApp();
  for (const u of ["hunter", "connor", "nate"]) {
    t.d1.db
      .query(
        "INSERT INTO players (username, name, password_hash, created_at) VALUES (?, ?, 'x', 0)",
      )
      .run(u, u);
  }
  t.d1.db
    .query(
      "INSERT INTO games (id, name, host, status, settings, created_at) VALUES ('g', 'G', 'hunter', 'ended', '{}', 0)",
    )
    .run();
  pay("a", "connor", "hunter", 5000);
  pay("b", "hunter", "connor", 1000);
});

describe("combined payments", () => {
  test("paid by whoever owes the net, then got: both are squared, a later game isn't", async () => {
    expect(await markCombined(env(), ["a", "b"], "hunter", "paid", 5)).toContain("Only the payer");
    pay("c", "connor", "hunter", 700);
    expect(await markCombined(env(), ["a", "b"], "connor", "paid", 5)).toBeNull();
    // The payer's done with them; the receiver answers for both.
    expect(await open("connor")).toEqual(["c"]);
    expect(await open("hunter")).toEqual(["a", "b", "c"]);
    // Not in part, nor by the payer, nor one at a time.
    expect(await markCombined(env(), ["a"], "hunter", "received", 6)).not.toBeNull();
    expect(await markCombined(env(), ["a", "b"], "connor", "received", 6)).not.toBeNull();
    expect(await markCombined(env(), ["a", "b", "c"], "hunter", "received", 6)).not.toBeNull();
    expect(await markPayment(env(), "b", "connor", "received", 6)).not.toBeNull();
    expect(await markCombined(env(), ["a", "b"], "hunter", "received", 7)).toBeNull();
    expect(rows().map((r) => [r.id, r.paid_at, r.received_at])).toEqual([
      ["a", 5, 7],
      ["b", 5, 7],
      ["c", null, null],
    ]);
  });

  test("it didn't arrive: both reopen, and only what was owed to them is disputed", async () => {
    await markCombined(env(), ["a", "b"], "connor", "paid", 5);
    expect(await markCombined(env(), ["a", "b"], "hunter", "disputed", 6)).toBeNull();
    expect(rows().map((r) => [r.paid_at, r.disputed_at, r.combined_id])).toEqual([
      [null, 6, null],
      [null, null, null],
    ]);
    expect(await open("connor")).toEqual(["a", "b"]);
  });

  test("one already marked by itself can't be paid again in the net", async () => {
    expect(await markPayment(env(), "a", "connor", "paid", 4)).toBeNull();
    expect(await markCombined(env(), ["a", "b"], "connor", "paid", 5)).toContain("changed");
    expect(rows().map((r) => r.paid_at)).toEqual([4, null]);
  });

  test("a nudge marks only what's owed to me; even needs a net of nothing", async () => {
    expect(await markCombined(env(), ["a", "b"], "hunter", "nudge", 5)).toBeNull();
    expect(t.d1.db.query("SELECT nudged_at AS n FROM payments ORDER BY id").all()).toEqual([
      { n: 5 },
      { n: null },
    ]);
    expect(await markCombined(env(), ["a", "b"], "hunter", "even", 5)).not.toBeNull();
    pay("c", "hunter", "connor", 4000);
    expect(await markCombined(env(), ["a", "b", "c"], "hunter", "even", 8)).toBeNull();
    expect(rows().every((r) => r.received_at === 8)).toBe(true);
  });

  test("only between the two of us, and only signed in", async () => {
    pay("n", "nate", "hunter", 100);
    pay("x", "nate", "connor", 100);
    expect(await markCombined(env(), ["a", "n"], "hunter", "received", 5)).not.toBeNull();
    expect(await markCombined(env(), ["x"], "hunter", "received", 5)).not.toBeNull();
    const r = await t.call("POST", "/api/payments/combined/received", { ids: ["a", "b"] });
    expect(r.status).toBe(401);
  });

  test("the route", async () => {
    await t.call("POST", "/api/auth/sign-up", {
      key: "initial",
      username: "robin",
      password: "correct horse",
    });
    pay("r", "robin", "hunter", 300);
    pay("s", "robin", "hunter", 200);
    expect((await t.call("POST", "/api/payments/combined/paid", {})).status).toBe(400);
    const ok = await t.call("POST", "/api/payments/combined/paid", { ids: ["r", "s"] });
    expect(ok.status).toBe(200);
  });
});
