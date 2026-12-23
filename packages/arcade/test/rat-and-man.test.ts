import { describe, expect, test } from "bun:test";
import { ratAndMan as g } from "../src/index";

/** A battle against somebody who does nothing at all. */
const world = (kingdom: g.Kingdom, pack = g.defaultPack(kingdom)) =>
  g.newWorld({
    seed: 3,
    seats: [
      { kingdom, pack },
      { kingdom: g.others(kingdom)[0] as g.Kingdom, pack: [], gold: 500 },
    ],
  });
const home = (w: g.World) => g.sideOf(w, 0);

/** Plays a level to the end, with the computer in your seat too. */
function play(kingdom: g.Kingdom, level: number, skill: number, seed: number) {
  const w = g.levelWorld({ kingdom, pack: g.defaultPack(kingdom), level, tip: 0, seed });
  home(w).mind = {
    style: g.styleAt(skill),
    nextAt: 1,
    plan: "patches",
    target: 1,
    targetUntil: 0,
  };
  while (w.winner === null && w.t < 900) {
    g.step(w);
    for (const f of w.fighters)
      if (!Number.isFinite(f.x + f.y + f.hp)) throw new Error(`${f.character} went nowhere`);
    if (w.sides.some((s) => s.gold < 0)) throw new Error("gold went below nothing");
  }
  return w;
}

const run = (w: g.World, seconds: number) => {
  for (let i = 0; i < seconds / g.STEP; i++) g.step(w);
};
const send = (w: g.World, id: string) => {
  home(w).gold = 9999;
  expect(g.command(w, { kind: "send", character: id })).toBeNull();
  return w.fighters.at(-1) as g.Fighter;
};

describe("the cast", () => {
  test("every power on a card does something, and every id is one of a kind", () => {
    expect(new Set(g.CHARACTERS.map((c) => c.id)).size).toBe(g.CHARACTERS.length);
    for (const c of g.CHARACTERS) {
      if (!c.power) continue;
      const w = world(c.kingdom, [c.id]);
      const f = send(w, c.id);
      run(w, 7);
      f.status = {};
      expect(g.command(w, { kind: "power", id: f.id })).toBeNull();
      expect(g.command(w, { kind: "power", id: f.id })).toBe("Not ready.");
    }
  });

  test("every kingdom can fill a pack, and one that's switched off can't be packed or met", () => {
    for (const k of g.ALL_KINGDOMS) {
      expect(g.defaultPack(k)).toHaveLength(g.PACK_SIZE);
      const off = new Set([g.defaultPack(k)[0] as string]);
      expect(g.packable(k, off).some((c) => off.has(c.id))).toBe(false);
      const w = g.levelWorld({ kingdom: k, pack: [...off], level: 1, tip: 0, seed: 1, off });
      expect(home(w).pack).toEqual([g.KINGDOMS[k].soldier]);
      for (let level = 1; level < 12; level++) {
        const { enemies } = g.levelAt(k, level, off);
        expect(enemies.some((e) => e.kingdom === k)).toBe(false);
        for (const other of g.others(k)) {
          const gone = new Set([g.KINGDOMS[other].ladder[0] as string]);
          for (const e of g.levelAt(k, level, gone).enemies)
            expect([e.captain, ...e.pack].some((id) => gone.has(id))).toBe(false);
        }
      }
    }
  });
});

describe("cards", () => {
  test("whoever steals gold says so", () => {
    for (const c of g.CHARACTERS) expect(!!c.job, c.id).toBe(c.role === "thief");
    expect(g.STOLEN_BONUS).toBe(1.5);
  });
});

