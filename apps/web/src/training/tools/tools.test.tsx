/** The tools: the answer in a sentence, right, and changing as you tap. */

import { countCombos } from "@home-game/training/poker";
import { configure, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, vi } from "vitest";
import { ToolBlock } from "../blocks";
import { browser, show } from "../testing";
import Combos, { placeDead } from "./combos";
import EquityTool from "./equity";
import Odds, { nearSize } from "./odds";
import Outs, { readOuts } from "./outs";
import { slots } from "./parts";
import { rangeOfPlayer, withHands } from "./range-input";
import Ranges from "./ranges";
import Stacks, { runBets } from "./stacks";

vi.mock("../../me", () => ({ useMe: () => ({ me: { username: "ann", avatar: "fox" } }) }));
beforeEach(browser);
// The grid is 169 buttons, which jsdom reads slowly.
vi.setConfig({ testTimeout: 60_000 });
configure({ asyncUtilTimeout: 15_000 });

const says = () => screen.getByRole("status");
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const tool = (Tool: typeof Odds, preset: Record<string, string | number> = {}) =>
  show(<Tool title="" preset={preset} />).user;

it("odds: price, ratio, bluff and the shortcut, live", async () => {
  const user = tool(Odds, { pot: 60, bet: 40 });
  expect(says()).toHaveTextContent("Call $40 to win $100: you need to win 29% of the time.");
  expect(screen.getByText("2.5 to 1")).toBeVisible();
  await user.click(button("Bet the pot"));
  expect(says()).toHaveTextContent("Call $60 to win $120: you need to win 33%");
  const pot = screen.getByLabelText("Pot before the bet");
  await user.clear(pot);
  await user.type(pot, "120{Enter}");
  expect(says()).toHaveTextContent("Call $60 to win $180: you need to win 25%");
});

it("odds: names a size, or the two it's between", () => {
  expect(nearSize(0.5).text).toBe("That's half pot, and half pot is **25%**.");
  expect(nearSize(0.52).text).toMatch(/about half pot/);
  expect(nearSize(0.87).text).toMatch(/between three-quarters pot and the pot.*30%.*33%/);
  expect(nearSize(5).text).toMatch(/over \*\*40%/);
});

it("stacks: SPR in words, the size that gets it in, and what each bet leaves", async () => {
  const user = tool(Stacks, { pot: 40, stack: 380 });
  expect(says()).toHaveTextContent("You have 9.5 pots behind: room to play. Bet 86% of the pot");
  await user.click(button("½"));
  expect(screen.getByText(/never goes in/)).toBeVisible();
  await user.click(button("On the river"));
  expect(says()).toHaveTextContent("takes 9.5 times the pot at once");
  expect(runBets(40, 380, 3, 0.86).at(-1)).toMatchObject({ street: "River", allIn: true, left: 0 });
  // Never more than there is.
  for (const share of [0.2, 0.7, 1, 2.5]) {
    const rows = runBets(35, 410, 3, share);
    expect(rows.reduce((s, r) => s + r.bet, 0)).toBeLessThanOrEqual(410);
    expect(rows.at(-1)?.pot).toBe(35 + 2 * rows.reduce((s, r) => s + r.bet, 0));
  }
});

it("stacks: opens on the street a lesson is talking about", () => {
  tool(Stacks, { pot: 667, stack: 470, streets: 1 });
  expect(button("On the river")).toHaveAttribute("aria-pressed", "true");
  expect(says()).toHaveTextContent(/All in is 70% pot/);
  expect(screen.queryByRole("rowheader", { name: "Flop" })).toBeNull();
});

it("outs: real ones by what they make, and the ones that only look like it", () => {
  const read = readOuts(["9h", "8h"], ["Kh", "7c", "6h"], ["Kc", "7d"]);
  expect(read.clean).toBe(14);
  expect(read.dirty.flatMap((d) => d.cards)).toEqual(["7h"]);
  expect(read.river).toBeCloseTo(1 - (31 * 30) / (45 * 44));
  const ahead = readOuts(["Kd", "Ks"], ["Kh", "7c", "6h"], ["9h", "8h"]);
  expect(ahead.ahead).toBe(true);
  // Their own card can't come.
  expect(() => readOuts(["Kd", "8h"], ["Kh", "7c", "6h"], ["Kc", "7d"])).not.toThrow();
  // With nobody to compare with, a pair that may do is a maybe.
  const alone = readOuts(["As", "Qs"], ["Js", "7s", "2d"], null);
  // Nine spades, but one of them pairs the board; and six overcards.
  expect(alone.clean).toBe(8);
  expect(alone.dirty.flatMap((d) => d.cards)).toHaveLength(7);
});

