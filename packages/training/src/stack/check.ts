/**
 * Proves the Stack Builder's setups, in the spirit of content/check.ts: each one deals through the
 * real dealer at every size of stack, the cards add up, the people would really have played their
 * hands that way, and the coach has something to say wherever you might end up. Errors stop the
 * tests; warnings are for a person to read. `bun scripts/stack.ts check` runs it.
 */
import { cards as parseCards } from "@home-game/dealer";
import { rangeAfter } from "../bots";
import { Checker, type Problem } from "../content/check";
import { GLOSSARY } from "../content/glossary";
import { comboKey } from "../poker";
import { type PlayedSpot, playSpot, seatId } from "../spot/play";
import type { Position } from "../spot/types";
import { HANDS } from "./day";
import { coachFor, dealSetup } from "./deal";
import { playDeal, profilesOf, runDeal } from "./play";
import type { CoachChoice, StackSetup, StackStreet, StreetNote } from "./types";

const STREETS: StackStreet[] = ["pre", "flop", "turn", "river"];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Short, even, and with plenty nobody can reach. */
const STACKS = [200, 330, 1000, 1950, 26_400];

const read = (text: string): string[] => {
  try {
    return parseCards(text);
  } catch {
    return [];
  }
};

export function checkStack(pool: readonly StackSetup[]): Problem[] {
  const c = new Checker([], GLOSSARY);
  const ids = pool.map((s) => s.id);
  for (const [i, id] of ids.entries())
    if (ids.indexOf(id) !== i) c.error(id, "two setups have this id");
  if (pool.length < HANDS) c.error("pool", `needs ${HANDS} setups for a day`);
  for (const setup of pool) checkSetup(c, setup);
  return c.problems;
}

function checkSetup(c: Checker, setup: StackSetup) {
  const { id, spot, coach } = setup;
  if (!SLUG.test(id)) c.error(id, "the id should be lower-case words joined by dashes");
  c.text(id, setup.title, "title", true);
  if (![1, 2, 3].includes(setup.level)) c.error(id, "level is 1, 2 or 3");
  if (!setup.tests.length) c.error(id, "say what it tests");
  c.concepts(id, setup.tests, "tests");

  const [small, big] = spot.blinds ?? [1, 2];
  if (small !== 1 || big !== 2) c.error(id, "write it at $1/$2: the day's stack sets the blinds");
  const depth = spot.stack ?? 200;
  if (depth < 40 || depth > 400) c.error(id, `play for $40 to $400, not $${depth}`);

  let played: PlayedSpot;
  try {
    played = playSpot({ spot });
  } catch (error) {
    c.error(id, `the spot doesn't deal: ${(error as Error).message}`);
    return;
  }
  if (!played.heroToAct) c.error(id, "stop the line at your own decision");

  const versions = [{}, ...(setup.again ?? [])];
  versions.forEach((v: NonNullable<StackSetup["again"]>[number], i) => {
    const at = i ? `${id} again ${i}` : id;
    checkCards(c, at, setup, played, { ...setup.holds, ...v.holds }, v.runout ?? setup.runout);
    if (v.luck) c.text(at, v.luck, "luck");
  });
  for (const [seat, v] of Object.entries(spot.villains)) {
    if (!v.notes) continue;
    c.text(id, v.notes, `${seat} notes`);
    if (v.notes.split(/\s+/).length > 24) c.warn(id, `${seat}'s note is long: one thing seen`);
  }
  if (Object.values(spot.villains).filter((v) => v.notes).length > 1)
    c.warn(id, "one note is plenty");

  try {
    for (const stack of STACKS)
      for (let reuse = 0; reuse < versions.length + 1; reuse++) {
        const deal = dealSetup(setup, stack, reuse);
        if (playDeal({ deal, actions: [], dice: "check" }).over)
          c.error(id, "the hand is over before you've done anything");
        coachFor(setup, deal);
      }
  } catch (error) {
    c.error(id, `doesn't deal at every stack: ${(error as Error).message}`);
    return;
  }
  checkSense(c, setup);

  c.text(id, coach.about, "about", true);
  c.text(id, coach.plan, "plan", true);
  c.text(id, coach.luck, "luck");
  if (coach.whatIf.length < 1 || coach.whatIf.length > 2) c.error(id, "one or two what-ifs");
  coach.whatIf.forEach((w, i) => {
    c.text(id, w.ask, `what-if ${i + 1} ask`, true);
    c.text(id, w.think, `what-if ${i + 1} think`, true);
  });
  const from = STREETS.indexOf(played.street);
  for (const street of STREETS.slice(0, from))
    if (coach.streets[street]) c.warn(id, `a note on the ${street}, before you take over`);
  for (const street of STREETS.slice(from)) {
    const note = coach.streets[street];
    if (!note) c.error(id, `no note for the ${street}, and they could get there`);
    else checkNote(c, `${id} ${street}`, note, street === played.street ? played : null);
  }
  for (const { path, text } of c.told.filter((t) => t.path.startsWith(id))) {
    if (/\b(red|black)\b/i.test(text))
      c.error(path, "red or black: suits get swapped, so name the suit");
    if (
      /\b(hundred|thousand|(ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety) (dollars|bucks))\b/i.test(
        text,
      )
    )
      c.error(path, "an amount in words won't change with the stakes: write $80");
    if (path.endsWith("title") && text.includes("$"))
      c.error(path, "no amounts in the title: it's the same at every stake");
  }
}