describe("a battle", () => {
  test("is the same every time for the same seed and orders", () => {
    expect(play("men", 3, 5, 7)).toEqual(play("men", 3, 5, 7));
  });

  test("always ends with somebody bust, and the ladder gets steeper", () => {
    for (const k of g.ALL_KINGDOMS) {
      const wins = (level: number) =>
        [1, 2, 3, 4, 5, 6].filter((seed) => {
          const w = play(k, level, 5, seed);
          expect(w.winner).not.toBeNull();
          return w.winner === 0;
        }).length;
      expect(wins(1)).toBeGreaterThan(wins(14));
    }
  });

  test("every third level is a ground war, and it goes on until one is left", () => {
    expect([1, 2, 3, 4, 5, 6].map((l) => g.levelAt("men", l).enemies.length)).toEqual([
      1, 1, 2, 1, 1, 2,
    ]);
    // One you win: losing yours ends it early (below).
    const w = [1, 2, 3, 4, 5, 6, 7, 8]
      .map((seed) => play("men", 3, 8, seed))
      .find((b) => b.winner === 0) as g.World;
    expect(w).toBeDefined();
    expect(w.sides).toHaveLength(3);
    expect(w.sides.filter((s) => !s.bust)).toHaveLength(1);
    expect(w.sides[w.winner as number]?.bust).toBe(false);
  });

  test("your own bust ends a ground war at once when you're the one playing", () => {
    const w = g.levelWorld({ kingdom: "rats", pack: [], level: 3, tip: 0, seed: 1 });
    home(w).gold = 0;
    g.step(w);
    expect(w.winner).not.toBeNull();
    expect(w.winner).not.toBe(0);
  });

  test("bust is no gold and nobody left out there: all in still has a chance", () => {
    const w = world("men", []);
    g.command(w, { kind: "send", character: "townsman" });
    home(w).gold = 0;
    g.step(w);
    expect(g.allIn(w, 0)).toBe(true);
    expect(w.winner).toBeNull();
    g.hurt(w, w.fighters[0] as g.Fighter, 9999, null);
    g.step(w);
    expect(w.winner).toBe(1);
  });

  test("gold: no sending what you can't pay for, and copies are fine", () => {
    const w = world("men");
    home(w).gold = g.character("hunter").cost + 5;
    expect(g.command(w, { kind: "send", character: "hunter" })).toBeNull();
    expect(g.command(w, { kind: "send", character: "hunter" })).toBe("Not enough tokens.");
    expect(g.command(w, { kind: "send", character: "jack" })).toBe("They're not in your pack.");
    send(w, "hunter");
    expect(w.fighters.filter((f) => f.character === "hunter")).toHaveLength(2);
  });

  test("people land near your castle or on a patch you hold, and nowhere else", () => {
    const w = world("men");
    const patch = w.patches[0] as g.Patch;
    const at = { x: patch.x, y: patch.y };
    const drop = () => g.command(w, { kind: "send", character: "townsman", at });
    const before = home(w).gold;
    expect(drop()).toBe("You don't hold that ground.");
    expect(home(w).gold).toBe(before);
    expect(
      g.command(w, { kind: "send", character: "townsman", at: { x: 280, y: 620 } }),
    ).toBeNull();
    patch.owner = 1;
    expect(drop()).toBe("You don't hold that ground.");
    patch.owner = 0;
    expect(drop()).toBeNull();
    expect(w.fighters.at(-1)?.order.kind).toBe("hold");
  });

  test("hitting their castle takes their gold, and counts as points; patches don't", () => {
    const w = world("men", ["max"]);
    const max = send(w, "max");
    max.order = { kind: "siege" };
    home(w).gold = 100;
    run(w, 25);
    const [us, them] = w.sides as [g.SideState, g.SideState];
    expect(them.gold).toBeLessThan(500);
    expect(us.tally.taken).toBeCloseTo(500 - them.gold, 5);
    expect(us.gold).toBeCloseTo(100 + us.tally.taken, 5);
    expect(g.pointsFor(w).total).toBe(Math.round(us.tally.taken));
  });

  test("a castle throws where you can see it coming, and you can step away", () => {
    const w = world("men");
    const f = send(w, "townsman");
    f.order = { kind: "hold", x: 360, y: 300 };
    while (!w.lobs.length) g.step(w);
    const before = f.hp;
    f.order = { kind: "hold", x: 490, y: 420 };
    run(w, 1.5);
    expect(w.lobs).toHaveLength(0);
    expect(f.hp).toBe(before);
  });

  test("orders reach only your own side", () => {
    const w = world("men");
    const sam = g.spawn(w, 1, "sam", { x: 200, y: 200 }, { kind: "siege" });
    const before = sam.order;
    g.command(w, { kind: "order", ids: [sam.id], order: { kind: "raid" } });
    expect(sam.order).toEqual(before);
    expect(g.command(w, { kind: "power", id: sam.id })).toBe("Not ready.");
  });
});

