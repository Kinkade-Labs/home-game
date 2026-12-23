import type { HandView, SeatInHand, TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CountPlans } from "./count";
import { Director } from "./director";
import { Felt } from "./felt";
import { type Result, results, strength } from "./hands";
import { discCenter, fitTable, placesFor, studPlacesFor } from "./layout";

const person = (username: string): PublicPlayer => ({
  username,
  name: username,
  displayName: username.charAt(0).toUpperCase() + username.slice(1),
  venmo: "",
  avatar: "shark",
});
const players = { hunter: person("hunter"), marcus: person("marcus"), chris: person("chris") };

const seat = (id: string, o: Partial<SeatInHand> = {}): SeatInHand => ({
  id,
  stack: 20_000,
  committed: 0,
  folded: false,
  allIn: false,
  cardCount: 2,
  shown: null,
  faceUp: [],
  drew: null,
  ...o,
});

function hand(o: Partial<HandView>): HandView {
  return {
    number: 2,
    game: "stud",
    modifiers: [],
    street: "3rd street",
    phase: "bet",
    button: "marcus",
    boards: [[]],
    canRabbit: false,
    toAct: "chris",
    currentBet: 0,
    pot: 0,
    potTotal: 150,
    seats: [],
    you: null,
    options: null,
    pendingFaceUp: null,
    won: {},
    runTwice: null,
    runs: 1,
    straddle: null,
    straddles: [],
    limit: null,
    opener: null,
    flip: null,
    ...o,
  };
}

function table(h: HandView): TableView {
  return {
    status: "open",
    host: "hunter",
    seats: [
      { seat: 0, player: "hunter", stack: 20_000, sittingOut: false, away: false, leaving: false },
      { seat: 1, player: "chris", stack: 20_000, sittingOut: false, away: false, leaving: false },
      { seat: 2, player: "marcus", stack: 20_000, sittingOut: false, away: false, leaving: false },
    ],
    buttonSeat: 2,
    game: h.game,
    hand: h,
    stats: {},
    sideCounts: {},
    stakesByGame: {
      stud: { blinds: null, ante: 50, bringIn: 100, smallBet: 200, bigBet: 400 },
      "27td": { blinds: { small: 100, big: 200 }, ante: 0, bringIn: 0, smallBet: 200, bigBet: 400 },
    },
  } as unknown as TableView;
}

const felt = (
  view: TableView,
  places = placesFor(3, 0, true),
  awards: Result[] = [],
  onRabbit?: () => void,
) =>
  render(
    <Felt
      view={view}
      awards={awards}
      onRabbit={onRabbit}
      you="hunter"
      players={players}
      places={places}
      acting={view.hand?.toAct ?? null}
      sec={null}
      note={null}
      pot={0}
      onSeat={() => {}}
      onEmpty={() => {}}
      onMine={() => {}}
    />,
  );

