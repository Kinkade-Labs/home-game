/**
 * Fits a setup to the stack somebody brings and to how often it's been used. The blinds go up and
 * down with the stack, so a hand written 100 big blinds deep is played 100 big blinds deep whether
 * you've got $200 or $20,000; anything over that sits in front of you, out of reach. Each time a
 * setup comes round its suits are dealt round again too, in the cards and in the coach's words.
 */
import { SUITS } from "@home-game/dealer";
import { seatsFor } from "../spot/positions";
import type { Position, Spot, SpotLine } from "../spot/types";
import { money } from "../spot/words";
import type { Coach, Deal, Holds, StackSetup } from "./types";

/** What the $1/$2 can be multiplied by: blinds somebody might really post. */
const TIMES = [
  0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 100, 150, 200, 300, 500, 1000,
];
const DEPTH = 200;

/** Text to a number, the same everywhere (FNV-1a). Not for secrets. */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/** Every way to swap the four suits round; the first leaves them alone. */
export const SUIT_SWAPS: readonly string[] = (() => {
  const all = (left: string): string[] =>
    left.length < 2 ? [left] : [...left].flatMap((s) => all(left.replace(s, "")).map((r) => s + r));
  return all(SUITS);
})();

/** Which swap a setup gets on its nth time. 7 and 24 share nothing, so it's 24 times to a repeat. */
const swapFor = (id: string, reuse: number): string =>
  SUIT_SWAPS[(hash(id) + reuse * 7) % SUIT_SWAPS.length] as string;

const WORDS: Record<string, string> = { s: "spade", h: "heart", d: "diamond", c: "club" };
const LETTERS = Object.fromEntries(Object.entries(WORDS).map(([letter, word]) => [word, letter]));

/** Swaps suits in cards ("Ah Kd") only. */
const swapCards = (text: string, swap: string): string =>
  text.replace(
    /\b([2-9TJQKA])([shdc])\b/g,
    (_, rank: string, suit: string) => rank + swap[SUITS.indexOf(suit)],
  );

/** Swaps suits in words: the cards in square brackets, and "hearts" and the rest. */
const swapWords = (text: string, swap: string): string =>
  text
    .replace(/\[[^\]]*\]/g, (cards) => swapCards(cards, swap))
    .replace(/\b(spade|heart|diamond|club)(s?)\b/gi, (word, suit: string, s: string) => {
      const to = WORDS[swap[SUITS.indexOf(LETTERS[suit.toLowerCase()] as string)] as string] ?? "";
      const cased = /^[A-Z]/.test(word) ? to.charAt(0).toUpperCase() + to.slice(1) : to;
      return cased + s;
    });

const timesActs = (acts: string, times: number): string =>
  acts.replace(
    /\b(bet|raise) (\d+(?:\.\d+)?)/g,
    (_, verb: string, n: string) => `${verb} ${Number((Number(n) * times).toFixed(2))}`,
  );
const timesMoney = (text: string, times: number): string =>
  text.replace(/\$(\d[\d,]*(?:\.\d+)?)/g, (_, n: string) =>
    money(Number(n.replaceAll(",", "")) * times),
  );

const swapHolds = (holds: Holds, swap: string): Holds =>
  Object.fromEntries(Object.entries(holds).map(([seat, c]) => [seat, swapCards(c, swap)]));

/** This time's cards: the setup's own the first time, then its other versions in turn. */
export function versionOf(setup: StackSetup, reuse: number) {
  const versions = [{}, ...(setup.again ?? [])] as NonNullable<StackSetup["again"]>;
  const v = versions[reuse % versions.length] ?? {};
  return {
    holds: { ...setup.holds, ...v.holds },
    runout: v.runout ?? setup.runout,
    luck: v.holds || v.runout ? v.luck : setup.coach.luck,
  };
}

/** The most the $1/$2 can be multiplied by and still be covered. */
export function timesFor(depth: number, stack: number): number {
  return [...TIMES].reverse().find((t) => t * depth <= stack) ?? (TIMES[0] as number);
}

/**
 * The setup at a table where you have `stack` dollars. `swap` is how the suits are dealt round
 * this time; SUITS itself leaves them as written.
 */
export function dealSetup(
  setup: StackSetup,
  stack: number,
  reuse = 0,
  swap = swapFor(setup.id, reuse),
): Deal {
  const { spot } = setup;
  const depth = spot.stack ?? DEPTH;
  const times = timesFor(depth, stack);
  const version = versionOf(setup, reuse);
  const acts = (text: string) => timesActs(text, times);
  const { flop, turn, river } = spot.line;
  const line: SpotLine = {
    pre: acts(spot.line.pre),
    ...(flop && { flop: { cards: swapCards(flop.cards, swap), acts: acts(flop.acts) } }),
    ...(turn && { turn: { card: swapCards(turn.card, swap), acts: acts(turn.acts) } }),
    ...(river && { river: { card: swapCards(river.card, swap), acts: acts(river.acts) } }),
  };
  // Nobody can play for more than the hand was written for, so its depth is exactly right.
  const villains = Object.fromEntries(
    seatsFor(spot.players ?? 6)
      .filter((seat) => seat !== spot.hero)
      .map((seat) => {
        const v = spot.villains[seat];
        const most = Math.min(v?.stack ?? depth, depth) * times;
        const notes = v?.notes && { notes: timesMoney(swapWords(v.notes, swap), times) };
        return [seat, { type: "unknown" as const, ...v, ...notes, stack: most }];
      }),
  ) as Spot["villains"];
  return {
    setup: setup.id,
    reuse,
    times,
    spot: {
      id: "today",
      players: spot.players ?? 6,
      blinds: [times, 2 * times],
      stack,
      hero: spot.hero,
      cards: swapCards(spot.cards, swap),
      villains,
      line,
    },
    holds: swapHolds(version.holds, swap),
    runout: swapCards(version.runout, swap),
    players: Object.fromEntries(
      (Object.keys(spot.villains) as Position[]).map((seat) => {
        const v = spot.villains[seat];
        return [
          seat,
          {
            type: v?.type ?? "unknown",
            tendencies: v?.tendencies ?? [],
            seed: 1 + (hash(`${setup.id}|${seat}`) % 1_000_000),
          },
        ];
      }),
    ),
  };
}

/** The coach's words for that table: its suits, its dollars. */
export function coachFor(setup: StackSetup, deal: Deal): Coach {
  const swap = swapFor(setup.id, deal.reuse);
  const luck = versionOf(setup, deal.reuse).luck;
  const say = (text: string) => timesMoney(swapWords(text, swap), deal.times);
  const { about, plan, streets, whatIf } = setup.coach;
  return {
    about: say(about),
    plan: say(plan),
    streets: Object.fromEntries(
      Object.entries(streets).map(([street, note]) => [
        street,
        {
          they: say(note.they),
          want: say(note.want),
          choices: note.choices.map((c) => ({
            ...c,
            say: say(c.say),
            ...(c.to && { to: [c.to[0] * deal.times, c.to[1] * deal.times] as [number, number] }),
          })),
        },
      ]),
    ),
    ...(luck ? { luck: say(luck) } : {}),
    whatIf: whatIf.map(({ ask, think }) => ({ ask: say(ask), think: say(think) })),
  };
}