describe("battles between friends", () => {
  test("two to five can play, repeats and all, and somebody always wins", () => {
    for (const n of [2, 3, 4, 5]) {
      const seats = Array.from({ length: n }, (_, i) => {
        const kingdom = g.ALL_KINGDOMS[(i >> 1) % 3] as g.Kingdom;
        return { kingdom, pack: g.defaultPack(kingdom), style: g.styleAt(6) };
      });
      const w = g.newWorld({ seats, seed: n });
      for (const p of w.sides.flatMap((s) => Object.values(s.places)).concat(w.patches as never))
        if (typeof p === "object") {
          expect(p.x).toBeGreaterThan(0);
          expect(p.x).toBeLessThan(w.field.w);
        }
      while (w.winner === null && w.t < 900) g.step(w);
      expect(w.winner).not.toBeNull();
      expect(w.sides.filter((s) => !s.bust)).toHaveLength(1);
    }
  });

  test("seen from the far side, your castle's at the bottom and your taps still land", () => {
    const seats = [
      { kingdom: "men", pack: [] },
      { kingdom: "men", pack: [] },
    ] as g.Seat[];
    const w = g.newWorld({ seats, seed: 1 });
    const mine = g.turnWorld(w);
    expect(mine.sides[1]?.places.castle).toEqual({ x: 360, y: 716 });
    expect(g.turnWorld(mine)).toEqual(w);
    const send = { kind: "send", character: "townsman", at: { x: 330, y: 620 } } as const;
    expect(g.command(w, send, 1)).toBe("You don't hold that ground.");
    expect(g.command(w, g.turnCommand(w, send), 1)).toBeNull();
  });
});

