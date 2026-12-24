import type { LogEvent, PrivateEvent } from "@home-game/dealer";
import type { LogEntry, PublicPlayer } from "@home-game/protocol";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HandFeed } from "./hand-feed";
import { LogBody } from "./log-view";

const person = (username: string, name: string): PublicPlayer => ({
  username,
  name,
  displayName: name.split(" ")[0] ?? name,
  venmo: "",
  avatar: "shark",
});
const players = Object.fromEntries(
  [
    person("hunter", "Hunter Hopkins"),
    person("marcus", "Marcus Bell"),
    person("dev", "Dev Shah"),
    person("chris", "Chris Lane"),
  ].map((p) => [p.username, p]),
);

let seq = 0;
const log = (...events: LogEvent[]): LogEntry[] =>
  events.map((event) => ({ seq: ++seq, at: seq, event }));

const entries = log(
  { type: "sit", player: "dev", seat: 2, buyIn: 20_000 },
  {
    type: "hand-start",
    hand: 84,
    game: "nlhe",
    button: "marcus",
    players: [],
    boards: 1,
    modifiers: [],
  },
  { type: "post", player: "chris", blind: "small", amount: 100, allIn: false },
  { type: "post", player: "dev", blind: "big", amount: 200, allIn: false },
  { type: "deal", player: "chris", count: 2 },
  { type: "deal", player: "dev", count: 2 },
  { type: "deal", player: "hunter", count: 2 },
  { type: "deal", player: "marcus", count: 2 },
  { type: "street", street: "Preflop" },
  { type: "raise", player: "marcus", to: 700, allIn: false },
  { type: "call", player: "hunter", amount: 700, allIn: false },
  { type: "fold", player: "chris" },
  { type: "call", player: "dev", amount: 500, allIn: false },
  { type: "board", board: 0, street: "Flop", cards: ["Ks", "9h", "4s"] },
  { type: "street", street: "Flop" },
  { type: "bet", player: "marcus", to: 4500, allIn: false },
  { type: "reaction", from: "marcus", to: "dev", kind: "rat" },
  { type: "call", player: "dev", amount: 4500, allIn: false },
  { type: "fold", player: "hunter" },
  {
    type: "show",
    player: "marcus",
    cards: ["Qc", "Qd"],
    hands: [{ board: 0, way: "hi", name: "Pair of queens" }],
  },
  {
    type: "award",
    player: "marcus",
    amount: 10_100,
    pot: 0,
    board: 0,
    way: "hi",
    hand: "Pair of queens",
  },
  { type: "hand-end", hand: 84, stacks: {} },
  { type: "rebuy", player: "dev", amount: 20_000, approvedBy: "hunter" },
  {
    type: "side-game",
    game: "bounty",
    player: "marcus",
    text: "3 in a row: the bounty",
    transfers: [{ from: "dev", to: "marcus", amount: 500 }],
  },
);

// Your own record, and only yours (the server sends nobody else's).
const mine: Record<number, PrivateEvent[]> = {
  84: [{ type: "hole", hand: 84, cards: ["Ah", "Kh"] }],
};

const cardsShown = (container: HTMLElement) =>
  [...container.querySelectorAll(".pc.xs")].map((el) => el.textContent);

const celestial = log(
  {
    type: "hand-start",
    hand: 85,
    game: "celestial",
    button: "marcus",
    players: [],
    boards: 1,
    modifiers: [],
  },
  { type: "post", player: "dev", blind: "ante", amount: 100, allIn: false },
  { type: "deal", player: "hunter", count: 5 },
  { type: "deal", player: "dev", count: 5 },
  { type: "board", board: 0, street: "Flop", cards: ["Ks", "9h", "4s"] },
  { type: "street", street: "Flop" },
  { type: "check", player: "hunter" },
  { type: "street", street: "Draw" },
  { type: "draw", player: "dev", count: 1 },
  { type: "face-up", player: "dev", card: "Qs" },
  { type: "keep", player: "dev", card: "Qs" },
  { type: "draw", player: "hunter", count: 2 },
  { type: "draw", player: "marcus", count: 1 },
  { type: "face-up", player: "marcus", card: "2c" },
  { type: "reject", player: "marcus", card: "2c" },
  {
    type: "show",
    player: "dev",
    cards: ["Qs", "Qd", "Jh", "Jc", "3s"],
    hands: [
      { board: 0, way: "hi", name: "Three of a kind, queens" },
      { board: 0, way: "own", name: "Two pair, queens and jacks" },
    ],
  },
  { type: "award", player: "dev", amount: 12_000, pot: 0, board: 0, way: "hi", hand: null },
  { type: "award", player: "dev", amount: 12_000, pot: 0, board: 0, way: "own", hand: null },
  { type: "hand-end", hand: 85, stacks: {} },
  {
    type: "hand-start",
    hand: 86,
    game: "plo",
    button: "marcus",
    players: [],
    boards: 2,
    modifiers: ["bomb-pot"],
  },
);
const celestialMine: Record<number, PrivateEvent[]> = {
  85: [
    { type: "hole", hand: 85, cards: ["Ah", "Kh", "Js", "2h", "5d"] },
    { type: "drew", hand: 85, discarded: ["Js", "2h"], received: ["9c", "4d"] },
  ],
};

