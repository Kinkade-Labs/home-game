import type { LogEvent, PrivateEvent } from "@home-game/dealer";
import type { LogEntry, PublicPlayer } from "@home-game/protocol";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
      "Marcus rejects 2♣: the next comes face down",
      "Omaha high: Three of a kind, queens / own five: Two pair, queens and jacks",
      "Dev wins $120 (Omaha high)",
      "Dev wins $120 (own five)",
    ]) {
      expect(text).toContain(line);
    }
    const heads = [...container.querySelectorAll("h3")].map((h) => h.textContent);
    expect(heads).toEqual(["Hand 86 PLO · Bomb pot · double board", "Hand 85 Celestial"]);
    const rows = [...container.querySelectorAll(".street > span")].map((s) => s.textContent);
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
});