describe("stud at the table (3A)", () => {
  const stud = table(
    hand({
      seats: [
        seat("marcus", { cardCount: 3, faceUp: ["Qs"] }),
        seat("hunter", { cardCount: 3, faceUp: ["Kc"] }),
        seat("chris", { cardCount: 3, faceUp: ["2c"] }),
      ],
      you: { id: "hunter", cards: ["Ah", "Kh", "Kc"] },
      opener: { player: "chris", reason: "bring-in", showing: "Two of clubs" },
    }),
  );

  it("each seat's row: its down cards as backs, its up cards face up; who brings it in and why", () => {
    const { container } = felt(stud, studPlacesFor(3, [0, 1, 2], 0, true) as never);
    const chris = container.querySelector('.seat[data-p="chris"]') as HTMLElement;
    expect(chris.dataset.side).toBe("r");
    expect(chris.querySelectorAll(".ups .dn i")).toHaveLength(2);
    expect(chris.querySelector(".ups .uc .pc")?.getAttribute("data-c")).toBe("2c");
    expect(chris.querySelector(".why")?.textContent).toBe("Low card · brings in");
    // Only up cards and your own: nobody else's down cards anywhere.
    const faces = [...container.querySelectorAll("[data-c]")].map((e) => e.getAttribute("data-c"));
    expect(faces.sort()).toEqual(["2c", "Ah", "Kc", "Kh", "Qs"].sort());
  });

  it("your seven split: Down · only you, then Up · everyone sees; the street and its bet", () => {
    felt(stud, studPlacesFor(3, [0, 1, 2], 0, true) as never);
    expect(screen.getByText("Down · only you")).toBeTruthy();
    expect(screen.getByText("Up · everyone sees")).toBeTruthy();
    const down = document.querySelector("#h-down .cards") as HTMLElement;
    expect([...down.querySelectorAll(".pc")].map((e) => e.getAttribute("data-c"))).toEqual([
      "Ah",
      "Kh",
    ]);
    expect(document.querySelector("#street .now")?.textContent).toBe("3rd");
    expect(screen.getByText("Pot-limit · $2 minimum")).toBeTruthy();
    // No dealer button in stud.
    expect(document.querySelector(".dbtn")).toBeNull();
  });

  it("at showdown a shown row has every card, the ones that were down marked", () => {
    const done = table(
      hand({
        phase: "done",
        street: "Showdown",
        seats: [
          seat("marcus", {
            cardCount: 7,
            faceUp: ["Qs", "Qc", "5h", "8d"],
            shown: ["8c", "4h", "Qs", "Qc", "5h", "8d", "6s"],
          }),
          seat("hunter", { cardCount: 7, faceUp: ["Kc", "7d", "Kd", "2s"] }),
          seat("chris", { folded: true, cardCount: 3, faceUp: ["2c"] }),
        ],
        you: { id: "hunter", cards: ["Ah", "Kh", "Kc", "7d", "Kd", "2s", "Js"] },
      }),
    );
    const { container } = felt(done, studPlacesFor(3, [0, 1, 2], 0, true) as never);
    const marcus = container.querySelector('.seat[data-p="marcus"]') as HTMLElement;
    expect(marcus.querySelectorAll(".ups .dn i")).toHaveLength(0);
    expect(
      [...marcus.querySelectorAll(".ups .pc.was")].map((e) => e.getAttribute("data-c")),
    ).toEqual(["8c", "4h", "6s"]);
  });
});

describe("triple draw at the table (4A)", () => {
  it("the round's track in the middle and what each player drew at their seat", () => {
    const view = table(
      hand({
        game: "27td",
        street: "Draw 1",
        phase: "draw",
        toAct: "hunter",
        seats: [
          seat("marcus", { cardCount: 5, drew: 1 }),
          seat("hunter", { cardCount: 5 }),
          seat("chris", { cardCount: 5, drew: 0 }),
        ],
        you: { id: "hunter", cards: ["Ks", "2s", "9h", "4d", "7c"] },
      }),
    );
    const { container } = felt(view);
    expect(screen.getByText("Draw 1 of 3")).toBeTruthy();
    expect(container.querySelectorAll(".steps li")).toHaveLength(7);
    expect(container.querySelector(".steps li.now")?.textContent).toBe("1");
    expect(container.querySelector('.seat[data-p="marcus"] .drew')?.textContent).toBe("Drew 1");
    expect(container.querySelector('.seat[data-p="chris"] .drew')?.textContent).toBe("Pat");
    expect(container.querySelectorAll('.seat[data-p="marcus"] .backs i')).toHaveLength(5);
    // Your five, low to high.
    expect(
      [...container.querySelectorAll(".hole .pc")].map((e) => e.getAttribute("data-c")),
    ).toEqual(["2s", "4d", "7c", "9h", "Ks"]);
  });
});

