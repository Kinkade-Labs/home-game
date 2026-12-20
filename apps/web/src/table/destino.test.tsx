import type { HandView, SeatInHand, TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DestinoDock, DestinoStage, destinoOn, handWords } from "./destino";

const person = (username: string): PublicPlayer => ({
  username,
  name: username,
  displayName: username.charAt(0).toUpperCase() + username.slice(1),
  venmo: "",
  avatar: "shark",
});
const players = { hunter: person("hunter"), nate: person("nate"), sam: person("sam") };

const seat = (id: string, faceUp: string[], o: Partial<SeatInHand> = {}): SeatInHand => ({
  id,
  stack: 8_000,
  committed: 0,
  folded: false,
  allIn: false,
  cardCount: 10,
  shown: null,
  faceUp,
  drew: null,
  ...o,
});

// Your ten: five turned over, five still face down (which even you don't see).
const MINE = ["9s", "9d", "Kc", "4h", "2s", "9h", "Kh", "9c", "7s", "5h"];

function hand(o: Partial<HandView> = {}): HandView {
  return {
    number: 92,
    game: "destino",
    modifiers: [],
    street: "¡Destino!",
    phase: "flip",
    button: "sam",
    boards: [[]],
    toAct: "hunter",
    currentBet: 0,
    pot: 6000,
    potTotal: 6000,
    seats: [
      seat("sam", ["Kd", "8s", "7d", "5s", "4c", "3d", "6h"]),
      seat("nate", ["Tc", "Th", "6d", "6c", "3h"]),
      seat("hunter", MINE.slice(0, 5)),
    ],
    you: { id: "hunter", cards: MINE },
    options: { kind: "flip", player: "hunter", left: 5 },
    pendingFaceUp: null,
    won: {},
    runTwice: null,
    runs: 1,
    straddle: null,
    straddles: [],
    limit: null,
    opener: null,
    flip: {
      leader: "sam",
      hand: "Straight, eight high",
      out: ["nate"],
      best: {
        sam: { cards: ["8s", "7d", "6h", "5s", "4c"], name: "Straight, eight high" },
        nate: { cards: ["Tc", "Th", "6d", "6c", "3h"], name: "Two pair, tens and sixes" },
        hunter: { cards: ["9s", "9d", "Kc", "4h", "2s"], name: "Pair of nines" },
      },
    },
    ...o,
  };
}

const table = (o: Partial<TableView> = {}): TableView =>
  ({
    host: "hunter",
    hand: hand(),
    seats: [
      {
        seat: 0,
        player: "hunter",
        stack: 10000,
        status: "😎",
        away: false,
        sittingOut: false,
        leaving: false,
      },
    ],
    sitOut: null,
    deadline: 10_000,
    ...o,
  }) as TableView;

describe("¡Destino! at the table (5A)", () => {
  it("is on while its offer is up or its hand is in play", () => {
    expect(destinoOn(table())).toBe(true);
    expect(destinoOn(table({ hand: hand({ game: "nlhe" }) }))).toBe(false);
  });

  it("a lane each: turned cards face up, the rest face down — yours too; the best five lifted", () => {
    const { container } = render(
      <DestinoStage
        view={table()}
        you="hunter"
        players={players}
        offset={0}
        acting="hunter"
        onFlip={() => {}}
      />,
    );
    const lanes = [...container.querySelectorAll(".lane")];
    // Round from the button's left, you last.
    expect(lanes.map((l) => (l as HTMLElement).dataset.p)).toEqual(["sam", "nate", "hunter"]);
    const mine = container.querySelector(".lane.you") as HTMLElement;
    expect(mine.textContent).toContain("😎");
    expect(mine.querySelectorAll(".pc:not(.back)")).toHaveLength(5);
    // Nobody's unturned cards are on the page, not even your own.
    for (const card of MINE.slice(5)) {
      expect(container.querySelector(`[data-s][aria-label]`)?.textContent).not.toContain(card);
      expect(container.innerHTML).not.toContain(`aria-label="${card}`);
    }
    expect(screen.queryByLabelText("9 hearts")).toBeNull();
    expect(screen.getAllByLabelText("9 spades")).toHaveLength(1);
    const sam = container.querySelector('.lane[data-p="sam"]') as HTMLElement;
    expect(sam.className).toContain("leading");
    expect(sam.querySelector(".tag")?.textContent).toBe("Leads");
    expect(sam.querySelectorAll(".pc.best")).toHaveLength(5);
    expect(sam.querySelectorAll(".pc.dim")).toHaveLength(2);
    expect(container.querySelector('.lane[data-p="nate"]')?.className).toContain("out");
    expect(screen.getByText("Straight, eight high", { selector: ".wta b" })).toBeTruthy();
  });

  it("on your flip, your next card is the button", () => {
    const onFlip = vi.fn();
    render(
      <DestinoStage
        view={table()}
        you="hunter"
        players={players}
        offset={0}
        acting="hunter"
        onFlip={onFlip}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Turn over your next card" }));
    expect(onFlip).toHaveBeenCalledTimes(1);
  });

  it("the offer: everyone deciding, the pot of those in; I'm in and Pass answer it", () => {
    const view = table({
      hand: null,
      sitOut: {
        hand: 92,
        next: { gameType: "destino", bomb: null, main: false, entryId: "e1", stake: 2000 },
        asked: ["hunter", "nate", "sam"],
        answers: { nate: false, sam: true },
        deadline: 15_000,
        optIn: true,
      },
    });
    const { container } = render(
      <>
        <DestinoStage
          view={view}
          you="hunter"
          players={players}
          offset={0}
          acting={null}
          onFlip={() => {}}
        />
        <DestinoDock
          view={view}
          you="hunter"
          players={players}
          offset={0}
          acting={null}
          sec={null}
          onAnswer={onAnswer}
          onFlip={() => {}}
        />
      </>,
    );
    expect([...container.querySelectorAll(".dc")].map((d) => (d as HTMLElement).dataset.s)).toEqual(
      ["wait", "in", "out"],
    );
    expect(container.querySelector(".opot b")?.textContent).toBe("$20");
    fireEvent.click(screen.getByRole("button", { name: /I'm in/ }));
    expect(onAnswer).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "Pass" }));
    expect(onAnswer).toHaveBeenLastCalledWith(false);
  });

  it("the winner's card once it's over", () => {
    render(
      <DestinoStage
        view={table({ hand: hand({ phase: "done", toAct: null, won: { sam: 6000 } }) })}
        you="hunter"
        players={players}
        offset={0}
        acting={null}
        onFlip={() => {}}
      />,
    );
    expect(screen.getByText("Sam wins")).toBeTruthy();
    expect(screen.getByText("$60", { selector: ".wamt" })).toBeTruthy();
  });

  it("says hands as 5A does", () => {
    expect(handWords("High card, ace")).toBe("Ace high");
    expect(handWords("Pair of queens")).toBe("Pair of queens");
  });
});

const onAnswer = vi.fn();