describe("the jokes that matter", () => {
  const quiet = (k: g.Kingdom, pack: string[]) => world(k, pack);

  test("Charlie steals gold, and it's worth half as much again at home", () => {
    const w = quiet("men", ["charlie"]);
    send(w, "charlie");
    run(w, 25);
    expect(home(w).tally.taken).toBeGreaterThan(0);
    const trip = home(w).tally.taken;
    expect(trip % 1).toBe(0);
    expect(trip).toBeGreaterThanOrEqual(34 * g.STOLEN_BONUS);
  });

  test("Sol becomes a butterfly if he lives that long", () => {
    const w = quiet("men", ["sol"]);
    const sol = send(w, "sol");
    run(w, 39);
    expect(sol.changed).toBe(false);
    run(w, 2);
    expect(sol.changed).toBe(true);
    expect(g.numbers(sol).magic).toBe(true);
  });

  test("Dex's Prozac comes out of Hunter's side while he's out, and never more than there is", () => {
    const w = quiet("men", ["hunter"]);
    send(w, "hunter");
    home(w).gold = 100;
    run(w, 16);
    expect(home(w).gold).toBe(88);
    home(w).gold = 5;
    run(w, 15);
    expect(home(w).gold).toBe(0);
  });

  test("a rooster snaps a friend out of it", () => {
    const w = quiet("men", ["rooster"]);
    const [pal, rooster] = [send(w, "townsman"), send(w, "rooster")];
    g.give(w, pal, "stun", 9);
    rooster.powerReadyAt = 0;
    g.command(w, { kind: "power", id: rooster.id });
    expect(g.has(w, pal, "stun")).toBe(false);
  });

  test("Connor wins over three minions, never anyone with a name, and they fight for him", () => {
    const w = quiet("men", ["connor"]);
    const connor = send(w, "connor");
    connor.powerReadyAt = 0;
    const at = (i: number) => ({ x: connor.x - 40 + i * 20, y: connor.y - 50 });
    for (let i = 0; i < 5; i++) g.spawn(w, 1, "rat", at(i), { kind: "siege" });
    const sam = g.spawn(w, 1, "sam", at(2), { kind: "siege" });
    expect(g.command(w, { kind: "power", id: connor.id })).toBeNull();
    const rats = w.fighters.filter((f) => f.character === "rat");
    expect(rats.filter((f) => f.side === 0)).toHaveLength(3);
    expect(sam.side).toBe(1);
    expect(g.has(w, sam, "stun")).toBe(true);
    // Yours to command from then on.
    const [mine] = rats.filter((f) => f.side === 0);
    g.command(w, { kind: "order", ids: [(mine as g.Fighter).id], order: { kind: "mine" } });
    expect(mine?.order.kind).toBe("mine");
  });

  test("Hunter's roar lifts his own side, and Sol's nap heals whoever's beside him", () => {
    const w = quiet("men", ["hunter", "sol"]);
    const [hunter, sol, pal] = [send(w, "hunter"), send(w, "sol"), send(w, "townsman")];
    for (const f of [hunter, sol]) f.powerReadyAt = 0;
    Object.assign(sol, { x: pal.x + 30, y: pal.y });
    g.command(w, { kind: "power", id: hunter.id });
    expect(g.has(w, pal, "flattered")).toBe(true);
    pal.hp = 10;
    g.command(w, { kind: "power", id: sol.id });
    run(w, 2);
    expect(pal.hp).toBeGreaterThan(25);
  });

  test("Max sends everyone nearby at the biggest enemy, but not a gold runner", () => {
    const w = quiet("men", ["max", "charlie"]);
    const [max, pal, charlie] = [send(w, "max"), send(w, "townsman"), send(w, "charlie")];
    max.powerReadyAt = 0;
    g.spawn(w, 1, "rat", { x: max.x, y: max.y - 90 }, { kind: "siege" });
    const owen = g.spawn(w, 1, "owen", { x: max.x, y: max.y - 170 }, { kind: "siege" });
    g.command(w, { kind: "power", id: max.id });
    expect(pal.order).toEqual({ kind: "attack", id: owen.id });
    expect(charlie.order.kind).toBe("raid");
  });

  test("Charlie's smoke stops whoever's chasing him, and Payton's scream whoever he passes", () => {
    const w = quiet("men", ["charlie", "payton"]);
    const charlie = send(w, "charlie");
    charlie.powerReadyAt = 0;
    g.command(w, { kind: "power", id: charlie.id });
    run(w, 0.6);
    const [puff] = w.smoke;
    const rat = g.spawn(w, 1, "rat", { x: puff?.x ?? 0, y: puff?.y ?? 0 }, { kind: "siege" });
    run(w, 0.1);
    expect(g.has(w, rat, "stun")).toBe(true);
    expect(g.has(w, charlie, "stun")).toBe(false);
    const payton = send(w, "payton");
    payton.powerReadyAt = 0;
    const near = g.spawn(w, 1, "rat", { x: payton.x + 45, y: payton.y - 60 }, { kind: "siege" });
    g.command(w, { kind: "power", id: payton.id });
    run(w, 0.3);
    expect(near.hp <= 0 || g.has(w, near, "stun")).toBe(true);
  });

  test("the possum dies twice", () => {
    const w = quiet("wild", ["possum"]);
    const possum = send(w, "possum");
    g.hurt(w, possum, 9999, null);
    expect(possum.hp).toBeGreaterThan(0);
    run(w, 3);
    g.hurt(w, possum, 9999, null);
    expect(possum.hp).toBe(0);
  });

  test("a gold patch goes to whoever stands on it, and pays while they hold it", () => {
    const w = quiet("men", []);
    const f = send(w, "townsman");
    g.command(w, { kind: "order", ids: [f.id], order: { kind: "mine" } });
    run(w, 14);
    expect(w.patches.filter((p) => p.owner === 0).length).toBeGreaterThan(0);
    const before = home(w).gold;
    run(w, 5);
    expect(home(w).gold - before).toBeGreaterThan(5 * 1.5);
    expect(g.pointsFor(w).total).toBe(0);
  });

  test("Payton faints when Jason turns up", () => {
    const w = quiet("men", ["payton"]);
    const payton = send(w, "payton");
    g.spawn(w, 1, "rat", { x: payton.x, y: payton.y - 60 }, { kind: "siege" });
    run(w, 0.2);
    expect(g.has(w, payton, "stun")).toBe(false);
    g.spawn(w, 1, "jason", { x: payton.x, y: payton.y - 80 }, { kind: "siege" });
    payton.quirkAt = -99;
    run(w, 0.1);
    expect(g.has(w, payton, "stun")).toBe(true);
  });

  test("David's bus lets five townsmen off, and Ben can't go down while he's berserk", () => {
    const w = quiet("men", ["david"]);
    const david = send(w, "david");
    run(w, 4);
    g.command(w, { kind: "power", id: david.id });
    expect(w.fighters.some((f) => f.character === "bus")).toBe(true);
    run(w, 2);
    expect(w.fighters.some((f) => f.character === "bus")).toBe(false);
    expect(w.fighters.filter((f) => f.character === "townsman")).toHaveLength(5);
    const ben = g.spawn(w, 1, "ben", { x: 200, y: 200 }, { kind: "defend" });
    g.give(w, ben, "berserk", 4);
    g.hurt(w, ben, 9999, david);
    expect(ben.hp).toBe(1);
  });
});
