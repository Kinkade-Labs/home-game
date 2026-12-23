import { expect, test } from "bun:test";
import type { ratAndMan as g } from "@home-game/arcade";
import { Battle, cleanCommand } from "../src/battle";

const open = (max = 2) => {
  const b = Battle.open("abcdefgh", "hunter", max, 0, new Set(["skunk"]));
  expect(b.sit("hunter", "men", ["hunter", "sol"])).toBeNull();
  return b;
};

test("seats: one each, only what's allowed, no more than there are, and none once it starts", () => {
  const b = open();
  expect(b.sit("sam", "cats", [])).toBe("Pick a kingdom.");
  expect(b.sit("sam", "rats", ["sam", "skunk", "hunter", "sam", 7])).toBeNull();
  expect(b.record.seats[1]).toEqual({ username: "sam", kingdom: "rats", pack: ["sam"] });
  expect(b.sit("nate", "wild", [])).toBe("Every seat is taken.");
  // The same kingdom twice is fine.
  expect(b.sit("sam", "men", ["hunter"])).toBeNull();
  expect(b.record.seats).toHaveLength(2);
  expect(b.start("sam", 0, 1)).toBe("The host starts it.");
  expect(b.start("hunter", 0, 1)).toBeNull();
  expect(b.sit("sam", "rats", [])).toBe("This battle has already started.");
});

test("it takes two, and the computer will do", () => {
  const b = open(5);
  expect(b.start("hunter", 0, 1)).toContain("It takes two");
  expect(b.start("hunter", 99, 1)).toBeNull();
  expect(b.record.seats.filter((s) => s.username === null)).toHaveLength(4);
  expect(b.world?.sides.map((s) => s.mind === null)).toEqual([true, false, false, false, false]);
});

test("you command your own side only, and watching commands nothing", () => {
  const b = open();
  b.sit("sam", "rats", ["sam"]);
  b.start("hunter", 0, 3);
  const w = b.world as g.World;
  const gate = (i: number) => (w.sides[i] as g.SideState).places.gate;
  expect(b.command("sam", { kind: "send", character: "sam", at: gate(1) })).toBeNull();
  expect(b.command("hunter", { kind: "send", character: "sam", at: gate(0) })).toContain("pack");
  expect(b.command("hunter", { kind: "send", character: "sol", at: gate(1) })).toContain("ground");
  b.command("stranger", { kind: "send", character: "sol", at: gate(0) });
  expect(w.fighters.map((f) => [f.side, f.character])).toEqual([[1, "sam"]]);
  const sam = w.fighters[0] as g.Fighter;
  b.command("hunter", { kind: "order", ids: [sam.id], order: { kind: "mine" } });
  expect(sam.order.kind).not.toBe("mine");
});

test("the computer minds an absent player's seat and hands it back; giving up busts it", () => {
  const b = open();
  b.sit("sam", "rats", ["sam"]);
  b.start("hunter", 0, 3);
  const sam = () => (b.world as g.World).sides[1] as g.SideState;
  b.away("sam", true);
  expect(sam().mind).not.toBeNull();
  b.away("sam", false);
  expect(sam().mind).toBeNull();
  b.leave("sam");
  expect(b.run(2)).toBe(true);
  expect(b.record).toMatchObject({ status: "done", winner: 0 });
  expect(b.results().map((r) => [r.username, r.place])).toEqual([
    ["hunter", 1],
    ["sam", 2],
  ]);
});

test("a whole battle for five: everyone's placed, and screens never hear how the computer thinks", () => {
  const b = open(5);
  b.sit("sam", "rats", ["sam", "jack"]);
  b.sit("nate", "rats", ["owen"]);
  b.start("hunter", 2, 4);
  for (const who of ["hunter", "sam", "nate"]) b.away(who, true);
  let news = 0;
  for (let i = 0; i < 20_000 && !b.run(2); i++) {
    const s = b.snapshot();
    news += s?.happened.length ?? 0;
    if (i === 100) {
      const said = JSON.stringify(s);
      expect(said).not.toContain("nerve");
      expect(said).not.toContain('"rng"');
      expect(said.length).toBeLessThan(60_000);
    }
  }
  expect(b.record.status).toBe("done");
  expect(news).toBeGreaterThan(100);
  const places = b.results().map((r) => r.place);
  expect(places).toHaveLength(3);
  expect(new Set(places).size).toBe(3);
  for (const p of places) expect(p).toBeGreaterThanOrEqual(1);
});

test("only real commands get through", () => {
  for (const bad of [
    null,
    "send",
    { kind: "send", character: "nobody", at: { x: 1, y: 1 } },
    { kind: "send", character: "sam" },
    { kind: "send", character: "sam", at: { x: "1", y: 1 } },
    { kind: "order", ids: ["1"], order: { kind: "defend" } },
    { kind: "order", ids: [1], order: { kind: "hold", x: null, y: 2 } },
    { kind: "order", ids: [1], order: { kind: "win" } },
    { kind: "power", id: 1.5 },
  ])
    expect(cleanCommand(bad)).toBeNull();
  expect(
    cleanCommand({ kind: "order", ids: [1], order: { kind: "siege", side: 9, gold: 5 }, x: 1 }),
  ).toEqual({ kind: "order", ids: [1], order: { kind: "siege" } });
});