it("outs: tap cards in with the pad, and forget theirs", async () => {
  const user = tool(Outs);
  expect(says()).toHaveTextContent("You have 14 outs");
  await user.click(button("I don't know what they have"));
  expect(says()).toHaveTextContent("You have 14 outs: about 51%");
  await user.click(button(/^You, card 1/));
  await user.click(button("A"));
  await user.click(button("spades"));
  expect(button("You, card 1: A spades")).toBeVisible();
});

it("cards can be typed, and the same one can't be put down twice", async () => {
  const user = tool(Outs, { hand: "9h 8h", board: "Kh 7c 6h" });
  await user.click(button(/^You, card 1/));
  await user.keyboard("k");
  expect(button("hearts")).toBeDisabled();
  await user.keyboard("d");
  expect(button("You, card 1: K diamonds")).toBeVisible();
});

it("equity: against a player, then a range typed by hand", async () => {
  const user = tool(EquityTool, { hand: "As Ad", board: "Kh 9h 4c", range: "KK" });
  await screen.findByText(/You win/);
  expect(says()).toHaveTextContent("You win 9% of the time");
  const field = screen.getByLabelText("In writing");
  await user.clear(field);
  await user.type(field, "qq");
  await waitFor(() =>
    expect(says()).toHaveTextContent(/You win 8\d%.*well ahead of all of it, and behind none/),
  );
  await user.click(button("Pick a player"));
  await user.click(button("Nit"));
  await waitFor(() => expect(says()).toHaveTextContent("against that range"));
});

it("combos: counts what's left and which card took it", async () => {
  const user = tool(Combos, { range: "AK, QQ", dead: "As Kh" });
  expect(says()).toHaveTextContent("15 combos left. It would be 22 from a full deck");
  const list = screen.getByRole("list", { name: "Hand by hand" });
  await user.click(within(list).getByRole("button", { name: /^QQ/ }));
  expect(within(list).getAllByRole("img", { name: "Q spades" })).toHaveLength(3);
  await user.click(button("Suited aces"));
  expect(says()).toHaveTextContent("combos");
  expect(placeDead(["As", "Kh"])).toEqual({ hand: ["As", "Kh"], board: [] });
  expect(placeDead(["As", "Kh", "2c"]).board).toHaveLength(3);
});

it("ranges: follow a player, change who it is, and light a part up", async () => {
  const { user } = show(<Ranges />);
  await waitFor(() => expect(says()).toHaveTextContent(/station still has \d+ combos/));
  const station = says().textContent;
  const others = await screen.findByRole("button", { name: /^Nit: / });
  await user.click(others);
  await waitFor(() => expect(says()).toHaveTextContent(/The nit still has/));
  expect(says().textContent).not.toBe(station);
  await user.selectOptions(screen.getByLabelText("On the turn they"), "raise");
  await screen.findByText(/^Raised \$/, {});
  const top = await screen.findByRole("button", { name: /Two pair/ });
  await user.click(top);
  expect(top).toHaveAttribute("aria-pressed", "true");
  // Tapping a street goes back to what they had then.
  await user.click(button(/^Called \$10/));
  expect(says()).toHaveTextContent(/combos, \d+(\.\d)?% of all hands/);
});

it("ranges: paint one with a board on it", async () => {
  const { user } = show(<Ranges />);
  await user.click(button("Paint a range"));
  await user.click(button("Clear"));
  expect(says()).toHaveTextContent("Nothing in it yet");
  await user.click(within(screen.getByRole("grid")).getByText("KK"));
  await waitFor(() =>
    expect(says()).toHaveTextContent("That's 3 combos. All of them are top pair or better."),
  );
});

it("a lesson's tool block opens its tool with the lesson's numbers", async () => {
  show(
    <ToolBlock
      block={{ kind: "tool", tool: "odds", title: "Try it", preset: { pot: 21, bet: 17 } }}
    />,
  );
  expect(await screen.findByText(/Call \$17 to win \$38/)).toBeVisible();
  expect(screen.getByText("Try it")).toBeVisible();
});

it("a limping range leaves out what they'd raise, and painting keeps the rest's suits", () => {
  const limps = rangeOfPlayer({ type: "station", does: "limp", seat: "early" });
  expect(countCombos(limps)).toBeGreaterThan(300);
  expect(limps.combos.some((c) => c.cards[0][0] === "A" && c.cards[1][0] === "A")).toBe(false);
  const painted = withHands("AhKh, QQ", ["77"], true);
  expect(countCombos(painted)).toBe(13);
  expect(countCombos(withHands(painted, ["QQ"], false))).toBe(7);
  expect(slots(["Ah"], 2)).toEqual(["Ah", null]);
});