describe("the game log", () => {
  it("names the player hailed as Lisan al-Ghaib and distinguishes a self-celebration", () => {
    const { container } = render(
      <LogBody
        log={log(
          { type: "reaction", from: "marcus", to: "dev", kind: "sandworm" },
          { type: "reaction", from: "dev", to: "dev", kind: "sandworm" },
        )}
        mine={{}}
        names={{ you: "dev", players }}
        liveHand={null}
        youToAct={false}
      />,
    );
    expect(container).toHaveTextContent("Marcus hailed you as the Lisan al-Ghaib");
    expect(container).toHaveTextContent("You called the sandworm over");
  });

  it("writes a Celestial draw, its face-up cards and its two ways", () => {
    const { container } = render(
      <LogBody
        log={celestial}
        mine={celestialMine}
        names={{ you: "hunter", players }}
        liveHand={null}
        youToAct={false}
      />,
    );
    const text = container.textContent ?? "";
    for (const line of [
      "Dev antes $1",
      "Dev draws 1",
      "Dev’s replacement: Q♠, face up",
      "Dev keeps Q♠",
      "you draw 2",
      "You drew 9♣ 4♦ for J♠ 2♥",
      "Marcus rejects 2♣ · next card face down",
      "Omaha high: Three of a kind, queens / own five: Two pair, queens and jacks",
      "Dev wins $120 (Omaha high)",
      "Dev wins $120 (own five)",
    ]) {
      expect(text).toContain(line);
    }
    const heads = [...container.querySelectorAll("h3")].map((h) => h.textContent);
    expect(heads).toEqual(["Hand 86 PLO · Bomb pot · double board", "Hand 85 Celestial"]);
    const rows = [...container.querySelectorAll(".log-street > span")].map((s) => s.textContent);
    expect(rows).toEqual(["Antes", "Flop", "Draw"]);
  });

  it("writes each event as 2G does", () => {
    const { container } = render(
      <LogBody
        log={entries}
        mine={mine}
        names={{ you: "hunter", players }}
        liveHand={null}
        youToAct={false}
      />,
    );
    const text = container.textContent ?? "";
    for (const line of [
      "Chris posts $1",
      "Dev posts $2",
      "Marcus raises to $7",
      "you call",
      "Chris folds",
      "Dev calls",
      "Marcus bets $45",
      "you fold",
      "Marcus shows",
      "Pair of queens",
      "Marcus wins $101",
      "🐀 Marcus threw a rat at Dev",
      "Dev rebought $200, approved by you",
      "🎯 Marcus 3 in a row: the bounty, $5",
      "Dev sat down with $200",
    ]) {
      expect(text).toContain(line);
    }
    expect(screen.getByText("84").closest("h3")?.textContent).toContain("NLHE");
    // Newest first: the hand, then what came before it.
    const heads = [...container.querySelectorAll("h3")].map((h) => h.textContent);
    expect(heads).toEqual(["Between hands", "Hand 84 NLHE", "Between hands"]);
  });

  it("writes the nit game's moments, and which lineup entry the host took out", () => {
    const nit = log(
      {
        type: "side-game",
        game: "nit",
        player: null,
        text: "Nit game on: 6 buttons, $2 each",
        transfers: [],
        kind: "start",
      },
      {
        type: "side-game",
        game: "nit",
        player: "marcus",
        text: "took the last nit button",
        transfers: [],
        kind: "button",
      },
      {
        type: "side-game",
        game: "nit",
        player: null,
        text: "Nit game over: the fewest pay $2 for each button they're behind",
        transfers: [
          { from: "hunter", to: "marcus", amount: 800 },
          { from: "dev", to: "marcus", amount: 800 },
        ],
        kind: "settle",
      },
      { type: "lineup-remove", by: "hunter", id: "e3", text: "an orbit of PLO" },
      { type: "lineup-remove", by: "dev", id: "e4" },
    );
    const { container } = render(
      <LogBody
        log={nit}
        mine={{}}
        names={{ you: "hunter", players }}
        liveHand={null}
        youToAct={false}
      />,
    );
    const text = container.textContent ?? "";
    for (const line of [
      "Nit game on: 6 buttons, $2 each",
      "Marcus took the last nit button",
      "Nit game over: the fewest pay $2 for each button they're behind: you pay Marcus $8 · Dev pays Marcus $8",
      "You took an orbit of PLO out of the lineup",
      // An older log didn't say which.
      "Dev took one out of the lineup",
    ]) {
      expect(text).toContain(line);
    }
  });

  it("shows your own cards where you were dealt, and no card the log doesn't carry", () => {
    const { container } = render(
      <LogBody
        log={entries}
        mine={mine}
        names={{ you: "hunter", players }}
        liveHand={null}
        youToAct={false}
      />,
    );
    expect(container.textContent).toContain("You:");
    expect(cardsShown(container)).toEqual(["A♥", "K♥", "K♠", "9♥", "4♠", "Q♣", "Q♦"]);
  });

  it("shows nobody's hole cards to someone else", () => {
    const { container } = render(
      <LogBody
        log={entries}
        mine={{}}
        names={{ you: "dev", players }}
        liveHand={null}
        youToAct={false}
      />,
    );
    expect(container.textContent).not.toContain("You:");
    expect(cardsShown(container)).toEqual(["K♠", "9♥", "4♠", "Q♣", "Q♦"]);
  });

  it("says “now” and “you to act” for the hand in play on your turn", () => {
    const live = entries.slice(0, 17);
    const { container } = render(
      <LogBody log={live} mine={mine} names={{ you: "hunter", players }} liveHand={84} youToAct />,
    );
    expect(container.querySelector("h3")?.textContent).toBe("Hand 84 NLHE · now");
    expect(container.querySelector(".a.now")?.textContent).toBe("you to act");
  });

  it("offers to watch a finished hand on the table, not the hand in play", () => {
    const onWatch = vi.fn();
    const live = render(
      <LogBody
        log={entries.slice(0, 17)}
        mine={mine}
        names={{ you: "hunter", players }}
        liveHand={84}
        youToAct={false}
        onWatch={onWatch}
      />,
    );
    expect(live.queryByRole("button", { name: /Watch/ })).toBeNull();
    live.unmount();
    render(
      <LogBody
        log={entries}
        mine={mine}
        names={{ you: "hunter", players }}
        liveHand={null}
        youToAct={false}
        onWatch={onWatch}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Watch/ }));
    expect(onWatch).toHaveBeenCalledWith(84);
  });
});

