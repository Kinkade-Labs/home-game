/**
 * Shows a Stack Builder setup the way it plays, so you can see whether the good play is really
 * good and not just lucky today. From packages/training:
 *
 *   bun scripts/stack.ts                      every setup, and the days ahead
 *   bun scripts/stack.ts <id>                 the spot, their range, what each move is worth
 *                                             against that range and against the cards they
 *                                             really have, and every sensible line to its end
 *   bun scripts/stack.ts <id> --again 1       one of its other versions
 *   bun scripts/stack.ts <id> --quick         the first decision only
 *   bun scripts/stack.ts check [id]           the checker, warnings included
 *
 * "Range" is what's right. "Today" is what happens with these cards and this board. All of it is
 * our bots, so read a small difference as no difference.
 */
import { type Action, cards, SUITS } from "@home-game/dealer";
import { rangeAfter, rangeShape } from "../src/bots";
import { prettyCards, seatId } from "../src/spot";
import type { Position } from "../src/spot/types";
import { money } from "../src/spot/words";
import { addDays, dailySetups, FIRST_DAY } from "../src/stack";
import { checkStack } from "../src/stack/check";
import { dealSetup } from "../src/stack/deal";
import { betOf, estimate, labelFor, same, sensible } from "../src/stack/estimate";
import { coachOn } from "../src/stack/grade";
import { profilesOf, runDeal, type StackDecision } from "../src/stack/play";
import { POOL, setupById } from "../src/stack/pool";
import type { Coach, Deal } from "../src/stack/types";
import { describeSpot } from "./show";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => (flag(name) ? args[args.indexOf(name) + 1] : undefined);
const dollars = (cents: number) =>
  `${cents < 0 ? "-" : "+"}${money(Math.abs(Math.round(cents / 100)))}`;
const pad = (text: string, n: number) => text.padEnd(n);

function list() {
  for (const s of POOL)
    console.log(
      `${pad(s.id, 34)}${s.level}  ${pad(
        Object.values(s.spot.villains)
          .map((v) => v.type)
          .join("+"),
        14,
      )}${s.title}`,
    );
  console.log(`\n${POOL.length} setups. The first days:`);
  for (let d = 0; d < 4; d++) {
    const date = addDays(FIRST_DAY, d);
    console.log(
      `${date}  ${dailySetups(date, POOL)
        .map((h) => h.id)
        .join(", ")}`,
    );
  }
}

function check(id?: string) {
  const problems = checkStack(POOL).filter((p) => !id || p.path.startsWith(id));
  for (const p of problems)
    console.log(`${p.severity === "error" ? "ERROR" : "warn "}  ${p.path}: ${p.message}`);
  const errors = problems.filter((p) => p.severity === "error").length;
  console.log(`${POOL.length} setups, ${errors} errors, ${problems.length - errors} warnings`);
  process.exit(errors ? 1 : 0);
}

const DICE = ["one", "two", "three", "four", "five", "six", "seven", "eight"];

/** The decision a line has got to, or how it ended, with one set of dice. */
function follow(deal: Deal, actions: Action[], dice: string) {
  const run = runDeal({ deal, actions, dice });
  if (run.played.over) return { over: run.played.over, run };
  // One more move, to have the decision to look at.
  const o = run.played.view.hand?.options;
  const move: Action = o?.kind === "bet" && o.canCheck ? { type: "check" } : { type: "fold" };
  const next = runDeal({ deal, actions: [...actions, move], dice });
  return { decision: next.decisions.at(-1) as StackDecision, run };
}

function table(deal: Deal, coach: Coach, d: StackDecision, rough = false) {
  const profiles = profilesOf(deal);
  const holes = Object.fromEntries(
    Object.entries(deal.holds).map(([seat, c]) => [
      seatId(seat as Position, deal.spot.hero),
      cards(c),
    ]),
  );
  const options = sensible(d.state);
  const decision = { ...d, action: options[0] as Action };
  const count = rough ? 160 : 400;
  const range = estimate({ decision, profiles, options, count });
  const today = estimate({
    decision,
    profiles,
    options,
    count: 60,
    actual: { holes, board: cards(deal.runout) },
  });
  console.log(`    ${pad("", 32)}${pad("range", 14)}${pad("today", 9)}coach`);
  for (const o of range) {
    const t = today.find((x) => same(x.action, o.action));
    const word = coachOn(coach, d, o.action);
    console.log(
      `    ${pad(o.label, 32)}${pad(`${dollars(o.ev)} ±${Math.round(o.give / 100)}`, 14)}${pad(dollars(t?.ev ?? 0), 9)}${word ? (word.grade ?? "(up to the estimate)") : "nothing said"}`,
    );
  }
  const best = range[0];
  const strong = range.filter((o) => coachOn(coach, d, o.action)?.grade === "strong");
  const leaks = range.filter((o) => coachOn(coach, d, o.action)?.grade === "leak");
  if (!best) return;
  const stake = Math.max(d.pot, best.ev);
  if (strong.length && !strong.some((o) => best.ev - o.ev < 0.15 * stake))
    console.log("    >> the coach's strong plays all give up a lot next to the top one: sure?");
  for (const o of leaks)
    if (best.ev - o.ev < 0.05 * stake)
      console.log(`    >> "${o.label}" is a leak to the coach and near the top here: sure?`);
}