function checkCards(
  c: Checker,
  at: string,
  { spot }: StackSetup,
  played: PlayedSpot,
  holds: StackSetup["holds"],
  runout: string,
) {
  const board = read(runout);
  if (board.length !== 5) c.error(at, `the runout is five cards, not "${runout}"`);
  if (played.board.some((card, i) => board[i] !== card))
    c.error(at, `the runout has to start ${played.board.join(" ")}, as the line does`);
  const all = [...read(spot.cards), ...board];
  for (const [seat, text] of Object.entries(holds)) {
    const hand = read(text);
    if (hand.length !== 2) c.error(at, `${seat} holds two cards, not "${text}"`);
    if (!spot.villains[seat as Position]) c.error(at, `${seat} has cards but isn't a villain`);
    all.push(...hand);
  }
  const twice = all.find((card, i) => all.indexOf(card) !== i);
  if (twice) c.error(at, `${twice} is in there twice`);
  for (const seat of Object.keys(spot.villains) as Position[])
    if (played.live.includes(seat) && !holds[seat]) c.error(at, `what does ${seat} have?`);
}

/** Would somebody like that, with those cards, have got here? */
function checkSense(c: Checker, setup: StackSetup) {
  const versions: NonNullable<StackSetup["again"]> = [{}, ...(setup.again ?? [])];
  versions.forEach((_, reuse) => {
    const deal = dealSetup(setup, setup.spot.stack ?? 200, reuse);
    const { log } = runDeal({ deal, actions: [], dice: "check" });
    const profiles = profilesOf(deal);
    for (const [seat, cards] of Object.entries(deal.holds) as [Position, string][]) {
      const player = seatId(seat, deal.spot.hero);
      const profile = profiles[player];
      if (!profile) continue;
      const range = rangeAfter({ profile, player, log, dead: deal.spot.cards });
      const top = Math.max(...range.combos.map((x) => x.weight));
      const held = range.combos.find((x) => comboKey(x.cards) === comboKey(cards));
      const share = (held?.weight ?? 0) / top;
      if (share < 0.04)
        c.warn(
          reuse ? `${setup.id} again ${reuse}` : setup.id,
          `our ${profile.type} would hardly ever play ${versions[reuse]?.holds?.[seat] ?? setup.holds[seat]} this way`,
        );
    }
  });
}

function checkNote(c: Checker, path: string, note: StreetNote, now: PlayedSpot | null) {
  c.text(path, note.they, "they", true);
  c.text(path, note.want, "want", true);
  const has = (act: CoachChoice["act"]) => note.choices.some((x) => x.act === act);
  for (const [i, choice] of note.choices.entries()) {
    const at = `${path} ${choice.act} ${i + 1}`;
    c.text(at, choice.say, "say", true);
    const sized = choice.act === "bet" || choice.act === "raise";
    if ((choice.size || choice.to) && !sized) c.error(at, "only a bet or raise has a size");
    if (choice.size && choice.to) c.error(at, "a share of the pot, or dollars: not both");
    if (choice.to && !(choice.to[0] < choice.to[1])) c.error(at, "to goes from small to big");
    if (choice.size && !(choice.size[0] < choice.size[1]))
      c.error(at, "size goes from small to big");
    if (choice.facing && (choice.act === "check" || choice.act === "bet"))
      c.error(at, "you can't do that facing a bet");
    const hidden = note.choices
      .slice(0, i)
      .some(
        (x) =>
          x.act === choice.act && !x.size && !x.to && (!x.facing || x.facing === choice.facing),
      );
    if (hidden) c.error(at, "never read: one above it covers the same thing");
  }
  const facing = now ? now.toCall > 0 : null;
  if (facing !== true) {
    // With the option before the flop, putting more in is a raise: the blind was the bet.
    const more = now?.street === "pre" ? "raise" : "bet";
    if (!has("check")) c.error(path, "nothing for a check");
    if (!has(more)) c.error(path, `nothing for a ${more}`);
  }
  if (facing !== false || !now) {
    if (!has("call")) c.error(path, "nothing for a call");
    if (!has("fold")) c.error(path, "nothing for a fold");
  }
}