describe("the game log: stud, triple draw and ¡Destino!", () => {
  const more = {
    ...players,
    nate: person("nate", "Nate Ross"),
    tyler: person("tyler", "Tyler Kim"),
    sam: person("sam", "Sam Ortiz"),
  };
  const body = (entries: LogEntry[], you: string, own: Record<number, PrivateEvent[]>) =>
    render(
      <LogBody
        log={entries}
        mine={own}
        names={{ you, players: more }}
        liveHand={null}
        youToAct={false}
      />,
    ).container;
  const rowsOf = (c: HTMLElement) =>
    [...c.querySelectorAll(".log-street")].map(
      (s) =>
        `${s.querySelector(":scope > span")?.textContent}: ${[
          ...s.querySelectorAll(":scope > div > .a"),
        ]
          .map((a) => a.textContent)
          .join(" · ")}`,
    );

  const stud = log(
    { type: "deal-limit", hand: 2, game: "stud", most: 7, players: ["tyler"] },
    {
      type: "hand-start",
      hand: 2,
      game: "stud",
      button: "hunter",
      players: [],
      boards: 1,
      modifiers: [],
    },
    { type: "post", player: "hunter", blind: "ante", amount: 50, allIn: false },
    { type: "post", player: "marcus", blind: "ante", amount: 50, allIn: false },
    { type: "post", player: "chris", blind: "ante", amount: 50, allIn: false },
    { type: "deal", player: "marcus", count: 2 },
    { type: "deal", player: "chris", count: 2 },
    { type: "deal", player: "hunter", count: 2 },
    { type: "up", player: "marcus", cards: ["Qs"] },
    { type: "up", player: "chris", cards: ["2c"] },
    { type: "up", player: "hunter", cards: ["Kc"] },
    { type: "street", street: "3rd street" },
    { type: "post", player: "chris", blind: "bring-in", amount: 100, allIn: false },
    { type: "bet", player: "marcus", to: 200, allIn: false },
    { type: "call", player: "hunter", amount: 200, allIn: false },
    { type: "fold", player: "chris" },
    { type: "up", player: "marcus", cards: ["Qc"] },
    { type: "up", player: "hunter", cards: ["7d"] },
    { type: "street", street: "4th street" },
    { type: "bet", player: "marcus", to: 200, allIn: false },
    { type: "call", player: "hunter", amount: 200, allIn: false },
    { type: "deal", player: "marcus", count: 1 },
    { type: "deal", player: "hunter", count: 1 },
    { type: "street", street: "7th street" },
    { type: "check", player: "marcus" },
    { type: "timeout", player: "hunter", action: "check" },
    { type: "check", player: "hunter" },
    {
      type: "show",
      player: "marcus",
      cards: ["8c", "4h", "Qs", "Qc", "6s"],
      hands: [{ board: 0, way: "hi", name: "Pair of queens" }],
    },
    { type: "award", player: "hunter", amount: 950, pot: 0, board: 0, way: "hi", hand: null },
    { type: "hand-end", hand: 2, stacks: {} },
  );
  // Your record: each hole whisper holds every card so far; the last is your hand.
  const studMine: Record<number, PrivateEvent[]> = {
    2: [
      { type: "hole", hand: 2, cards: ["Ah", "Kh", "Kc"] },
      { type: "hole", hand: 2, cards: ["Ah", "Kh", "Kc", "7d", "Js"] },
    ],
  };

  it("stud: the deal limit, up cards by street, the bring-in, the completion, your down cards", () => {
    const c = body(stud, "hunter", studMine);
    const text = c.textContent ?? "";
    expect(text).toContain("Tyler sits this hand out: stud deals seven");
    expect(rowsOf(c)).toEqual([
      "Antes: you ante $0.50 · Marcus antes $0.50 · Chris antes $0.50",
      "3rd street: You: A♥ K♥ down · Marcus Q♠ up · Chris 2♣ up · you K♣ up · Chris brings in $1 · Marcus completes to $2 · you call · Chris folds",
      "4th street: Marcus Q♣ up · you 7♦ up · Marcus bets $2 · you call",
      "7th street: You: J♠ down · Marcus checks · you ran out of time: check · you check · Marcus shows 8♣ 4♥ Q♠ Q♣ 6♠, Pair of queens · you win $9.50",
    ]);
  });

  it("stud: nobody else sees your down cards", () => {
    const c = body(stud, "marcus", {});
    expect(c.textContent).not.toContain("You:");
    expect(cardsShown(c)).not.toContain("A♥");
    expect(cardsShown(c)).not.toContain("J♠");
  });

  it("triple draw: each draw's counts, and your own swaps from your record", () => {
    const draw = log(
      {
        type: "hand-start",
        hand: 3,
        game: "27td",
        button: "marcus",
        players: [],
        boards: 1,
        modifiers: [],
      },
      { type: "post", player: "dev", blind: "small", amount: 100, allIn: false },
      { type: "post", player: "hunter", blind: "big", amount: 200, allIn: false },
      { type: "deal", player: "dev", count: 5 },
      { type: "deal", player: "hunter", count: 5 },
      { type: "deal", player: "nate", count: 5 },
      { type: "street", street: "Before the first draw" },
      { type: "call", player: "nate", amount: 200, allIn: false },
      { type: "call", player: "dev", amount: 100, allIn: false },
      { type: "check", player: "hunter" },
      { type: "street", street: "Draw 1" },
      { type: "draw", player: "dev", count: 3 },
      { type: "draw", player: "hunter", count: 2 },
      { type: "draw", player: "nate", count: 0 },
      { type: "street", street: "After draw 1" },
      { type: "check", player: "dev" },
      { type: "street", street: "Draw 2" },
      { type: "draw", player: "hunter", count: 1 },
      { type: "timeout", player: "nate", action: "stand pat" },
      { type: "draw", player: "nate", count: 0 },
    );
    const c = body(draw, "hunter", {
      3: [
        { type: "hole", hand: 3, cards: ["2s", "4d", "7c", "9h", "Ks"] },
        { type: "drew", hand: 3, discarded: ["9h", "Ks"], received: ["5c", "3h"] },
        { type: "drew", hand: 3, discarded: ["7c"], received: ["6d"] },
      ],
    });
    const rows = rowsOf(c);
    expect(rows[0]).toBe(
      "Before the first draw: Dev posts $1 · you post $2 · You: 2♠ 4♦ 7♣ 9♥ K♠ · Nate calls · Dev calls · you check",
    );
    expect(rows[1]).toBe(
      "Draw 1: Dev draws 3 cards · you draw 2 cards · You drew 5♣ 3♥ for 9♥ K♠ · Nate stands pat",
    );
    expect(rows[3]).toBe(
      "Draw 2: you draw 1 card · You drew 6♦ for 7♣ · Nate ran out of time: stands pat · Nate stands pat",
    );
  });

  it("¡Destino!: the offer, who's in, the flips, the lead changing, outs and the win", () => {
    const destino = log(
      {
        type: "lineup-add",
        by: "hunter",
        entry: {
          id: "e1",
          play: { kind: "destino", stake: 2000 },
          wait: 0,
          source: { kind: "host" },
          handsLeft: null,
        },
        text: "¡Destino! for $20",
      },
      {
        type: "sit-out-ask",
        hand: 91,
        players: ["hunter", "nate", "sam", "chris"],
        next: { gameType: "destino", bomb: null, main: false, entryId: "e1", stake: 2000 },
        text: "¡Destino! for $20",
      },
      { type: "sit-this-out", player: "nate", hand: 91, out: false },
      { type: "sit-this-out", player: "chris", hand: 91, out: true },
      { type: "sit-this-out", player: "hunter", hand: 91, out: false },
      { type: "sit-this-out", player: "sam", hand: 91, out: false },
      {
        type: "hand-start",
        hand: 91,
        game: "destino",
        button: "hunter",
        players: [],
        boards: 1,
        modifiers: [],
      },
      { type: "post", player: "hunter", blind: "ante", amount: 2000, allIn: false },
      { type: "post", player: "nate", blind: "ante", amount: 2000, allIn: false },
      { type: "post", player: "sam", blind: "ante", amount: 2000, allIn: false },
      { type: "deal", player: "nate", count: 10 },
      { type: "deal", player: "sam", count: 10 },
      { type: "deal", player: "hunter", count: 10 },
      { type: "street", street: "¡Destino!" },
      { type: "up", player: "nate", cards: ["Tc", "Th", "6d", "6c", "3h"] },
      { type: "up", player: "sam", cards: ["Kd", "8s", "7d", "5s", "4c"] },
      { type: "up", player: "hunter", cards: ["9s", "9d", "Kc", "4h", "2s"] },
      { type: "lead", player: "nate", hand: "Two pair, tens and sixes" },
      { type: "up", player: "sam", cards: ["3d"] },
      { type: "timeout", player: "sam", action: "flip" },
      { type: "up", player: "sam", cards: ["6h"] },
      { type: "lead", player: "sam", hand: "Straight, eight high" },
      { type: "up", player: "nate", cards: ["2h"] },
      { type: "out", player: "nate" },
      { type: "award", player: "sam", amount: 6000, pot: 0, board: 0, way: "destino", hand: null },
      { type: "hand-end", hand: 91, stacks: {} },
    );
    const c = body(destino, "hunter", {
      91: [
        {
          type: "hole",
          hand: 91,
          cards: ["9s", "9d", "Kc", "4h", "2s", "9h", "Kh", "9c", "7s", "5h"],
        },
      ],
    });
    const text = c.textContent ?? "";
    for (const line of [
      "You lined up ¡Destino! for $20",
      "¡Destino! $20 each, winner takes all: who’s in?",
      "Nate is in · $20",
      "Chris passes",
      "You are in · $20",
    ]) {
      expect(text).toContain(line);
    }
    expect(rowsOf(c)).toEqual([
      "In: you put in $20 · Nate puts in $20 · Sam puts in $20",
      "¡Destino!: Nate turns over 10♣ 10♥ 6♦ 6♣ 3♥ · Sam turns over K♦ 8♠ 7♦ 5♠ 4♣ · you turn over 9♠ 9♦ K♣ 4♥ 2♠ · Nate leads: Two pair, tens and sixes · Sam flips 3♦ · Sam ran out of time: the next card turns over · Sam flips 6♥ · Sam leads: Straight, eight high · Nate flips 2♥ · Nate is out · Sam wins $60",
    ]);
    // Your cards still face down stay out of the log: only what's turned over.
    expect(cardsShown(c)).not.toContain("K♥");
    expect(c.querySelector("h3 small")?.textContent).toBe("Destino");
  });
});