/** For the list of lines: what they'd be calling depends on the dice, so it isn't said. */
const spoken = (d: StackDecision, a: Action) =>
  a.type === "call" ? "Call" : a.type === "raise" ? "Raise" : labelFor(d.state, a);

/** Three or four ways to go at each decision, enough to see every kind of line. */
function branches(d: StackDecision): Action[] {
  const o = d.toCall > 0;
  const out: Action[] = o ? [{ type: "fold" }, { type: "call" }] : [{ type: "check" }];
  for (const share of o ? [0.9] : [0.5, 1.1]) {
    const bet = betOf(d.state, share);
    if (bet && !out.some((a) => same(a, bet))) out.push(bet);
  }
  return out;
}

function show(id: string) {
  const setup = setupById(id);
  if (!setup) {
    console.error(`No setup called "${id}".`);
    process.exit(2);
  }
  const again = Number(value("--again") ?? 0);
  const deal = dealSetup(setup, setup.spot.stack ?? 200, again, SUITS);
  const { coach } = setup;

  console.log(`${setup.title}  (${setup.id}, level ${setup.level}, ${setup.tests.join(", ")})\n`);
  console.log(
    describeSpot({ spot: setup.spot })
      .map((l) => `  ${l}`)
      .join("\n"),
  );
  for (const [seat, c] of Object.entries(deal.holds))
    console.log(`  ${seat} really has ${prettyCards(cards(c))}`);
  console.log(`  The board runs out ${prettyCards(cards(deal.runout))}`);

  const start = follow(deal, [], DICE[0] as string);
  if (!start.decision) throw new Error("The hand is over before it starts.");
  const board = start.decision.state.boards[0] ?? [];
  for (const [player, profile] of Object.entries(profilesOf(deal))) {
    if (!deal.holds[player.slice(5) as Position]) continue;
    const range = rangeAfter({ profile, player, log: start.decision.log, dead: setup.spot.cards });
    const shape = rangeShape(range, board);
    console.log(
      `\n  ${player.slice(5)}, the way our ${profile.type} plays, has about ${shape.combos} hands: ${shape.holds
        .filter((h) => h.share >= 0.02)
        .map((h) => `${h.label} ${Math.round(h.share * 100)}%`)
        .join(", ")}`,
    );
  }
  console.log(`\n  Your first decision (dollars over folding, played out as well as we can):`);
  table(deal, coach, start.decision);
  if (flag("--quick")) return;

  // Every line, with their real cards; the dice settle what they'd do some of the time.
  const ends = new Map<string, number[]>();
  const seen = new Set<string>();
  const walk = (dice: string, actions: Action[], said: string[]) => {
    const now = follow(deal, actions, dice);
    if (now.over) {
      const key = said.join(", ");
      ends.set(key, [...(ends.get(key) ?? []), now.over.net]);
      return;
    }
    const d = now.decision;
    const story = now.run.played.frames
      .filter((f) => f.act && !f.auto)
      .slice(start.run.played.frames.filter((f) => f.act && !f.auto).length)
      .map((f) => f.text)
      .join(", ");
    if (actions.length && !seen.has(story) && dice === DICE[0]) {
      seen.add(story);
      console.log(`\n  ${d.street}, after: ${story}`);
      table(deal, coach, d, true);
    }
    if (actions.length > 5) return;
    for (const a of branches(d)) walk(dice, [...actions, a], [...said, spoken(d, a)]);
  };
  for (const dice of DICE) walk(dice, [], []);
  console.log(
    `\n  Every line against ${Object.values(deal.holds)
      .map((c) => prettyCards(cards(c)))
      .join(" and ")} on this board, best first (up or down on the hand):`,
  );
  const rows = [...ends].map(([line, nets]) => ({
    line,
    net: nets.reduce((a, b) => a + b, 0) / nets.length,
    n: nets.length,
  }));
  for (const r of rows.sort((a, b) => b.net - a.net))
    console.log(
      `    ${pad(dollars(r.net * 100), 8)}${pad(r.n < DICE.length ? `${r.n} in ${DICE.length}` : "", 8)}${r.line}`,
    );
}

if (args[0] === "check") check(args[1]);
else if (args[0] && !args[0].startsWith("--")) show(args[0]);
else list();
