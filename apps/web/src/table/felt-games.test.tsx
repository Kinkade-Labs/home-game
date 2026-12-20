import type { HandView, SeatInHand, TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Felt } from "./felt";
import { placesFor, studPlacesFor } from "./layout";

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

const felt = (view: TableView, places = placesFor(3, 0, true)) =>
  render(
    <Felt
      view={view}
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
    expect(screen.getByText("Small bet $2")).toBeTruthy();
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