it("shows just the latest hand's public draw decisions and rabbit cards", () => {
  const { container } = render(
    <LogBody
      currentOnly
      log={[...entries, ...celestial.slice(0, -1), ...log({ type: "rabbit", boards: [["8s"]] })]}
      mine={celestialMine}
      names={{ you: "hunter", players }}
      liveHand={null}
      youToAct={false}
    />,
  );
  const text = container.textContent;
  for (const visible of [
    "Hand 85",
    "Dev keeps Q♠",
    "Marcus rejects 2♣",
    "you draw 2",
    "Rabbit",
    "8♠",
  ])
    expect(text).toContain(visible);
  for (const hidden of ["Hand 84", "A♥", "9♣", "4♦"]) expect(text).not.toContain(hidden);
});

describe("the table’s public hand feed", () => {
  const props = {
    names: { you: "hunter", players },
    liveHand: 85,
    youToAct: true,
    log: [...entries, ...celestial.slice(0, 15)],
  };
  it.each([
    { width: 390, height: 540, cards: 240, expected: 138 },
    { width: 1280, height: 720, cards: 600, expected: 240 },
  ])("caps the dropdown above the cards at $width px", ({ width, height, cards, expected }) => {
    const { container } = render(
      <div className="app" style={{ width }}>
        <HandFeed {...props} phone={width <= 760} />
        <div className="stage">
          <div className="hole" />
          <div id="betbar" />
        </div>
      </div>,
    );
    Object.defineProperty(container.querySelector(".stage"), "clientHeight", { value: height });
    const bounds = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        return new DOMRect(
          0,
          this.className === "hole" ? cards : this.id === "betbar" ? cards + 70 : 90,
          width,
          20,
        );
      });
    try {
      fireEvent.click(screen.getByRole("button", { name: "This hand" }));
      expect(screen.getByRole("region").style.maxHeight).toBe(`${expected}px`);
    } finally {
      bounds.mockRestore();
    }
  });

  it("shows three desktop actions and expands on hover to the current hand", () => {
    render(<HandFeed {...props} phone={false} />);
    const button = screen.getByRole("button", { name: "This hand" });
    expect(button.querySelectorAll(".feed-line")).toHaveLength(3);
    expect(button.textContent).toContain("Marcus draws 1 card");
    fireEvent.pointerOver(button, { pointerType: "mouse" });
    const history = screen.getByRole("region");
    expect(history.textContent).toContain("Dev keeps Q♠");
    expect(history.textContent).not.toContain("Hand 84");
    expect(history.textContent).not.toContain("9♣");
    fireEvent.pointerOut(history, { pointerType: "mouse" });
    expect(screen.queryByRole("region")).toBeNull();
  });
  it("shows two recent phone actions, opens on tap and closes outside or on a swipe", () => {
    const { rerender } = render(<HandFeed {...props} phone log={props.log.slice(0, -1)} />);
    const button = screen.getByRole("button", { name: "This hand" });
    expect(button.textContent).toContain("2♣, face up");
    rerender(<HandFeed {...props} phone />);
    expect(button.querySelectorAll(".feed-line")).toHaveLength(2);
    expect(button.textContent).toContain("Marcus rejects 2♣ · next card face down");
    fireEvent.click(button);
    expect(screen.getByRole("region").textContent).toContain("Flop");
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("region")).toBeNull();
    fireEvent.click(button);
    const history = screen.getByRole("region");
    fireEvent.touchStart(history, { touches: [{ clientY: 120 }] });
    fireEvent.touchEnd(history, { changedTouches: [{ clientY: 190 }] });
    expect(screen.queryByRole("region")).toBeNull();
    rerender(<HandFeed {...props} phone log={[...props.log, ...entries.slice(1, 3)]} />);
    expect(button.textContent).toContain("Chris posts $1");
    expect(button.textContent).not.toContain("Marcus");
  });
});
