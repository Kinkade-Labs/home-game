/** Following a player through a hand: the log's the one the dealer would write, and ranges only shrink. */
import { playSpot } from "../kit/spot";
import { layOut } from "./groups";
import { everybody, followLine, sortBoard } from "./jobs";
import { type Line, logOf, STARTS } from "./line";

const line: Line = {
  start: "called",
  seat: "BB",
  stack: 200,
  hand: ["Ks", "Qs"],
  board: ["Kh", "9h", "4c", "3s"],
  acts: [
    { did: "call", size: 0.75 },
    { did: "call", size: 0.75 },
    { did: null, size: 0.75 },
  ],
};

it("writes the log the dealer would have", () => {
  const dealt = playSpot({
    spot: {
      id: "t.follow",
      players: 9,
      hero: "HJ",
      cards: "Ks Qs",
      villains: { BB: { type: "station" } },
      line: {
        pre: "HJ raise 10, BB call",
        flop: { cards: "Kh 9h 4c", acts: "BB check, HJ bet 16, BB call" },
        turn: { card: "3s", acts: "BB check, HJ bet 40" },
      },
    },
  });
  const theirs = dealt.frames
    .flatMap((f) => f.events)
    .filter((e) => !["deal", "street"].includes(e.type))
    .map((e) =>
      JSON.stringify(e)
        .replaceAll("seat:BB", "them")
        .replace(/"street":"\w+",?/, ""),
    );
  const ours = (logOf(line).at(-1)?.log ?? []).map((e) =>
    JSON.stringify(e).replace(/"street":"\w+",?/, ""),
  );
  // Ours goes one further: their call, which is what we're asking about.
  const same = ours.slice(0, -1).map((e) => e.replaceAll(/"seat:/g, '"').replaceAll('"you"', "Y"));
  expect(same).toEqual(theirs.map((e) => e.replaceAll(/"seat:/g, '"').replaceAll('"you"', "Y")));
  expect(ours.at(-1)).toContain('"type":"call","player":"them"');
});

it("says each step, the pot and what's behind", () => {
  const told = logOf(line);
  expect(told.map((t) => t.did)).toEqual([
    "Called $10",
    "Called $16 into $21",
    "Called $40 into $53",
  ]);
  expect(told.map((t) => t.pot)).toEqual([21, 53, 133]);
  expect(told.at(-1)?.behind).toBe(134);
});

it("every start and seat gives a range, and it never grows", () => {
  for (const { id: start, seats } of STARTS)
    for (const seat of seats)
      for (const type of ["nit", "maniac"] as const)
        for (const did of ["call", "bet", "raise", "check"] as const) {
          const acts = [did, did, did].map((d) => ({ did: d, size: 1 }));
          const steps = followLine(type, {
            ...line,
            start,
            seat,
            board: ["Kh", "9h", "4c", "3s", "2d"],
            acts,
          });
          expect(steps.length).toBe(4);
          for (const [i, s] of steps.entries()) {
            expect(s.combos).toBeGreaterThan(0);
            if (i) expect(s.combos).toBeLessThanOrEqual((steps[i - 1]?.combos ?? 0) + 0.5);
          }
        }
}, 60_000);

it("a station who keeps calling keeps more pairs than a nit does", () => {
  const [station, nit] = everybody(line, ["station", "nit"]);
  const pairs = (o = station) => o?.parts.find((p) => p.id === "pair")?.share ?? 0;
  expect(pairs(station)).toBeGreaterThan(pairs(nit));
});

it("sorts a board the way people talk about it", () => {
  const map = sortBoard(["Kh", "9h", "4c"]);
  const is = (k: string) => map[k]?.group;
  expect(is("KsKd")).toBe("set");
  expect(is("Ks9s")).toBe("two");
  expect(is("AsAd")).toBe("top");
  expect(is("KsQs")).toBe("top");
  expect(is("QsQd")).toBe("pair");
  expect(map.Ah9d).toEqual({ group: "pair" });
  expect(map.Ah5h).toEqual({ group: "draw", draws: "flush" });
  expect(map.QsJd).toEqual({ group: "draw", draws: "gut" });
  expect(is("As7d")).toBe("ace");
  expect(is("7s2d")).toBe("none");
  const laid = layOut(
    {
      combos: [
        { cards: ["Ks", "Kd"], weight: 1 },
        { cards: ["7s", "2d"], weight: 0.5 },
      ],
    },
    map,
    [],
  );
  expect(laid.combos).toBe(1.5);
  expect(laid.parts.map((p) => [p.id, Number(p.share.toFixed(2))])).toEqual([
    ["set", 0.67],
    ["none", 0.33],
  ]);
});
