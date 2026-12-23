/**
 * The time bank: extra time that starts by itself when a player would otherwise be folded, keeps
 * what's not used, and comes back a little every few hands.
 */
import { expect, test } from "bun:test";
import {
  BIG_CALL,
  BIG_POT,
  TIME_BANK_REFILL,
  TIME_BANK_SECONDS,
  TURN_SECONDS,
} from "../src/defaults";
import { defaultSettings, tableView } from "../src/table";
import { Table } from "./helpers";

const FULL = TIME_BANK_SECONDS * 1000;

function table() {
  const t = new Table(defaultSettings());
  ["hunter", "ann", "bob"].forEach((p, i) => {
    t.sit(p, i);
  });
  t.deal();
  return t;
}
const left = (t: Table, who: string) =>
  tableView(t.state, null).seats.find((s) => s?.player === who)?.timeBank;
/** Runs the clock out on whoever's turn it is. */
const runOut = (t: Table) => t.wake((t.state.deadline ?? t.now) - t.now);

test("out of time with a bet to answer, the time bank starts; what's not used is kept", () => {
  const t = table();
  const who = t.toAct;
  expect(runOut(t).map((e) => e.type)).toEqual(["time-bank"]);
  expect(t.toAct).toBe(who);
  expect(tableView(t.state, null).banking).toBe(who);
  expect((t.state.deadline ?? 0) - t.now).toBe(FULL);
  t.now += 20_000;
  t.call(who);
  expect(tableView(t.state, null).banking).toBeNull();
  expect(left(t, who)).toBe(FULL - 20_000);
});

test("when it's gone they fold, and there's none the next time", () => {
  const t = table();
  const who = t.toAct;
  runOut(t);
  expect(runOut(t).slice(0, 2)).toMatchObject([
    { type: "timeout", player: who, action: "fold" },
    { type: "fold", player: who },
  ]);
  expect(left(t, who)).toBe(0);
  expect(tableView(t.state, null).banking).toBeNull();
});

test("nothing to call: they just check, and their bank is untouched", () => {
  const t = table();
  for (let i = 0; i < 2; i++) t.call(t.toAct);
  const who = t.toAct;
  expect(runOut(t)[0]).toMatchObject({ type: "timeout", player: who, action: "check" });
  expect(left(t, who)).toBe(FULL);
});

test("nobody waits a minute for someone who isn't there", () => {
  const t = table();
  const who = t.toAct;
  t.do({ type: "connected", player: who, connected: false });
  expect(runOut(t)[0]).toMatchObject({ type: "timeout", player: who });
});

test("a little comes back every few hands, never past full, and standing up doesn't refill it", () => {
  const t = table();
  const who = t.toAct;
  runOut(t);
  t.now += 5_000;
  t.fold(who);
  expect(left(t, who)).toBe(FULL - 5_000);
  t.do({ type: "stand", player: who });
  t.foldTo(t.hand.order.find((p) => !t.hand.players[p]?.folded) as string);
  t.sit(who, 5);
  expect(left(t, who)).toBe(FULL - 5_000);
  while (t.state.handNumber < TIME_BANK_REFILL.hands) {
    t.foldTo(t.hand.order.at(-1) as string);
    t.deal();
  }
  expect(left(t, who)).toBe(FULL);
});

/** Three players this deep, and how long the player to act has. The big blind is 200. */
function deep(chips: number) {
  const t = new Table(defaultSettings({ buyIn: { min: chips, max: chips } }));
  ["hunter", "ann", "bob"].forEach((p, i) => {
    t.sit(p, i, chips);
  });
  t.deal();
  return { t, clock: () => ((t.state.deadline ?? 0) - t.now) / 1000 };
}

test("a big bet to answer gives more time before the time bank; a small one doesn't", () => {
  const small = deep(40_000);
  small.t.raise(small.t.toAct, 600);
  expect(small.clock()).toBe(TURN_SECONDS);
  const big = deep(40_000);
  big.t.raise(big.t.toAct, 200 * BIG_CALL.call + 200);
  expect(big.clock()).toBe(TURN_SECONDS + BIG_CALL.seconds);
  expect(tableView(big.t.state, null).turnSeconds).toBe(TURN_SECONDS + BIG_CALL.seconds);
});

test("a call for half your chips is a big one, even when it's fewer blinds", () => {
  const { t, clock } = deep(4_000);
  t.raise(t.toAct, 2_400);
  expect(clock()).toBe(TURN_SECONDS + BIG_CALL.seconds);
});

test("a big pot gives a little more with a bet to answer, and nothing when you can check", () => {
  const { t, clock } = deep(100_000);
  for (const to of [1_200, 4_600]) t.raise(t.toAct, to);
  while (t.hand.boards[0]?.length !== 3) t.call(t.toAct);
  // About 69 big blinds in the middle.
  expect(clock()).toBe(TURN_SECONDS);
  t.act(t.toAct, { type: "bet", to: 1_000 });
  expect(clock()).toBe(TURN_SECONDS + BIG_POT.seconds);
});