it("distinguishes rabbit cards from the real board and shows both seat statuses", () => {
  const view = table(
    hand({
      game: "nlhe",
      phase: "done",
      toAct: null,
      boards: [["Ac", "3d", "7s"]],
      rabbit: [["Kh", "5s"]],
    }),
  );
  for (const seat of view.seats) if (seat) seat.status = seat.player === "hunter" ? "☕" : "🍀";
  const { container } = felt(view);
  expect(container.querySelectorAll(".rabbit-card")).toHaveLength(2);
  expect(screen.getByText("☕")).toBeTruthy();
  expect(screen.getAllByText("🍀")).toHaveLength(2);
  expect(screen.getByLabelText(/Rabbit: K hearts, 5 spades/)).toBeTruthy();
});

describe("what the table can say about a hand", () => {
  const celestial = hand({
    game: "celestial",
    boards: [["Kh", "5d", "2c", "9s", "Ts"]],
    seats: [seat("hunter"), seat("marcus", { cardCount: 5, faceUp: ["Jd"] })],
    you: { id: "hunter", cards: ["Ks", "5s", "Ac", "Qd", "8h"] },
  });
  it("keeps the public replacement in the hand, with badges in a separate row", () => {
    const view = table(celestial);
    view.stats = { marcus: { handsWon: 4, streak: 2 } };
    view.sideCounts = { nit: { marcus: 3 } };
    const { container } = felt(view);
    const other = container.querySelector('.seat[data-p="marcus"]');
    expect(other?.querySelector(".seat-hand .backs b")).toHaveTextContent("4");
    expect(other?.querySelector(".seat-hand .faceup")).toHaveAccessibleName("Face up: J diamonds");
    expect(other?.querySelector(".seat-stack .nitb")).toHaveTextContent("3");
    expect(other?.querySelector(".badges .streak")).toHaveTextContent("2");
    expect(other?.querySelector(".dbtn")).toHaveAttribute("data-edge", "left");
    expect(container.querySelector(".strength")).toHaveTextContent(
      "Board: Two pair · Hand: High card",
    );
  });

  it("never uses a private hand to explain a public award, even to the winner", () => {
    const done = { ...celestial, phase: "done" as const, won: { hunter: 200 } };
    const log = [award("hunter", "uncontested")];
    expect(results(done, log)[0]).toMatchObject({ name: "", cards: [] });
    expect(strength(done)).toBe("");
    const shown = { ...done, seats: [seat("hunter", { shown: celestial.you?.cards })] };
    expect(results(shown, log)[0]?.name).toContain("Two pair, kings and fives");
  });

  it("shows every split share with one hand name on the felt", () => {
    const done = hand({
      game: "nlhe",
      phase: "done",
      boards: [["Ah", "Kh", "Qh", "Jh", "Th"]],
      seats: [seat("hunter", { shown: ["2c", "3c"] }), seat("marcus", { shown: ["4c", "5c"] })],
    });
    const awards = results(done, [award("hunter", "hi"), award("marcus", "hi")]);
    const { container } = felt(table(done), placesFor(3, 0, true), awards);
    const result = container.querySelector(".center .awards");
    expect(result).toHaveTextContent("Split");
    expect(result).toHaveTextContent("You $1");
    expect(result).toHaveTextContent(/marcus \$1/i);
    expect(result?.textContent?.split(awards[0]?.name ?? "")).toHaveLength(2);
  });

  it("scores each Celestial half with its own evaluator and lights only the cards that won", () => {
    const done = hand({
      ...celestial,
      phase: "done",
      won: { hunter: 100, marcus: 100 },
      seats: [
        seat("hunter", { shown: celestial.you?.cards }),
        seat("marcus", { shown: ["Jd", "Jh", "Jc", "4c", "3s"] }),
      ],
    });
    const awards = results(done, [award("hunter", "hi"), award("marcus", "own")]);
    expect(awards[0]).toMatchObject({
      label: "Board half · Omaha",
      name: "Two pair, kings and fives",
    });
    expect(awards[1]).toMatchObject({ label: "Hand half", name: "Three of a kind, jacks" });
    const { container } = felt(table(done), placesFor(3, 0, true), awards.slice(0, 1));
    expect(container.querySelectorAll(".board .winning")).toHaveLength(3);
    expect(container.querySelectorAll(".hole .winning")).toHaveLength(2);
    expect(container.querySelectorAll(".shown .winning")).toHaveLength(0);
    expect(container.querySelector(".center .awards")).toHaveTextContent("Board half · Omaha");
    expect(container.querySelector(".center .awards")).toHaveTextContent("You win");
    const second = felt(table(done), placesFor(3, 0, true), awards.slice(1)).container;
    expect(second.querySelectorAll(".shown .winning")).toHaveLength(5);
    expect(second.querySelectorAll(".board .winning, .hole .winning")).toHaveLength(0);
  });

  it("keeps the reveal and both awards in order through a table update", () => {
    vi.useFakeTimers();
    const setAward = vi.fn();
    const director = new Director(
      document.createElement("div"),
      document.createElement("div"),
      new CountPlans(),
      {
        you: () => null,
        setTurn: vi.fn(),
        setAward,
        potOf: () => 200,
        handName: () => "",
        offset: () => 0,
      },
    );
    const next = table({ ...celestial, phase: "done", won: { hunter: 100, marcus: 100 } });
    next.stakesByGame.celestial = {
      blinds: null,
      ante: 50,
      bringIn: 0,
      smallBet: 200,
      bigBet: 400,
    };
    next.nextDealAt = Date.now() + 10000;
    try {
      director.prepare(table(celestial), next, [
        { type: "show", player: "hunter", cards: celestial.you?.cards ?? [], hands: [] },
        award("hunter", "hi").event,
        award("marcus", "own").event,
      ]);
      director.play();
      expect(setAward.mock.calls).toEqual([[""]]);
      vi.advanceTimersByTime(1000);
      expect(setAward).toHaveBeenLastCalledWith("0:0:hi");
      director.prepare(next, next, []);
      director.play();
      vi.advanceTimersByTime(3000);
      expect(setAward.mock.calls).toEqual([[""], ["0:0:hi"], ["0:0:own"]]);
    } finally {
      director.destroy();
      vi.useRealTimers();
    }
  });

  it("holds every card of a runout back until its own street, on both runs", () => {
    const root = document.createElement("div");
    root.innerHTML = `<div class="center">${'<div class="board"><i class="pc"></i><i class="pc"></i><i class="pc"></i><i class="pc"></i><i class="pc"></i></div>'.repeat(2)}</div>`;
    // How long each element is held or moving: its last animation's length.
    const until = new Map<Element, number[]>();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    for (const el of root.querySelectorAll<HTMLElement>(".board, .pc")) {
      el.animate = ((_: unknown, o: { duration: number }) => {
        until.set(el, [...(until.get(el) ?? []), o.duration]);
        return { finished: new Promise(() => {}), finish() {}, cancel() {} };
      }) as never;
    }
    const director = new Director(root, document.createElement("div"), new CountPlans(), {
      you: () => null,
      setTurn: vi.fn(),
      setAward: vi.fn(),
      potOf: () => 200,
      handName: () => "",
      offset: () => 0,
    });
    const board = (b: number, cards: import("@home-game/dealer").Card[]) =>
      ({ type: "board", board: b, street: "", cards }) as const;
    const before = table(hand({ game: "nlhe", boards: [[]] }));
    const after = table(hand({ game: "nlhe", phase: "done", runs: 2, boards: [[], []] }));
    after.stakesByGame.nlhe = {
      blinds: { small: 100, big: 200 },
      ante: 0,
      bringIn: 0,
      smallBet: 200,
      bigBet: 400,
    };
    after.nextDealAt = null;
    try {
      director.prepare(before, after, [
        { type: "runs", runs: 2, reason: "agreed" },
        board(0, ["2c", "7d", "9s"]),
        board(1, ["Ks", "4c", "8d"]),
        board(0, ["Tc"]),
        board(1, ["Jc"]),
        board(0, ["3h"]),
        board(1, ["5s"]),
      ]);
      director.play();
      const boards = [...root.querySelectorAll(".board")];
      const held = boards.flatMap((b) => [...b.querySelectorAll(".pc")].map((c) => until.get(c)));
      // Each card is held once, and each lands after the one before it, run 1 then run 2.
      expect(held.every((h) => h?.length === 1)).toBe(true);
      const times = held.map((h) => h?.[0] ?? 0);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(new Set(times).size).toBe(10);
      // The second board drops in once, before its first card lands.
      expect(until.get(boards[1] as Element)).toHaveLength(1);
      expect(until.get(boards[1] as Element)?.[0]).toBeLessThan((times[5] ?? 0) + 200);
    } finally {
      director.destroy();
      vi.unstubAllGlobals();
    }
  });

  it("distinguishes a tie from two boards, separate runs and a side pot", () => {
    const done = hand({
      game: "nlhe",
      phase: "done",
      boards: [
        ["Ah", "Kh", "Qh", "Jh", "Th"],
        ["Ks", "Kc", "3h", "5d", "8s"],
      ],
      seats: [seat("hunter", { shown: ["Kd", "Qs"] }), seat("marcus", { shown: ["7c", "8d"] })],
    });
    const log = [
      award("hunter", "hi"),
      award("marcus", "hi"),
      award("hunter", "hi", 1),
      award("hunter", "hi", 1, 1),
    ];
    expect(results(done, log).map((a) => a.label)).toEqual([
      "Main pot · Board 1 · Split",
      "Main pot · Board 1 · Split",
      "Main pot · Board 2",
      "Side pot 1 · Board 2",
    ]);
    expect(results({ ...done, runs: 2 }, log)[2]).toMatchObject({
      label: "Main pot · Run 2",
      name: "Three of a kind, kings",
    });
    expect(results(done, log)[0]?.cards).not.toContain("Kd");
  });

  it("lights only the active PLO board, even with a shared flop", () => {
    const cards = ["Ah", "Kh", "As", "Ks"];
    const done = hand({
      game: "plo",
      phase: "done",
      runs: 2,
      boards: [
        ["Jh", "Th", "2c", "3s", "4h"],
        ["Jh", "Th", "2c", "Qh", "4s"],
      ],
      seats: [seat("hunter", { shown: cards })],
      you: { id: "hunter", cards },
    });
    const awards = results(done, [award("hunter", "hi"), award("hunter", "hi", 1)]);
    const { container } = felt(
      table(done),
      placesFor(3, 0, true),
      awards.filter((a) => a.step === "1:0:hi"),
    );
    expect(container.querySelector(".center .awards")).toHaveTextContent("Run 2");
    const boards = container.querySelectorAll(".board");
    expect(boards[0]?.querySelectorAll(".winning")).toHaveLength(0);
    expect(boards[1]?.querySelectorAll(".winning")).toHaveLength(3);
    expect(container.querySelectorAll(".hole .winning")).toHaveLength(2);
  });

  it("uses only your cards for lowball and respects Omaha's two-card rule", () => {
    const cards = ["7s", "5c", "4s", "3d", "2s"];
    expect(strength(hand({ game: "27td", you: { id: "hunter", cards } }))).toBe("Seven-five low");
    expect(
      strength(
        hand({
          game: "plo",
          boards: [["Ah", "Kh", "Qh", "Jh", "Th"]],
          you: { id: "hunter", cards: cards.slice(0, 4) },
        }),
      ),
    ).not.toBe("Royal flush");
    expect(strength(hand({ game: "nlhe", you: { id: "hunter", cards: ["Jc", "Jd"] } }))).toBe(
      "Pair of jacks",
    );
    expect(strength(hand({ you: null }))).toBe("");
  });

  it("keeps your dealer button off the plate and above the cards", () => {
    const { container } = felt(table({ ...celestial, button: "hunter" }));
    expect(container.querySelector(".me > .dbtn")).toHaveAttribute("data-edge", "above");
    expect(container.querySelector(".plate .dbtn")).toBeNull();
  });

  it("fits the felt and all its contents with a single scale after chat and controls", () => {
    for (const phone of [true, false]) {
      for (const w of [320, 390, 480, 720, 1100, 1920]) {
        for (const h of [260, 430, 540, 740, 1160]) {
          const { width, height, scale } = fitTable(w, h, phone);
          expect(width * scale).toBeLessThanOrEqual(w + 0.001);
          expect(height * scale).toBeLessThanOrEqual(h + 0.001);
          expect(width / height).toBeGreaterThan(phone ? 0.55 : 1.5);
          expect(width / height).toBeLessThanOrEqual(phone ? 0.82 : 2);
        }
      }
    }
  });

  it("spaces a partial table in seat order with the viewer at the foot", () => {
    for (const phone of [false, true]) {
      const seats = placesFor(10, 6, phone, [0, 1, 6, 9]);
      expect([seats[6], seats[9], seats[0], seats[1]]).toEqual(placesFor(4, 0, phone));
      expect(seats[2]).toBeUndefined();
      expect(placesFor(10, 0, phone).filter(Boolean)).toHaveLength(10);
    }
  });

  it("keeps bets on the inward side of the stud card rows only on desktop", () => {
    const taken = Array.from({ length: 10 }, (_, i) => i);
    const rails = (phone: boolean) =>
      studPlacesFor(10, taken, 2, phone).map((place) => place?.rail);
    expect(rails(false)).toEqual([
      "low",
      "low",
      undefined,
      "low",
      "low",
      "high",
      "high",
      undefined,
      "high",
      "high",
    ]);
    expect(rails(true).every((rail) => rail === undefined)).toBe(true);
  });

  it("gives each desktop opponent a distinct betting spot inward from their seat", () => {
    for (let n = 2; n <= 10; n++) {
      for (let bottom = 0; bottom < n; bottom++) {
        const spots = new Set<string>();
        for (const [
          index,
          {
            seat: [x, y],
            bet,
          },
        ] of placesFor(n, bottom, false).entries()) {
          if (index === bottom) continue;
          if (!bet) throw new Error("Missing betting spot");
          const [bx, by] = bet;
          if (x !== 50) expect(Math.abs(50 - bx)).toBeLessThan(Math.abs(50 - x));
          expect(Math.abs(47 - by)).toBeLessThanOrEqual(Math.abs(47 - y));
          expect(((bx - 50) / 40) ** 2 + ((by - 47) / 33) ** 2).toBeLessThan(1);
          spots.add(bet.join());
        }
        expect(spots.size).toBe(n - 1);
      }
    }
  });

  it("balances the ring around the viewer at every supported seat count", () => {
    for (const phone of [false, true]) {
      for (let n = 2; n <= 10; n++) {
        const places = placesFor(n, 0, phone);
        expect(places).toHaveLength(n);
        expect(new Set(places.map(({ seat }) => seat.join())).size).toBe(n);
        for (const [
          i,
          {
            seat: [x, y],
          },
        ] of places.entries()) {
          expect(places[(n - i) % n]?.seat).toEqual([100 - x, y]);
        }
        if (n >= 6) {
          expect(places[1]?.seat[1]).toBeGreaterThan(50);
          expect(places[n - 1]?.seat[1]).toBeGreaterThan(50);
        }
      }
    }
  });

  it("anchors the disc toward the middle for every seat and rotation", () => {
    for (const phone of [false, true])
      for (let n = 2; n <= 10; n++)
        for (let bottom = 0; bottom < n; bottom++) {
          const places = placesFor(n, bottom, phone);
          expect(places[bottom]?.dealer).toBe("above");
          for (const {
            seat: [x, y],
            dealer,
          } of places) {
            const width = phone ? 390 : 1024;
            const height = phone ? 550 : 720;
            const cx = (width * x) / 100,
              cy = (height * y) / 100;
            const w = phone ? 42 : 65,
              h = phone ? 43 : 70;
            const seat = { left: cx - w, right: cx + w, top: cy - h, bottom: cy + h };
            const cards = { left: cx - w - 9, right: cx + w + 9, top: cy - h - 5, bottom: cy };
            const r = phone ? 10 : 14;
            const [px, py] = discCenter(
              seat,
              { left: 0, top: 0, right: width, bottom: height },
              [cards],
              2 * r,
            );
            expect((px - cx) * (width / 2 - cx) + (py - cy) * (height / 2 - cy)).toBeGreaterThan(0);
            for (const b of [seat, cards])
              expect(
                px + r < b.left || px - r > b.right || py + r < b.top || py - r > b.bottom,
              ).toBe(true);
            expect(dealer).toBe(x < 50 ? "right" : x > 50 ? "left" : y < 50 ? "below" : "above");
          }
        }
  });
});

function award(player: string, way: string, board = 0, pot = 0) {
  return { event: { type: "award" as const, player, amount: 100, board, pot, way, hand: null } };
}

it("a stud runout flips each new up card once and leaves your down cards alone", () => {
  const prev = table(
    hand({ seats: [seat("hunter")], you: { id: "hunter", cards: ["As", "Kd", "7c"] } }),
  );
  const next = table(
    hand({
      seats: [seat("hunter", { faceUp: ["7c", "5s", "Kh"], cardCount: 5 })],
      you: { id: "hunter", cards: ["As", "Kd", "7c", "5s", "Kh"] },
    }),
  );
  const { container } = felt(next);
  const down = container.querySelectorAll<HTMLElement>("#h-down .pc");
  const up = container.querySelectorAll<HTMLElement>("#h-up .pc");
  const animate = vi.fn(() => ({ finished: Promise.resolve(), finish: vi.fn() }));
  for (const card of [...down, ...up]) Object.defineProperty(card, "animate", { value: animate });
  const director = new Director(container, document.createElement("div"), new CountPlans(), {
    you: () => "hunter",
    setTurn: () => {},
    setAward: () => {},
    potOf: () => 0,
    handName: () => "",
    offset: () => 0,
  });
  try {
    director.prepare(prev, next, [
      { type: "up", player: "hunter", cards: ["5s"] },
      { type: "street", street: "4th street" },
      { type: "up", player: "hunter", cards: ["Kh"] },
    ]);
    director.play();
    // One animation to land each card and one to turn it over.
    expect(animate.mock.contexts).toEqual([up[1], up[1], up[2], up[2]]);
  } finally {
    director.destroy();
  }
});

it("turns the two missing cards into rabbit hunt buttons after a fold on the flop", () => {
  const reveal = vi.fn();
  const { container } = felt(
    table(
      hand({
        game: "nlhe",
        phase: "done",
        toAct: null,
        boards: [["Ac", "2h", "3d"]],
        canRabbit: true,
      }),
    ),
    undefined,
    [],
    reveal,
  );
  expect(container.querySelectorAll(".board .pc")).toHaveLength(5);
  const backs = screen.getAllByRole("button", { name: /Rabbit hunt/ });
  expect(backs).toHaveLength(2);
  fireEvent.click(backs[0] as HTMLElement);
  expect(reveal).toHaveBeenCalledTimes(1);
});

it("marks the raise, not the caller, with the amount still owed", () => {
  const { container } = felt(
    table(
      hand({
        game: "nlhe",
        toAct: "hunter",
        currentBet: 900,
        wager: { player: "chris", kind: "raise" },
        seats: [
          seat("hunter", { committed: 200 }),
          seat("marcus", { committed: 900 }),
          seat("chris", { committed: 900 }),
        ],
        options: {
          kind: "bet",
          player: "hunter",
          toCall: 700,
          canCheck: false,
          canRaise: true,
          minTo: 1600,
          maxTo: 20000,
          opening: false,
          allInTo: 20000,
        },
      }),
    ),
  );
  expect(container.querySelector("#turn-lbl")).toHaveTextContent("Chris raised to $9 · $7 to call");
  expect(container.querySelectorAll(".bet[data-facing]")).toHaveLength(1);
  expect(container.querySelector(".bet[data-facing]")).toHaveAttribute("data-p", "chris");
});
