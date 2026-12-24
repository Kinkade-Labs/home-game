/**
 * Endless practice at the math. Each generator deals a believable spot from a seed, works the
 * answer out with the same code the lessons use, and offers the wrong answers people really give,
 * each with the slip that leads to it. Same kind, level and seed: same question.
 *
 * Level 1 is one idea with friendly numbers, level 2 is how it comes up in a hand, level 3 adds the
 * thing that trips people up.
 */
import { seededRandom } from "@home-game/dealer";
import type { Question, Think } from "../content/types";
import { boardTexture, cardsThatChange, TYPICAL_RANGE, wetnessOf } from "./board";
import { cardId, cardOf, comboKey, list, rankChar, rankName, ranksName } from "./cards";
import { equity, outsAgainst } from "./equity";
import { scoreIds } from "./evaluator";
import {
  evOfCall,
  foldsNeeded,
  mdf,
  outsToEquity,
  potOdds,
  ruleOfTwoAndFour,
  sizeForStacksIn,
  spr,
} from "./math";
import { countCombos, liveCombos, parseRange } from "./ranges";
import { drawsOf, hasSomething, madeHand, outGroupsOf, plainName, withArticle } from "./read-hand";
import type { BoardTexture, Card, Combo, Made, MadeKind } from "./types";

export type DrillKind =
  | "pot-odds"
  | "folds-needed"
  | "outs"
  | "outs-to-equity"
  | "equity-guess"
  | "count-combos"
  | "spr"
  | "board-texture"
  | "name-hand"
  | "whos-ahead"
  | "geometric-sizing";

export type DrillLevel = 1 | 2 | 3;

export interface Trap {
  value: number | string;
  /** The slip that gets you there. */
  mistake: string;
}

export interface MathDrill {
  kind: DrillKind;
  level: DrillLevel;
  seed: number;
  question: Question;
  /** What to draw with it. The cards aren't always repeated in the prompt. */
  show?: { hand?: Card[]; board?: Card[]; villain?: Card[]; range?: string };
  /** The exact answer. A share is a percent here (28.6), as the question asks for it. */
  answer: number | string;
  /** Wrong answers people really give. On a number question, use them to say what went wrong. */
  traps: Trap[];
}

export interface DrillOptions {
  seed: number;
  /** Default 1. */
  level?: DrillLevel;
  /** For questions with a number for an answer: pick from four, or type it. Default: a mix. */
  style?: "choice" | "number";
}

export const DRILL_KINDS: readonly { kind: DrillKind; title: string; about: string }[] = [
  { kind: "pot-odds", title: "Pot odds", about: "What a call has to win to be worth it." },
  { kind: "folds-needed", title: "Folds needed", about: "How often a bluff has to work." },
  { kind: "outs", title: "Counting outs", about: "Which cards really put you in front." },
  { kind: "outs-to-equity", title: "Outs to equity", about: "Twos and fours, and is it a call?" },
  { kind: "equity-guess", title: "Guess the equity", about: "Your hand against a whole range." },
  { kind: "count-combos", title: "Counting combos", about: "How many ways they can have it." },
  { kind: "spr", title: "Stack to pot", about: "How much poker is left in the hand." },
  { kind: "board-texture", title: "Read the board", about: "Wet, dry, and what changes it." },
  { kind: "name-hand", title: "Name your hand", about: "Which part of it is really yours." },
  { kind: "whos-ahead", title: "Who's ahead", about: "Two hands, one board." },
  { kind: "geometric-sizing", title: "Getting it in", about: "One size that gets stacks in." },
];

/* ---------- Rolling dice ---------- */

class Dice {
  private readonly random;
  constructor(seed: number) {
    this.random = seededRandom(seed);
  }
  /** 0 up to but not including n. */
  below(n: number): number {
    return Math.floor((this.random.nextUint32() / 0x1_0000_0000) * n);
  }
  pick<T>(items: readonly T[]): T {
    return items[this.below(items.length)] as T;
  }
  chance(p: number): boolean {
    return this.below(1000) < p * 1000;
  }
  /** A round amount from `low` to `high`. */
  amount(low: number, high: number, step = 5): number {
    return low + step * this.below(Math.floor((high - low) / step) + 1);
  }
  mix<T>(items: readonly T[]): T[] {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.below(i + 1);
      [out[i], out[j]] = [out[j] as T, out[i] as T];
    }
    return out;
  }
}

function seedFor(kind: DrillKind, level: number, seed: number): number {
  let hash = 0x811c9dc5;
  for (const char of `${kind}/${level}/${seed}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  return hash >>> 0;
}

/* ---------- Turning an answer into a question ---------- */

type Unit = "%" | "$" | ":1" | "combos" | "outs" | "";

interface Ask {
  think: Think;
  concepts: string[];
  prompt: string;
  hint?: string;
  explain: string;
  show?: MathDrill["show"];
}

interface NumberAsk extends Ask {
  answer: number;
  unit: Unit;
  /** How close counts when it's typed. */
  within: number;
  /** How far apart choices must be to be a fair pick. */
  apart: number;
  traps: Trap[];
}

interface PickAsk extends Ask {
  answer: string;
  /** Said when the right one is picked. */
  why: string;
  traps: Trap[];
  /** Keep this order instead of mixing: for choices that read as a scale. */
  order?: string[];
}

type Built = Pick<MathDrill, "question" | "show" | "answer" | "traps">;

const tenth = (value: number) => Math.round(value * 10) / 10;
/** A share as a percent, unrounded: `asNumber` rounds what's stored and what's shown. */
const percent = (share: number) => share * 100;
const pct = (share: number) => `${Math.round(share * 100)}%`;
const money = (value: number) =>
  `$${Number.isInteger(value) ? value : value.toFixed(value % 1 === 0.5 ? 2 : 0)}`;
const drawn = (cards: readonly Card[]) => `[${cards.join(" ")}]`;
/** "a jack", "an eight", "an ace". */
const oneOf = (rank: number) => `${rank === 14 || rank === 8 ? "an" : "a"} ${rankName(rank)}`;

function shown(value: number, unit: Unit): string {
  if (unit === "%") return `${Math.round(value)}%`;
  if (unit === "$") return money(Math.round(value));
  if (unit === "combos" || unit === "outs") return `${value}`;
  return `${tenth(value)}`;
}

function asNumber(id: string, ask: NumberAsk, dice: Dice, style?: "choice" | "number"): Built {
  const { unit, within, apart, think, concepts, prompt, hint, explain, show } = ask;
  const exact = ask.answer;
  const whole = unit === "combos" || unit === "outs";
  const store = (value: number) => (whole ? Math.round(value) : tenth(value));
  const answer = store(exact);
  const base = { id, think, concepts, prompt, ...(hint ? { hint } : {}), explain };
  // A slip that lands on the right answer isn't a trap, and two that land together are one.
  const slips: { value: number; mistake: string }[] = [];
  const far = (value: number) =>
    [exact, ...slips.map((slip) => slip.value)].every((other) => Math.abs(other - value) >= apart);
  for (const trap of ask.traps) {
    const value = trap.value as number;
    if (value > 0 && (unit !== "%" || value < 100) && far(value)) {
      slips.push({ value, mistake: trap.mistake });
    }
  }
  const traps: Trap[] = slips.map(({ value, mistake }) => ({ value: store(value), mistake }));
  const rest = { answer, traps, ...(show ? { show } : {}) };
  const choice = style ? style === "choice" : dice.chance(0.5);
  if (!choice) return { question: { ...base, kind: "number", answer, within, unit }, ...rest };

  slips.length = Math.min(3, slips.length);
  const step = whole ? 1 : Math.max(apart, unit === "%" ? 7 : exact * 0.3);
  for (const steps of dice.mix([-3, -2, -1, 1, 2, 3, 4, 5])) {
    if (slips.length >= 3) break;
    const value = exact + steps * step;
    if (value > 0 && (unit !== "%" || value <= 97) && far(value)) {
      slips.push({ value, mistake: value > exact ? "Too high." : "Too low." });
    }
  }
  const options = [
    { value: exact, mistake: "", right: true },
    ...slips.map((slip) => ({ ...slip, right: false })),
  ]
    .sort((x, y) => x.value - y.value)
    .map(({ value, mistake, right }, i) => ({
      id: "abcd"[i] as string,
      label: shown(value, unit),
      verdict: right ? ("best" as const) : ("wrong" as const),
      why: right ? "That's it." : mistake,
    }));
  return { question: { ...base, kind: "choice", options }, ...rest };
}

function asPick(id: string, ask: PickAsk, dice: Dice): Built {
  const { think, concepts, prompt, hint, explain, show, answer, why } = ask;
  const traps = ask.traps
    .filter((trap, i, all) => {
      return trap.value !== answer && all.findIndex((other) => other.value === trap.value) === i;
    })
    .slice(0, 3);
  const all = [
    { label: answer, verdict: "best" as const, why },
    ...traps.map((trap) => ({
      label: trap.value as string,
      verdict: "wrong" as const,
      why: trap.mistake,
    })),
  ];
  const order = ask.order;
  const options = (
    order ? all.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label)) : dice.mix(all)
  ).map((option, i) => ({ id: "abcdef"[i] as string, ...option }));
  return {
    question: {
      id,
      think,
      concepts,
      prompt,
      ...(hint ? { hint } : {}),
      explain,
      kind: "choice",
      options,
    },
    answer,
    traps,
    ...(show ? { show } : {}),
  };
}

type Generator = (dice: Dice, level: DrillLevel, id: string, style?: "choice" | "number") => Built;

/* ---------- Price ---------- */

/** Bet sizes people use, as [words, share]. */
const FRIENDLY: [string, number][] = [
  ["a third of the pot", 1 / 3],
  ["half pot", 1 / 2],
  ["pot", 1],
  ["a quarter of the pot", 1 / 4],
  ["twice the pot", 2],
];

/** A pot and a bet in round dollars, the bet a friendly share at level 1. */
function potAndBet(dice: Dice, level: DrillLevel): { pot: number; bet: number } {
  if (level === 1) {
    const [, share] = dice.pick(FRIENDLY);
    const pot = share === 1 / 3 ? dice.amount(30, 150, 30) : dice.amount(20, 160, 20);
    return { pot, bet: Math.round(pot * share) };
  }
  for (;;) {
    const pot = dice.amount(25, 240);
    const bet = dice.amount(10, 260);
    const share = bet / pot;
    if (share >= 0.25 && share <= 1.6) return { pot, bet };
  }
}

const potOddsDrill: Generator = (dice, level, id, style) => {
  const { pot, bet } = potAndBet(dice, level);
  const street = dice.pick(["flop", "turn", "river"]);
  let call = bet;
  let out = pot + bet;
  let prompt: string;
  let extra: Trap[] = [];
  let setUp = `The pot was ${money(pot)} and they put in ${money(bet)}, so ${money(out)} is out there.`;
  if (level === 3 && dice.chance(0.5)) {
    // They raise your bet.
    const mine = Math.max(10, Math.round((pot * dice.pick([0.4, 0.5, 0.6])) / 5) * 5);
    const raise = Math.round((mine * dice.pick([2.5, 3, 3.5, 4])) / 5) * 5;
    call = raise - mine;
    out = pot + mine + raise;
    prompt = dice.pick([
      `There's ${money(pot)} in the pot on the ${street}. You bet ${money(mine)} and they make it ${money(raise)}. What equity do you need to call?`,
      `You bet ${money(mine)} into ${money(pot)}. They raise to ${money(raise)}. How often do you have to win for the call to break even?`,
    ]);
    setUp = `It's ${money(call)} more to call (${money(raise)} less the ${money(mine)} you already bet), and ${money(pot)} + ${money(mine)} + ${money(raise)} = ${money(out)} is out there.`;
    extra = [
      {
        value: percent(raise / (out + raise)),
        mistake: `You only owe ${money(call)}. The first ${money(mine)} is already in the pot.`,
      },
      {
        value: percent(call / (pot + raise + call)),
        mistake: `Your own ${money(mine)} bet is in the pot too, and you can win it back.`,
      },
    ];
  } else if (level === 3) {
    // Somebody calls in front of you.
    out = pot + 2 * bet;
    prompt = dice.pick([
      `Three of you see the ${street} with ${money(pot)} in the pot. One bets ${money(bet)}, the next calls. What equity do you need to call?`,
      `${money(pot)} in the pot. ${money(bet)} from the first player, a call from the second, and it's on you. What's your price, as equity needed?`,
    ]);
    setUp = `${money(pot)} plus the bet plus the call is ${money(out)}.`;
    extra = [
      {
        value: percent(potOdds(bet, pot + bet)),
        mistake: `The caller's ${money(bet)} is in the pot as well, and it makes your price better.`,
      },
    ];
  } else {
    prompt = dice.pick([
      `The pot is ${money(pot)} on the ${street} and they bet ${money(bet)}. What equity do you need to call?`,
      `They bet ${money(bet)} into ${money(pot)}. How often do you have to win for a call to break even?`,
      `${money(pot)} in the middle, ${money(bet)} to you. What share of the time does calling have to win?`,
      `On the ${street} there's ${money(pot)} in the pot. They slide out ${money(bet)}. What equity makes a call break even?`,
    ]);
  }
  const need = potOdds(call, out);
  return asNumber(
    id,
    {
      think: "choose",
      concepts: ["pot-odds", "break-even"],
      prompt,
      hint: "Your call, over everything that'll be in the pot once you've called.",
      explain: `${setUp} Your ${money(call)} makes it ${money(out + call)}. ${call} / ${out + call} = **${pct(need)}**.${
        street === "river"
          ? ""
          : " That's the price if nobody bets again; more betting to come changes it."
      }`,
      answer: percent(need),
      unit: "%",
      within: level === 1 ? 1.5 : 2.5,
      apart: 3,
      traps: [
        ...extra,
        {
          value: percent(call / out),
          mistake: `You left your own ${money(call)} out. It's in the pot by the time you win it.`,
        },
        {
          value: percent(call / pot),
          mistake: "That's the bet as a share of the pot, not your price.",
        },
        {
          value: percent(1 - need),
          mistake:
            "That's how often you can lose. The other side of it is how often you have to win.",
        },
      ],
    },
    dice,
    style,
  );
};

const foldsNeededDrill: Generator = (dice, level, id, style) => {
  const { pot, bet } = potAndBet(dice, level);
  const need = foldsNeeded(bet, pot);
  const concepts = ["fold-equity", "break-even", "bluff"];
  if (level === 2 && dice.chance(0.4)) {
    // Is this bluff making money?
    const gap = dice.pick([-0.2, -0.15, -0.1, 0.1, 0.15, 0.2]);
    const folds = Math.max(0.05, Math.min(0.9, Math.round((need + gap) * 20) / 20));
    const makes = Math.round(folds * pot - (1 - folds) * bet);
    const good = makes > 0;
    const yes = "Yes, the bluff makes money";
    const no = "No, it loses money";
    const sum = `It needs ${bet} / (${pot} + ${bet}) = ${pct(need)}`;
    return asPick(
      id,
      {
        think: "predict",
        concepts,
        prompt: dice.pick([
          `River, ${money(pot)} in the pot. You have nothing and think they fold to ${money(bet)} about ${pct(folds)} of the time. Is the bluff worth it?`,
          `You missed. A ${money(bet)} bluff into ${money(pot)} gets folds around ${pct(folds)} of the time against this player. Good bet?`,
        ]),
        hint: "Compare what you risk with everything you'd win or risk: bet over pot plus bet.",
        explain: `${sum} folds, and you're getting ${pct(folds)}. On average that's ${money(Math.abs(makes))} ${good ? "won" : "lost"} each time you try it.`,
        answer: good ? yes : no,
        why: `${sum}, and you get ${pct(folds)}.`,
        traps: [{ value: good ? no : yes, mistake: `${sum}, and you get ${pct(folds)}.` }],
        order: [yes, no],
      },
      dice,
    );
  }
  if (level === 3) {
    // A shove with a draw: it doesn't need as many folds.
    for (;;) {
      const { pot, bet } = potAndBet(dice, 2);
      const outs = dice.pick([4, 8, 9, 12]);
      const has = outsToEquity(outs, 1);
      const lose = bet - has * (pot + 2 * bet);
      if (lose < 0.15 * pot) continue;
      const need = foldsNeeded(bet, pot);
      const folds = lose / (pot + lose);
      const share = Math.round(has * 100) / 100;
      return asNumber(
        id,
        {
          think: "predict",
          concepts: ["fold-equity", "semi-bluff", "equity"],
          prompt: dice.pick([
            `Turn, ${money(pot)} in the pot. You shove ${money(bet)} with a draw that wins about ${pct(share)} of the time when they call. How often do they have to fold for the shove to break even?`,
            `You're all in for ${money(bet)} into ${money(pot)} on the turn with ${outs} outs, so about ${pct(share)} when called. How many folds do you need?`,
          ]),
          hint: "First work out what you lose on average when they call. Then it's that, not the bet, against the pot.",
          explain: `When they call, you own ${pct(has)} of a ${money(pot + 2 * bet)} pot, about ${money(Math.round(has * (pot + 2 * bet)))}, and you paid ${money(bet)}. So a call costs you about ${money(Math.round(lose))}, not ${money(bet)}. You're risking ${money(Math.round(lose))} to win ${money(pot)}: ${Math.round(lose)} / (${pot} + ${Math.round(lose)}) = **${pct(folds)}**. With no outs at all it would be ${pct(need)}.`,
          answer: percent(folds),
          unit: "%",
          within: 4,
          apart: 5,
          traps: [
            {
              value: percent(need),
              mistake:
                "That's a bluff with no outs. Yours still wins some of the time when they call.",
            },
            {
              value: percent(Math.max(0, need - has)),
              mistake: "You can't just take your equity off. Work out what a call costs you first.",
            },
            { value: percent(1 - folds), mistake: "That's how often they can call." },
          ],
        },
        dice,
        style,
      );
    }
  }
  return asNumber(
    id,
    {
      think: "predict",
      concepts,
      prompt: dice.pick([
        `You bluff ${money(bet)} into ${money(pot)} on the river. How often do they have to fold for it to break even?`,
        `${money(pot)} in the pot and you've got nothing. If you bet ${money(bet)}, what share of the time does it have to work?`,
        `You fire ${money(bet)} at a ${money(pot)} pot with air. How many folds do you need, as a percent?`,
      ]),
      hint: "What you risk, over what you risk plus what you win.",
      explain: `You risk ${money(bet)} to win ${money(pot)}. ${bet} / (${pot} + ${bet}) = **${pct(need)}**. Any more folds than that and the bluff makes money on its own.`,
      answer: percent(need),
      unit: "%",
      within: level === 1 ? 1.5 : 2.5,
      apart: 3,
      traps: [
        {
          value: percent(potOdds(bet, pot + bet)),
          mistake:
            "That's the equity they need to call. They win your bet as well as the pot; you only win the pot.",
        },
        {
          value: percent(mdf(bet, pot)),
          mistake: "That's how often they can call you, the other side of the same number.",
        },
        {
          value: percent(bet / pot),
          mistake: "That's the bet as a share of the pot. Add the bet underneath.",
        },
      ],
    },
    dice,
    style,
  );
};

/* ---------- Dealing two hands and a board ---------- */

const DEALABLE = parseRange(TYPICAL_RANGE).combos;
type Ids = [number, number];
const idsOf = (combo: Combo): Ids => [cardId(combo[0]), cardId(combo[1])];

interface Deal {
  hero: Ids;
  villain: Ids;
  board: number[];
}

function dealBoard(dice: Dice, size: number, gone: readonly number[]): number[] {
  const board: number[] = [];
  while (board.length < size) {
    const id = dice.below(52);
    if (!board.includes(id) && !gone.includes(id)) board.push(id);
  }
  return board;
}

/** Deals hands people play until one fits. The odds of a fit are good; the limit is a safety net. */
function dealUntil<T>(
  dice: Dice,
  size: number | (() => number),
  fits: (deal: Deal) => T | undefined,
  tries = 40_000,
): T {
  for (let i = 0; i < tries; i++) {
    const hero = idsOf(dice.pick(DEALABLE).cards);
    const villain = idsOf(dice.pick(DEALABLE).cards);
    if (hero.some((id) => villain.includes(id))) continue;
    const board = dealBoard(dice, typeof size === "number" ? size : size(), [...hero, ...villain]);
    const found = fits({ hero, villain, board });
    if (found !== undefined) return found;
  }
  throw new Error("No deal fits this drill");
}

const cardsOf = (ids: readonly number[]) => ids.map(cardOf);
const rankOfId = (id: number) => (id >> 2) + 2;
const SUIT_NAMES: Record<string, string> = { s: "spades", h: "hearts", d: "diamonds", c: "clubs" };
const street = (board: readonly unknown[]) => ["flop", "turn", "river"][board.length - 3] as string;

/* ---------- Outs ---------- */

const outsDrill: Generator = (dice, level, id, style) => {
  const found = dealUntil(
    dice,
    () => (dice.chance(0.5) ? 3 : 4),
    (deal) => {
      const { hero, villain, board } = deal;
      const mine = madeHand(hero, board);
      const theirs = madeHand(villain, board);
      if (!hasSomething(theirs.kind) || theirs.kind === "under-pair") return;
      if (scoreIds([...hero, ...board]) >= scoreIds([...villain, ...board])) return;
      const draws = drawsOf(hero, board, mine).filter((draw) => draw.outs.length > 0);
      const big = draws.filter((draw) => draw.kind !== "overcards" && draw.kind !== "overcard");
      if (level < 3 && big.length !== 1) return;
      if (level === 1 && !["top-pair", "overpair"].includes(theirs.kind)) return;
      const { wins, ties } = outsAgainst(cardsOf(hero), cardsOf(villain), cardsOf(board));
      if (ties.length > 0 || wins.length < 2) return;
      const winning = new Set(wins);
      const visible = new Set(cardsOf(villain));
      const groups = outGroupsOf(hero, board, mine).map((group) => ({
        makes: group.makes,
        cards: group.cards.filter((card) => !visible.has(card)),
      }));
      const strong = new Set(["straight", "flush", "straight-flush"]);
      const dirty = groups
        .filter((group) => strong.has(group.makes))
        .flatMap((group) => group.cards.filter((card) => !winning.has(card)));
      // Any card that wins has to be one that improved us, or the words below would miss it.
      const improving = new Set(groups.flatMap((group) => group.cards));
      if (wins.some((card) => !improving.has(card))) return;
      const parts = groups
        .map((group) => ({ ...group, cards: group.cards.filter((card) => winning.has(card)) }))
        .filter((group) => group.cards.length > 0);
      const kinds = new Set(
        parts.map(({ makes }) => (makes === "straight-flush" ? "flush" : makes)),
      );
      const twist = kinds.size - 1 + (dirty.length > 0 ? 1 : 0) + (big.length > 1 ? 1 : 0);
      if (level < 3 ? twist !== level - 1 : twist < 2) return;
      return { ...deal, mine, theirs, wins, parts, dirty, big, improving };
    },
  );
  const { hero, villain, board, mine, theirs, wins, parts, dirty, big, improving } = found;
  const say: string[] = [];
  const flush = parts.filter(({ makes }) => makes.includes("flush")).flatMap(({ cards }) => cards);
  if (flush.length > 0) {
    say.push(`${flush.length} ${SUIT_NAMES[(flush[0] as string)[1] as string]} for the flush`);
  }
  for (const { makes, cards } of parts) {
    if (makes.includes("flush")) continue;
    const ranks = [...new Set(cards.map((card) => rankOfId(cardId(card))))];
    const each = ranks.map((rank) => {
      const count = cards.filter((card) => rankOfId(cardId(card)) === rank).length;
      return `${count} ${count === 1 ? rankName(rank) : ranksName(rank)}`;
    });
    const result = {
      straight: "the straight",
      "full-house": "a full house",
      quads: "quads",
      set: "a set",
      trips: "trips",
      "two-pair": "two pair",
      pair: "a better pair",
      flush: "",
      "straight-flush": "",
    }[makes];
    say.push(
      `${makes === "straight" && flush.length > 0 ? "another " : ""}${list(each)} for ${result}`,
    );
  }
  // The cards that make your hand and lose anyway, by what they do for the other side.
  const spoils = new Map<string, Card[]>();
  for (const card of dirty) {
    const next = madeHand(villain, [...board, cardId(card)]).label;
    const words =
      next === theirs.label ? `still losing to ${withArticle(next)}` : withArticle(next);
    spoils.set(words, [...(spoils.get(words) ?? []), card]);
  }
  const dirtyWords = [...spoils].map(([words, cards]) => {
    const suit = (cards[0] as Card)[1] as string;
    const which =
      cards.length > 4 && cards.every((card) => card[1] === suit)
        ? `the other ${SUIT_NAMES[suit]}`
        : `the ${list(cards.map((card) => drawn([card])))}`;
    if (words.startsWith("still"))
      return `${which} ${cards.length === 1 ? "leaves" : "leave"} you ${words}`;
    return `${which} ${cards.length === 1 ? "gives" : "give"} them ${words}`;
  });
  const total = wins.length;
  const answerLine = `${list(say)}. That's **${total}**`;
  const doubled = wins.filter((card) => big.filter((draw) => draw.outs.includes(card)).length > 1);
  const hopeful = [...improving].filter((card) => !wins.includes(card)).length;
  const bigOnly = wins.filter((card) => big.some((draw) => draw.outs.includes(card))).length;
  const alsoDead = hopeful - dirty.length;
  return asNumber(
    id,
    {
      think: "predict",
      concepts: ["out", "clean-out"],
      prompt: dice.pick([
        `You have ${drawn(cardsOf(hero))} on ${drawn(cardsOf(board))} and they turn over ${drawn(cardsOf(villain))}. How many cards put you in front on the next one?`,
        `Cards on their backs: ${drawn(cardsOf(hero))} for you, ${drawn(cardsOf(villain))} for them, ${drawn(cardsOf(board))} out there. How many outs do you have for the next card?`,
        `They show you ${drawn(cardsOf(villain))}. You're behind with ${drawn(cardsOf(hero))} on ${drawn(cardsOf(board))}. Count your outs for the ${board.length === 3 ? "turn" : "river"}.`,
      ]),
      hint: "Count by what you make, then take off any card you've counted twice and any that helps them more.",
      explain: `They have ${withArticle(theirs.label)}; you have ${withArticle(mine.label)}. Your outs: ${answerLine}.${
        dirtyWords.length > 0
          ? ` Not every card that gets you there is good: ${list(dirtyWords)}.`
          : ""
      }${alsoDead > 0 ? ` ${alsoDead} more ${alsoDead === 1 ? "improves" : "improve"} your hand and still ${alsoDead === 1 ? "loses" : "lose"}.` : ""}`,
      show: { hand: cardsOf(hero), villain: cardsOf(villain), board: cardsOf(board) },
      answer: total,
      unit: "outs",
      within: 0,
      apart: 1,
      traps: [
        {
          value: total + dirty.length,
          mistake: `${dirtyWords.length > 0 ? `Some of those are poisoned: ${list(dirtyWords)}` : ""}.`,
        },
        ...(doubled.length > 0
          ? [
              {
                value: total + doubled.length,
                mistake: "You counted the cards that make both the straight and the flush twice.",
              },
            ]
          : []),
        ...(bigOnly < total
          ? [
              {
                value: bigOnly,
                mistake: "You stopped at the big draw. Smaller improvements win here too.",
              },
            ]
          : []),
        {
          value: total + hopeful,
          mistake: `${hopeful} of those ${hopeful === 1 ? "improves" : "improve"} your hand and still ${hopeful === 1 ? "loses" : "lose"} to ${withArticle(theirs.label)}.`,
        },
      ],
    },
    dice,
    style,
  );
};

const OUT_NAMES: Record<number, string[]> = {
  2: ["a pocket pair hoping for a set"],
  4: ["a gutshot"],
  5: ["a pair looking for two pair or trips"],
  6: ["two overcards"],
  8: ["an open-ended straight draw", "a double gutshot"],
  9: ["a flush draw"],
  12: ["a flush draw and a gutshot"],
  15: ["a flush draw and an open-ender", "a flush draw and two overcards"],
};

/** Two cards and a board with exactly this many outs to a straight or a flush, when there are any. */
function dealDraw(dice: Dice, outs: number, size: number) {
  if (![4, 8, 9, 12, 15].includes(outs) || dice.chance(0.25)) return undefined;
  return dealUntil(dice, size, ({ hero, board }) => {
    const big = drawsOf(hero, board).filter(
      (draw) => draw.outs.length > 0 && draw.kind !== "overcards" && draw.kind !== "overcard",
    );
    if (new Set(big.flatMap((draw) => draw.outs)).size !== outs) return;
    if (hasSomething(madeHand(hero, board).kind)) return;
    return {
      show: { hand: cardsOf(hero), board: cardsOf(board) },
      say: `You have ${drawn(cardsOf(hero))} on ${drawn(cardsOf(board))}: ${list(big.map((draw) => withArticle(draw.label)))}, ${outs} outs`,
    };
  });
}

const outsToEquityDrill: Generator = (dice, level, id, style) => {
  if (level === 3) {
    // Put it next to a price: as often a call as a fold, and never too close to call.
    const good = dice.chance(0.5);
    for (;;) {
      const outs = dice.pick([4, 8, 9, 12, 15]);
      const pot = dice.amount(60, 260);
      const bet = dice.amount(10, 200);
      const has = outsToEquity(outs, 1);
      const need = potOdds(bet, pot + bet);
      if (has > need !== good) continue;
      if (Math.abs(has - need) < 0.04 || Math.abs(has - need) > 0.18) continue;
      const makes = evOfCall({ call: bet, pot: pot + bet, equity: has });
      const [yes, no] = ["Call: the price is right", "Fold: the price is wrong"];
      const sums = `${outs} outs is about ${pct(has)} with one card to come. The call needs ${bet} / ${pot + 2 * bet} = ${pct(need)}`;
      return asPick(
        id,
        {
          think: "choose",
          concepts: ["pot-odds", "out", "rule-of-2-and-4"],
          prompt: dice.pick([
            `Turn. ${money(pot)} in the pot and they're all in for ${money(bet)}. You have ${dice.pick(OUT_NAMES[outs] as string[])}: ${outs} clean outs. Call or fold?`,
            `You've got ${outs} clean outs and one card to come. They shove ${money(bet)} into ${money(pot)}. What do you do?`,
          ]),
          hint: "Outs times two, and a touch more. Then the price.",
          explain: `${sums}. Calling ${good ? "makes" : "loses"} about ${money(Math.max(1, Math.round(Math.abs(makes))))} on average.${
            good
              ? ""
              : " With money still behind it could be closer, because you'd win more when you get there. All in, there's nothing more to win."
          }`,
          answer: good ? yes : no,
          why: `${sums}.`,
          traps: [{ value: good ? no : yes, mistake: `${sums}.` }],
          order: [yes, no],
        },
        dice,
      );
    }
  }
  const cards = level === 1 ? 1 : 2;
  const outs = dice.pick(level === 1 ? [4, 6, 8, 9, 12, 15] : [2, 4, 5, 6, 8, 9, 12, 15]);
  const exact = outsToEquity(outs, cards);
  const quick = ruleOfTwoAndFour(outs, cards);
  const name = dice.pick(OUT_NAMES[outs] as string[]);
  const spot = dealDraw(dice, outs, cards === 1 ? 4 : 3);
  return asNumber(
    id,
    {
      think: "predict",
      concepts: ["rule-of-2-and-4", "out", "equity"],
      ...(spot ? { show: spot.show } : {}),
      prompt: spot
        ? cards === 1
          ? dice.pick([
              `${spot.say}. How often do you get there on the river?`,
              `${spot.say} and one card to come. Roughly what are the chances?`,
            ])
          : dice.pick([
              `${spot.say}, and you're all in, so you'll see both cards. How often do you get there?`,
              `${spot.say}. The money's in on the flop. What are the chances you've hit by the river?`,
            ])
        : cards === 1
          ? dice.pick([
              `You're on the turn with ${name}: ${outs} clean outs. How often do you get there on the river?`,
              `${outs} outs, one card to come. What's your equity, roughly?`,
              `One card left and ${outs} cards you want. What are the chances?`,
            ])
          : dice.pick([
              `You're all in on the flop with ${name}: ${outs} clean outs, two cards to come. How often do you get there?`,
              `${outs} outs on the flop and you'll see both cards. What's your equity, roughly?`,
            ]),
      hint:
        cards === 1
          ? "Two for every out, plus a little."
          : "Four for every out, less a bit once you're past eight.",
      explain:
        cards === 1
          ? `Exactly ${outs} / 46 = **${pct(exact)}**. The quick way: ${outs} × 2 = ${pct(quick)}, and it always comes out a touch low.`
          : `Exactly **${pct(exact)}**: one minus missing twice. The quick way: ${outs} × 4 = ${pct(quick)}${
              outs >= 12
                ? ", which runs high with this many outs, because it counts hitting twice as two wins"
                : ", close enough at the table"
            }. You only get both cards if you're all in or nobody bets the turn.`,
      answer: percent(exact),
      unit: "%",
      within: Math.min(level === 1 ? 2.5 : 4, Math.max(1.5, exact * 25)),
      apart: 4,
      traps: [
        cards === 1
          ? {
              value: percent(outsToEquity(outs, 2)),
              mistake:
                "That's with two cards to come. There's only one left, so it's twos, not fours.",
            }
          : {
              value: percent(outsToEquity(outs, 1)),
              mistake: "That's with one card to come. You're seeing two, so it's fours.",
            },
        { value: outs, mistake: "That's the number of outs, not the chance of hitting one." },
        {
          value: percent(quick),
          mistake: "Times four counts hitting on the turn and again on the river as two wins.",
        },
        {
          value: percent(exact * 1.5),
          mistake: "Too high: each out is worth about two points a card.",
        },
      ],
    },
    dice,
    style,
  );
};

/* ---------- Equity against a range ---------- */

const RANGES: { range: string; who: string; level: DrillLevel }[] = [
  { range: "QQ+, AK", who: "a nit who re-raised", level: 1 },
  { range: "TT+, AQs+, AKo", who: "a tight player who raised up front", level: 1 },
  { range: "88+, ATs+, KQs, AJo+", who: "a reg who opened from middle position", level: 2 },
  {
    range: "22-99, A9s-A2s, KTs+, QTs+, J9s+, T8s+, 98s, 87s, 76s",
    who: "someone who just called a raise",
    level: 2,
  },
  {
    range: "22+, A2s+, K8s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A9o+, KTo+, QJo",
    who: "a reg who opened the button",
    level: 3,
  },
  { range: TYPICAL_RANGE, who: "a rec who plays too many hands", level: 3 },
];

const equityGuessDrill: Generator = (dice, level, id, style) => {
  const setting = dice.pick(RANGES.filter((range) => range.level <= level));
  const { hero, board, ours, live, all } = dealUntil(
    dice,
    () => (level === 1 ? 4 : dice.chance(0.6) ? 3 : 4),
    ({ hero, board }) => {
      const ours = madeHand(hero, board);
      const strong = drawsOf(hero, board, ours).some(
        ({ kind }) => kind.includes("flush-draw") && !kind.startsWith("backdoor"),
      );
      // Something to think about: a real hand, or a real draw.
      if (!hasSomething(ours.kind) && !(level > 1 && strong)) return;
      const [hand, table] = [cardsOf(hero), cardsOf(board)];
      const live = liveCombos(setting.range, [...hand, ...table]);
      const all = equity({ hand, board: table, range: { combos: live } }).equity;
      // And an answer that isn't "always" or "never".
      return all > 0.1 && all < 0.9 ? { hero, board, ours, live, all } : undefined;
    },
  );
  const [hand, table] = [cardsOf(hero), cardsOf(board)];
  const score = scoreIds([...hero, ...board]);
  const ahead = live.filter(({ cards }) => scoreIds([...idsOf(cards), ...board]) < score);
  const behind = live.filter(({ cards }) => scoreIds([...idsOf(cards), ...board]) >= score);
  const total = countCombos({ combos: live });
  const beaten = countCombos({ combos: ahead });
  const against = (combos: typeof live) =>
    combos.length === 0 ? undefined : equity({ hand, board: table, range: { combos } }).equity;
  const vsAhead = against(ahead);
  const vsBehind = against(behind);
  const rest = tenth(total - beaten);
  const lines: string[] =
    vsAhead === undefined
      ? [
          `There are ${total} combos in that range on this board, and you beat none of them right now.`,
        ]
      : vsBehind === undefined
        ? [
            `There are ${total} combos in that range on this board, and you beat all of them right now.`,
          ]
        : [
            `There are ${total} combos in that range on this board, and you beat ${beaten} of them right now.`,
            `Against those you win about ${pct(vsAhead)}.`,
            `Against the other ${rest} it's ${pct(vsBehind)}.`,
          ];
  lines.push(`Put together: **${pct(all)}**.`);
  return asNumber(
    id,
    {
      think: "read",
      concepts: ["equity", "range"],
      prompt: dice.pick([
        `You have ${drawn(hand)} on ${drawn(table)}, against ${setting.who}: ${setting.range}. Roughly what's your equity?`,
        `${drawn(table)} on the ${street(table)}, and you're holding ${drawn(hand)}. Say they have ${setting.range}. How often do you win if it's all in now?`,
      ]),
      hint: "Split their range in two: hands you beat and hands that beat you. Then weigh them by how many combos are in each.",
      explain: lines.join(" "),
      show: { hand, board: table, range: setting.range },
      answer: percent(all),
      unit: "%",
      within: level === 1 ? 10 : 8,
      apart: 11,
      traps: [
        {
          value: percent(beaten / total),
          mistake: `That's how much of the range you beat this second. There ${table.length === 3 ? "are two cards" : "is a card"} to come, and it goes both ways.`,
        },
        ...(vsBehind === undefined || beaten === 0
          ? []
          : [
              {
                value: percent(vsBehind),
                mistake: `That's only against the hands that beat you (you have ${withArticle(ours.label)}). The rest of the range counts too.`,
              },
            ]),
        ...(vsAhead === undefined || beaten === total
          ? []
          : [
              {
                value: percent(vsAhead),
                mistake:
                  "That's only against the hands you beat. Some of that range is in front of you.",
              },
            ]),
      ],
    },
    dice,
    style,
  );
};

/* ---------- Combos ---------- */

/** The start of a sentence. */
const upper = (text: string) => `${text[0]?.toUpperCase()}${text.slice(1)}`;

/** How a hand's live combos are counted out loud. */
function countedOut(
  name: string,
  dead: readonly Card[],
  weight = 1,
): { count: number; say: string } {
  const [a, b] = [name[0] as string, name[1] as string];
  const left = (rank: string) => 4 - dead.filter((card) => card[0] === rank).length;
  const rank = (char: string) => rankOfId(cardId(`${char}s`));
  const count = countCombos(name, dead);
  const part =
    weight === 1 ? "" : `, at ${weight === 0.5 ? "half" : pct(weight)} is ${count * weight}`;
  const [m, n] = [left(a), left(b)];
  let say: string;
  if (a === b) {
    say = `${upper(ranksName(rank(a)))}: ${m} left, so ${count} ${count === 1 ? "combo" : "combos"}`;
  } else if (name.length === 2) {
    const some = (many: number, of: number) =>
      `${many} ${many === 1 ? rankName(of) : ranksName(of)}`;
    say = `${name}: ${some(m, rank(a))} × ${some(n, rank(b))} = ${count}`;
  } else if (name.endsWith("s")) {
    say = `${name}: ${count} ${count === 1 ? "suit" : "suits"} with both cards left, so ${count}`;
  } else {
    say = `${name}: ${m} × ${n} = ${m * n}, less ${m * n - count} suited, is ${count}`;
  }
  return { count: count * weight, say: say + part };
}

const combosDrill: Generator = (dice, level, id, style) => {
  const holdings =
    level === 1 ? ["AA", "KK", "QQ", "AK", "AQ", "KQ", "AKs", "AQs", "KQs", "AKo", "AQo"] : [];
  for (let tries = 0; ; tries++) {
    const hero = idsOf(dice.pick(DEALABLE).cards);
    const withBoard = level === 3 || dice.chance(0.6);
    const board = withBoard ? dealBoard(dice, 3, hero) : [];
    const [hand, table] = [cardsOf(hero), cardsOf(board)];
    const dead = [...hand, ...table];
    let parts: { name: string; weight: number }[];
    if (level === 1) parts = [{ name: dice.pick(holdings), weight: 1 }];
    else if (level === 2) {
      parts = dice
        .pick([
          ["AA", "KK", "QQ", "AK"],
          ["AA", "KK", "AK"],
          ["KK", "QQ", "JJ", "AQs"],
          ["AA", "KK", "AKs"],
          ["QQ", "JJ", "AQ"],
          ["AA", "AK", "KQs"],
        ])
        .map((name) => ({ name, weight: 1 }));
    } else {
      // Built from the board: the sets, the best pair, and sometimes only half of it.
      const ranks = [...new Set(board.map(rankOfId))].sort((a, b) => b - a);
      if (ranks.length < 3) continue;
      const [r1, r2, r3] = ranks.map(rankChar) as [string, string, string];
      const kicker = r1 === "A" ? "K" : "A";
      if (ranks.includes(rankOfId(cardId(`${kicker}s`)))) continue;
      const top = r1 === "A" ? `A${kicker}` : `${kicker}${r1}`;
      parts = [
        ...dice
          .pick([
            [r1 + r1, r2 + r2, r3 + r3],
            [r2 + r2, r3 + r3],
            [r1 + r1, r2 + r2, `${r1}${r2}s`],
          ])
          .map((name) => ({ name, weight: 1 })),
        { name: top, weight: dice.chance(0.4) ? 0.5 : 1 },
      ];
    }
    const counts = parts.map(({ name, weight }) => countedOut(name, dead, weight));
    const total = counts.reduce((sum, { count }) => sum + count, 0);
    const full = parts.reduce((sum, { name, weight }) => sum + countCombos(name) * weight, 0);
    const missed = full - total;
    // Something has to be blocked, or there's nothing to notice.
    if (tries < 5000 && (missed === 0 || total === 0 || !Number.isInteger(total))) continue;
    if (tries < 5000 && level > 1 && missed < 3) continue;
    const boardOnly = parts.reduce(
      (s, { name, weight }) => s + countCombos(name, table) * weight,
      0,
    );
    const handOnly = parts.reduce((s, { name, weight }) => s + countCombos(name, hand) * weight, 0);
    const text = parts.map(({ name, weight }) => (weight === 1 ? name : `${name} half the time`));
    const place = table.length === 0 ? "before the flop" : `on ${drawn(table)}`;
    const single = parts.length === 1;
    const range = parts
      .map(({ name, weight }) => (weight === 1 ? name : `${name}:${weight}`))
      .join(", ");
    const words = counts.map(({ say }) => say);
    const kind = parts[0] as { name: string };
    const confused: Trap[] = [];
    if (single && kind.name[0] !== kind.name[1]) {
      const both = countCombos(kind.name.slice(0, 2), dead);
      const suited = countCombos(`${kind.name.slice(0, 2)}s`, dead);
      if (kind.name.length === 3) {
        confused.push({
          value: both,
          mistake: "That's suited and offsuit together. The question is only about one.",
        });
        confused.push({
          value: kind.name.endsWith("s") ? both - suited : suited,
          mistake:
            "That's the other kind: suited hands come 4 ways, offsuit 12, before anything's blocked.",
        });
      } else
        confused.push({
          value: both - suited,
          mistake: "Without an s or an o it means both, so the suited ones count.",
        });
    }
    return asNumber(
      id,
      {
        think: "read",
        concepts: ["combo", "blocker"],
        prompt: dice.pick([
          `You hold ${drawn(hand)} ${place}. How many combos of ${list(text)} can they have?`,
          `Count it: ${list(text)}, ${place}, when you have ${drawn(hand)}. How many combos?`,
          ...(single
            ? []
            : [
                `You put them on ${list(text, "or")} ${place}. You have ${drawn(hand)}. How many combos is that?`,
              ]),
        ]),
        hint: "6 for a pair, 4 suited, 12 offsuit, 16 for both. Then take out the cards you can see.",
        explain: `${words.length === 1 ? (words[0] as string) : words.map((word) => `\n- ${word}`).join("")}${
          words.length === 1 ? "." : `\n\nThat's **${total}**.`
        } Before anything was blocked it was ${full}, so the cards you can see took out ${missed}.`,
        show: { hand, ...(table.length > 0 ? { board: table } : {}), range },
        answer: total,
        unit: "combos",
        within: level === 3 ? 1 : 0,
        apart: 1,
        traps: [
          {
            value: full,
            mistake:
              "That's from a full deck. Some of those cards are in your hand or on the board.",
          },
          { value: boardOnly, mistake: "You took out the board and forgot your own two cards." },
          { value: handOnly, mistake: "You took out your own cards and forgot the board's." },
          ...confused,
        ],
      },
      dice,
      style,
    );
  }
};

/* ---------- Stacks ---------- */

const sprDrill: Generator = (dice, level, id, style) => {
  const concepts = ["spr", "effective-stack"];
  const say = (value: number) => `${tenth(value)}`;
  if (level === 1) {
    const pot = dice.pick([20, 30, 40, 50, 60, 80, 100]);
    const ratio = dice.pick([1, 1.5, 2, 3, 4, 5, 6, 8, 10]);
    const behind = pot * ratio;
    const more = behind + dice.amount(40, 300, 20);
    const youShort = dice.chance(0.5);
    const [you, them] = youShort ? [behind, more] : [more, behind];
    const answer = spr(behind, pot);
    return asNumber(
      id,
      {
        think: "goal",
        concepts,
        prompt: dice.pick([
          `The flop comes with ${money(pot)} in the pot. You have ${money(you)} behind and they have ${money(them)}. What's the stack-to-pot ratio?`,
          `${money(pot)} pot, ${money(you)} in front of you, ${money(them)} in front of them. What's the SPR?`,
        ]),
        hint: "The smaller stack is the only one that matters.",
        explain: `Only ${money(behind)} can go in, because that's all ${youShort ? "you have" : "they have"}. ${behind} / ${pot} = **${say(answer)}**.`,
        answer: tenth(answer),
        unit: "",
        within: 0.3,
        apart: 0.4,
        traps: [
          {
            value: more / pot,
            mistake: "That uses the bigger stack. You can't win or lose more than the smaller one.",
          },
          {
            value: (behind * 2) / pot,
            mistake: "One stack, not both. The ratio is what each of you can still put in.",
          },
          {
            value: pot / behind,
            mistake: "That's the pot over the stack. Turn it round.",
          },
        ],
      },
      dice,
      style,
    );
  }
  const big = dice.chance(0.5);
  const [sb, bb] = big ? [2, 5] : [1, 2];
  const stack = big ? dice.amount(400, 1000, 100) : dice.amount(160, 400, 40);
  const open = big ? dice.pick([15, 20, 25]) : dice.pick([8, 10, 12]);
  const threeBet = level === 3 && dice.chance(0.6);
  const paid = threeBet ? open * 3 + (big ? 5 : 0) : open;
  const callers = threeBet ? 1 : dice.pick(level === 2 ? [1, 1, 2] : [1, 2]);
  // Nobody in the blinds plays, so both are dead money.
  const pot = paid * (callers + 1) + sb + bb;
  const behind = stack - paid;
  const flop = spr(behind, pot);
  const line = threeBet
    ? `The hijack makes it ${money(open)}, you re-raise to ${money(paid)} on the button, the blinds fold and the hijack calls.`
    : `You raise to ${money(open)} from the hijack, ${callers === 1 ? "the button calls" : "the cutoff and the button call"} and both blinds fold.`;
  const start = `$${sb}/$${bb}, everyone with ${money(stack)}. ${line}`;
  const potWords = `The pot is ${callers + 1} × ${money(paid)} plus ${money(sb + bb)} from the blinds, ${money(pot)}. You each have ${money(stack)} - ${money(paid)} = ${money(behind)} left.`;
  if (level === 3) {
    const share = dice.pick([0.5, 1 / 3, 2 / 3]);
    const bet = Math.round((pot * share) / 5) * 5;
    if (bet > 0 && bet < behind) {
      const turnPot = pot + 2 * bet;
      const left = behind - bet;
      const words = `${potWords} A ${money(bet)} bet and a call makes it ${money(turnPot)} with ${money(left)} behind: ${left} / ${turnPot} = **${say(left / turnPot)}**.`;
      if (left / turnPot >= 0.3) {
        return asNumber(
          id,
          {
            think: "goal",
            concepts,
            prompt: `${start} You bet ${money(bet)} on the flop and get called${callers > 1 ? " in one spot" : ""}. What's the SPR going to the turn?`,
            hint: "Do it in two steps: the flop pot and what's behind, then add a bet and a call to one and take the bet off the other.",
            explain: `${words} On the flop it was ${say(flop)}: one bet and a call shrinks it fast, because the pot grows by two bets while each stack loses one.`,
            answer: tenth(left / turnPot),
            unit: "",
            within: 0.3,
            apart: 0.4,
            traps: [
              {
                value: flop,
                mistake: "That's the SPR on the flop. The bet and the call moved both numbers.",
              },
              {
                value: left / (pot + bet),
                mistake: "Their call goes in the pot as well as your bet.",
              },
              { value: behind / turnPot, mistake: "The flop bet came out of your stack too." },
              {
                value: stack / turnPot,
                mistake: "That's the stack you sat down with, not what's left.",
              },
            ],
          },
          dice,
          style,
        );
      }
    }
  }
  return asNumber(
    id,
    {
      think: "goal",
      concepts,
      prompt: `${start} What's the SPR on the flop?`,
      hint: "Add up the pot, blinds included. Then what's left in front of you, not what you started with.",
      explain: `${potWords} ${behind} / ${pot} = **${say(flop)}**.`,
      answer: tenth(flop),
      unit: "",
      within: Math.max(0.3, tenth(flop * 0.06)),
      apart: Math.max(0.4, flop * 0.1),
      traps: [
        {
          value: behind / paid,
          mistake:
            "That's the stack over one player's money. Everyone who called is in the pot too.",
        },
        {
          value: stack / bb,
          mistake: "That's how deep you are in big blinds. SPR is against the pot.",
        },
        { value: behind / (pot + paid), mistake: "One call too many in the pot." },
        { value: (behind * 2) / pot, mistake: "One stack, not both." },
      ],
    },
    dice,
    style,
  );
};

const geometricDrill: Generator = (dice, level, id, style) => {
  const streets = level === 1 ? 2 : 3;
  let pot: number;
  let stack: number;
  if (level < 3) {
    const share = dice.pick(level === 1 ? [0.5, 1, 0.75, 0.25] : [0.5, 1, 0.75, 1 / 3]);
    pot = dice.pick(
      share === 0.5 || share === 1
        ? [20, 30, 40, 50, 60]
        : share === 1 / 3
          ? [27, 54]
          : [32, 64, 80],
    );
    stack = Math.round((pot * ((1 + 2 * share) ** streets - 1)) / 2);
  } else {
    pot = dice.amount(20, 90);
    stack = Math.round((pot * (2.5 + dice.below(120) / 10)) / 10) * 10;
  }
  const plan = sizeForStacksIn(pot, stack, streets);
  const share = percent(plan.share);
  const names = streets === 2 ? ["turn", "river"] : ["flop", "turn", "river"];
  const steps = plan.bets.map(
    (bet, i) =>
      `${i ? names[i] : upper(names[0] as string)}: ${money(Math.round(bet))} into ${money(Math.round(plan.pots[i] as number))}`,
  );
  const linear = stack / pot / streets;
  return asNumber(
    id,
    {
      think: "goal",
      concepts: ["geometric", "spr", "commitment"],
      prompt: dice.pick([
        `${money(pot)} in the pot, ${money(stack)} behind, ${streets} streets to bet. You want it all in by the river with the same share of the pot each time, called every time. What share?`,
        `You have a hand worth stacks on the ${names[0]}: ${money(stack)} behind and ${money(pot)} in the middle. What size, bet on ${streets === 2 ? "both streets" : "all three streets"}, gets the last of it in on the river? Give it as a percent of the pot.`,
      ]),
      hint: `Guess a size and walk it: each called bet adds two bets to the pot. ${streets === 2 ? "Pot, then pot, needs four times the pot behind." : "Three pot-sized bets need thirteen times the pot behind."}`,
      explain: `**About ${pct(plan.share)} of the pot.** ${steps.join("; ")}. The bets grow because every call makes the next pot bigger, so a modest share gets a lot of money in.`,
      answer: share,
      unit: "%",
      within: level === 3 ? 10 : 6,
      apart: 12,
      traps: [
        {
          value: percent(linear),
          mistake: `That splits the money evenly, ${money(Math.round(stack / streets))} a street. The pot grows, so the same share of it is more each time.`,
        },
        {
          value: percent((stack / pot + 1) ** (1 / streets) - 1),
          mistake: "You grew the pot by your bet and forgot their call. Each street adds two bets.",
        },
        { value: percent(plan.share / 2), mistake: "You'd have a lot left on the river." },
        { value: percent(plan.share * 1.6), mistake: "You'd be all in a street early." },
      ],
    },
    dice,
    style,
  );
};

/* ---------- Boards ---------- */

function whyThisWet(texture: BoardTexture): string {
  const suitCount = Math.max(
    ...["s", "h", "d", "c"].map((suit) => texture.board.filter((card) => card[1] === suit).length),
  );
  const suited = texture.board.find(
    (card) => texture.board.filter((other) => other[1] === card[1]).length === suitCount,
  ) as Card;
  const suit = SUIT_NAMES[suited[1] as string];
  const flushes =
    suitCount >= 3
      ? `three ${suit}, so a flush is already possible and anyone with a big one is drawing`
      : suitCount === 2
        ? `two ${suit}, so flush draws are out there`
        : "three suits, so no flush draw yet";
  const names = texture.straightsPossible.map((name) => `${name[0]}-${name[1]}`);
  const straights =
    names.length > 0
      ? `${list(names)} already ${names.length === 1 ? "makes" : "make"} a straight`
      : texture.connected === "semi-connected"
        ? "open-ended straight draws are possible"
        : "the ranks are too far apart for an open-ended draw";
  const paired =
    texture.paired === "unpaired" ? "" : " It's paired as well, which leaves fewer ways to hit it.";
  return `${flushes[0]?.toUpperCase()}${flushes.slice(1)}; ${straights}.${paired}`;
}

/** What the next card can do: bigger cards still to come, or none. */
function whatComes({ highCard, dynamicLabel }: BoardTexture): string {
  const over =
    highCard === 14
      ? "Nothing can come over the ace."
      : highCard === 13
        ? "Only an ace comes over the king."
        : `Anything above ${oneOf(highCard)} goes over the pairs people have now.`;
  if (dynamicLabel === "dynamic") return `${over} Lots of next cards change who's winning.`;
  if (dynamicLabel === "static") return `${over} Whoever's ahead now mostly stays ahead.`;
  return `${over} Some next cards change things, plenty don't.`;
}

/** `wet` is a cheap first look, so the full reading is only done on a few flops. */
function flopWhere(
  dice: Dice,
  fits: (texture: BoardTexture) => boolean,
  wet: (wetness: number) => boolean = () => true,
): BoardTexture {
  for (let i = 0; i < 3000; i++) {
    const board = dealBoard(dice, 3, []);
    if (!wet(wetnessOf(board))) continue;
    const texture = boardTexture(cardsOf(board));
    if (fits(texture)) return texture;
  }
  throw new Error("No board fits this drill");
}

const boardTextureDrill: Generator = (dice, level, id) => {
  if (level === 1) {
    const want = dice.pick(["dry", "medium", "wet"] as const);
    // Clear cases only: the borderlines are a matter of taste.
    const texture = flopWhere(
      dice,
      ({ paired }) => paired === "unpaired" || want !== "medium",
      (wetness) => {
        if (want === "dry") return wetness <= 0.16;
        return want === "wet" ? wetness >= 0.75 : wetness >= 0.36 && wetness <= 0.5;
      },
    );
    const words = { dry: "Dry", medium: "In between", wet: "Wet" };
    const why = whyThisWet(texture);
    return asPick(
      id,
      {
        think: "read",
        concepts: ["board-texture", "wet", "dry"],
        prompt: dice.pick([
          `The flop is ${drawn(texture.board)}. How wet is it?`,
          `${drawn(texture.board)}. Dry, wet or in between?`,
          `They deal ${drawn(texture.board)}. What kind of board is that?`,
        ]),
        hint: "Ask how many hands are drawing to something, or have it already. Suits first, then ranks.",
        explain: `**${words[want]}.** ${why}`,
        show: { board: texture.board },
        answer: words[want],
        why,
        traps: (["dry", "medium", "wet"] as const)
          .filter((other) => other !== want)
          .map((other) => ({ value: words[other], mistake: why })),
        order: ["Dry", "In between", "Wet"],
      },
      dice,
    );
  }
  if (level === 2) {
    const ask = dice.pick(["wettest", "driest", "changes"] as const);
    const value = (texture: BoardTexture) =>
      ask === "changes" ? texture.dynamic : ask === "wettest" ? texture.wetness : -texture.wetness;
    for (;;) {
      const boards = [1, 2, 3, 4].map(() => dealBoard(dice, 3, []));
      if (ask !== "changes") {
        // A cheap look first: is one of them clearly the wettest (or driest)?
        const wet = boards.map(wetnessOf).sort((a, b) => (ask === "wettest" ? b - a : a - b));
        if (Math.abs((wet[0] as number) - (wet[1] as number)) < 0.2) continue;
      }
      const flops = boards
        .map((board) => boardTexture(cardsOf(board)))
        .sort((a, b) => value(b) - value(a));
      // Three of a suit is wet in its own way; ranking it against the others starts arguments.
      if (flops.some(({ paired, suits }) => paired === "trips" || suits === "monotone")) continue;
      const [best, next] = flops as [BoardTexture, BoardTexture];
      if (value(best) - value(next) < 0.2) continue;
      const label = (texture: BoardTexture) => drawn(texture.board);
      const about = (texture: BoardTexture) =>
        ask === "changes" ? `${whyThisWet(texture)} ${whatComes(texture)}` : whyThisWet(texture);
      return asPick(
        id,
        {
          think: "read",
          concepts: [
            "board-texture",
            ...(ask === "changes" ? ["static", "dynamic"] : ["wet", "dry"]),
          ],
          prompt:
            ask === "changes"
              ? dice.pick([
                  "On which of these flops is the next card most likely to change who's ahead?",
                  "Four flops. Which one is the most dynamic?",
                ])
              : dice.pick([
                  `Four flops. Which is the ${ask}?`,
                  `Which of these flops has the ${ask === "wettest" ? "most" : "fewest"} draws and straights in it?`,
                ]),
          hint: "Suits first, then how close the ranks are, then whether bigger cards can still come.",
          explain: `${label(best)}. ${about(best)}`,
          answer: label(best),
          why: about(best),
          traps: flops
            .slice(1)
            .map((texture) => ({ value: label(texture), mistake: about(texture) })),
        },
        dice,
      );
    }
  }
  // Which turn card moves it most?
  for (;;) {
    const texture = flopWhere(dice, ({ paired, suits, dynamic }) => {
      return paired === "unpaired" && suits !== "monotone" && dynamic > 0.25;
    });
    const cards = cardsThatChange(texture.board);
    const most = dice.chance(0.6);
    const best = dice.pick(
      cards.filter((c) =>
        most ? c.change >= 0.6 : c.change <= 0.12 && c.why.includes("changes little"),
      ),
    );
    const rest = dice
      .mix(cards.filter((c) => (most ? c.change <= 0.3 : c.change >= 0.4)))
      .filter((c, i, all) => all.findIndex((other) => other.card[0] === c.card[0]) === i)
      .slice(0, 3);
    if (!best || rest.length < 3) continue;
    const words = (change: (typeof cards)[number]) => {
      const text = list(change.why);
      return `${text[0]?.toUpperCase()}${text.slice(1)}.`;
    };
    return asPick(
      id,
      {
        think: "predict",
        concepts: ["dynamic", "scare-card", "runout"],
        prompt: most
          ? dice.pick([
              `The flop is ${drawn(texture.board)}. Which turn card shakes things up the most?`,
              `${drawn(texture.board)} on the flop. Which of these turns changes who has the best hands?`,
            ])
          : dice.pick([
              `The flop is ${drawn(texture.board)}. Which turn card changes the least?`,
              `${drawn(texture.board)} on the flop. Which of these turns is the brick?`,
            ]),
        hint: "Think of the best hands in a normal range. Which card pushes them down, or makes new ones?",
        explain: `The ${drawn([best.card])}. ${words(best)} ${
          most
            ? "The hands that were best on the flop drop a long way."
            : "The hands that were best on the flop are still the best."
        }`,
        show: { board: texture.board },
        answer: drawn([best.card]),
        why: words(best),
        traps: rest.map((change) => ({ value: drawn([change.card]), mistake: words(change) })),
      },
      dice,
    );
  }
};

/* ---------- Naming hands ---------- */

const PLAIN: Partial<Record<MadeKind, string>> = {
  "top-pair": "top pair",
  "second-pair": "second pair",
  "third-pair": "bottom pair",
  overpair: "an overpair",
  "middle-pocket-pair": "a pocket pair under the top card",
  "under-pair": "a pocket pair under the whole board",
  "top-set": "a set",
  trips: "trips",
  "two-pair": "two pair",
  straight: "a straight",
  flush: "a flush",
};

/** What people call it by mistake, worst first. */
function misreads(made: Made, hero: Ids, board: readonly number[]): Trap[] {
  const pocket = rankOfId(hero[0]) === rankOfId(hero[1]);
  const pairs = [...new Set(board.map(rankOfId))].filter(
    (rank) => board.filter((id) => rankOfId(id) === rank).length === 2,
  );
  const traps: Trap[] = [];
  const add = (value: string, mistake: string) => traps.push({ value, mistake });
  if (made.kind.endsWith("-set")) {
    add(
      `trip ${ranksName(made.rank)}`,
      "It's a set when the pair is in your hand: nobody can see it coming. Trips is one card of yours and two on the board.",
    );
    if (made.kind !== "top-set")
      add(
        `top set, ${ranksName(made.rank)}`,
        "There's a higher card on the board, and a bigger set to go with it.",
      );
  }
  if (made.kind === "trips") {
    add(
      `a set of ${ranksName(made.rank)}`,
      "Two of them are on the board, so it's trips. Anyone with the last one has them too, and your kicker matters.",
    );
    add(
      `two pair, ${ranksName(made.rank)} up`,
      "Count them: two on the board and one in your hand is three.",
    );
  }
  if (hasSomething(made.kind) && made.category === "two-pair" && made.kind !== "two-pair") {
    const shared = pairs[0] as number;
    add(
      `two pair, ${ranksName(Math.max(made.rank, shared))} and ${ranksName(Math.min(made.rank, shared))}`,
      `True at showdown, but the ${ranksName(shared)} are on the board and everyone has them. What's yours is the ${ranksName(made.rank)}.`,
    );
  }
  if (made.kind.startsWith("board-") || made.kind === "plays-board") {
    add(
      "a pair of your own",
      "Neither of your cards pairs anything. Everyone at the table has what's on the board.",
    );
    add("top pair", "The pair is on the board. You brought nothing to it but a kicker.");
  }
  if (made.kind === "flush")
    add("the nut flush", "A higher card of the suit is still out there, and someone can have it.");
  if (made.kind === "nut-flush")
    add("the second-nut flush", "Nobody can hold a higher card of that suit than yours.");
  if (
    made.kicker !== undefined &&
    ["top-pair", "second-pair"].includes(made.kind) &&
    !made.label.includes("top kicker")
  ) {
    add(
      made.label.replace(/,.*$/, ", top kicker"),
      `Your other card is ${oneOf(made.kicker)}. A better one is possible.`,
    );
  }
  if (made.kind === "middle-pocket-pair" || made.kind === "under-pair") {
    add(
      `overpair, pocket ${ranksName(made.rank)}`,
      "An overpair beats every card on the board. There's a bigger one out there.",
    );
  }
  const filler: MadeKind[] = pocket
    ? ["overpair", "middle-pocket-pair", "under-pair", "top-set"]
    : [
        "top-pair",
        "second-pair",
        "third-pair",
        "two-pair",
        "trips",
        "overpair",
        "straight",
        "flush",
      ];
  for (const kind of filler) {
    if (kind === made.kind || (kind === "top-set" && made.kind.endsWith("-set"))) continue;
    if (kind === "trips" && made.kind.includes("trips")) continue;
    if (kind === "flush" && made.kind.includes("flush")) continue;
    if (kind === "overpair" && traps.some(({ value }) => `${value}`.startsWith("overpair")))
      continue;
    add(PLAIN[kind] as string, `Look again: ${made.label}.`);
  }
  return traps;
}

const nameHandDrill: Generator = (dice, level, id) => {
  if (level === 3) {
    // What's the best hand possible?
    for (;;) {
      const board = dealBoard(dice, dice.pick([3, 4, 5]), []);
      const table = cardsOf(board);
      const { label } = boardTexture(table).nuts;
      const left = [...Array(52).keys()].filter((card) => !board.includes(card));
      const seen = new Map<string, { score: number; hand: Ids }>();
      for (const a of left) {
        for (const b of left) {
          if (b >= a) break;
          const score = scoreIds([a, b, ...board]);
          const made = madeHand([a, b], board);
          if (!hasSomething(made.kind)) continue;
          const name = made.kind === "nut-flush" || made.kind === "flush" ? "flush" : made.kind;
          const known = seen.get(name);
          if (!known || known.score < score) seen.set(name, { score, hand: [a, b] });
        }
      }
      const ranked = [...seen.values()].sort((x, y) => y.score - x.score);
      const best = ranked[0];
      const wrong = ranked
        .slice(1)
        .filter(({ score }) => score < (best?.score ?? 0))
        .slice(0, 3);
      if (!best || wrong.length < 3) continue;
      const say = (hand: Ids) => `${drawn(cardsOf(hand))}, ${madeHand(hand, board).label}`;
      return asPick(
        id,
        {
          think: "read",
          concepts: ["nuts", "board-texture"],
          prompt: dice.pick([
            `The board is ${drawn(table)}. Which of these is the nuts?`,
            `${drawn(table)} on the ${street(table)}. What's the best hand anyone can have?`,
          ]),
          hint: "Go down the list: straight flush, quads, full house (only if the board's paired), flush (three of a suit), straight.",
          explain: `${say(best.hand)}. ${
            /flush|straight|full|quad/.test(label)
              ? "Always check the suits, the pairs and the gaps before you call a set the nuts."
              : "No three of a suit, no pair and no straight, so the top set is as good as it gets."
          }`,
          show: { board: table },
          answer: say(best.hand),
          why: "Nothing beats it here.",
          traps: wrong.map(({ hand }) => ({
            value: say(hand),
            mistake: `Strong, but ${withArticle(label)} beats it.`,
          })),
        },
        dice,
      );
    }
  }
  const { hero, board, made } = dealUntil(
    dice,
    () => (level === 1 ? 3 : dice.pick([3, 4, 5])),
    ({ hero, board }) => {
      const made = madeHand(hero, board);
      const paired = new Set(board.map(rankOfId)).size < board.length;
      if (level === 1)
        return paired || !hasSomething(made.kind) ? undefined : { hero, board, made };
      const tricky =
        (paired && made.category === "two-pair") ||
        made.kind === "trips" ||
        made.counterfeited ||
        made.kind.startsWith("board-") ||
        (made.kind.includes("flush") && made.holeCardsUsed === 1) ||
        (made.kind.endsWith("-set") && made.kind !== "top-set");
      // Turns down most of the commonest one, so the rest get a turn.
      if (made.kind === "board-pair-only" && !dice.chance(0.25)) return undefined;
      return tricky ? { hero, board, made } : undefined;
    },
  );
  const showdown = plainName(scoreIds([...hero, ...board]));
  const board5 = cardsOf(board);
  return asPick(
    id,
    {
      think: "read",
      concepts: [
        "hand-category",
        ...(made.kind === "trips" ? ["trips"] : []),
        ...(made.kind.endsWith("-set") ? ["set"] : []),
        ...(made.kicker ? ["kicker"] : []),
      ],
      prompt: dice.pick([
        `You have ${drawn(cardsOf(hero))} on ${drawn(board5)}. What have you got?`,
        `${drawn(board5)} on the ${street(board5)} and you're holding ${drawn(cardsOf(hero))}. What would you call that?`,
      ]),
      hint: "What do your two cards add to what everyone can see?",
      explain: `**${made.label[0]?.toUpperCase()}${made.label.slice(1)}.** At showdown it plays as ${showdown}.${
        made.counterfeited
          ? " The board's own pairs are bigger, so one of yours no longer counts."
          : ""
      }`,
      show: { hand: cardsOf(hero), board: board5 },
      answer: made.label,
      why: `It plays as ${showdown}.`,
      traps: misreads(made, hero, board),
    },
    dice,
  );
};

const whosAheadDrill: Generator = (dice, level, id) => {
  if (level === 3) {
    // Ahead now, or a favourite to win?
    const found = dealUntil(dice, 3, (deal) => {
      const { hero, villain, board } = deal;
      const draw = (hand: Ids) =>
        drawsOf(hand, board).filter(
          ({ kind }) => /flush-draw|open|double/.test(kind) && !kind.startsWith("backdoor"),
        );
      const [mine, theirs] = [draw(hero), draw(villain)];
      if (mine.length > 0 === theirs.length > 0) return;
      const now = scoreIds([...hero, ...board]) - scoreIds([...villain, ...board]);
      // The one drawing is behind.
      if (now === 0 || now > 0 === mine.length > 0) return;
      const { equity: share } = equity({
        hand: cardsOf(hero),
        range: comboKey(cardsOf(villain)),
        board: cardsOf(board),
      });
      if (Math.min(Math.abs(share - 0.55), Math.abs(share - 0.45)) < 0.015) return;
      const close = share > 0.45 && share < 0.55;
      // A favourite that's behind is the interesting one; let the plain ones through less often.
      if (close ? !dice.chance(0.4) : share > 0.5 === now > 0 && !dice.chance(0.4)) return;
      return { ...deal, share, now };
    });
    const { hero, villain, board, share, now } = found;
    const [you, even, them] = [
      "You, by a good margin",
      "Close to a coin flip",
      "Them, by a good margin",
    ];
    const answer = share >= 0.55 ? you : share <= 0.45 ? them : even;
    const [mine, theirs] = [madeHand(hero, board), madeHand(villain, board)];
    const drawer = now > 0 ? villain : hero;
    const draws = drawsOf(drawer, board).filter(
      ({ kind, outs }) => outs.length > 0 && kind !== "overcard",
    );
    const outs = new Set(
      draws.flatMap((d) => d.outs).filter((card) => !cardsOf([...hero, ...villain]).includes(card)),
    );
    const why = `${now > 0 ? "You're" : "They're"} ahead right now, with ${withArticle((now > 0 ? mine : theirs).label)}. ${now > 0 ? "They have" : "You have"} ${list(draws.map((d) => (d.kind === "overcards" ? d.label : withArticle(d.label))))}, up to ${outs.size} cards to hit and two chances to hit them. Your equity is ${pct(share)}.`;
    return asPick(
      id,
      {
        think: "predict",
        concepts: ["equity", "combo-draw", "out"],
        prompt: dice.pick([
          `All in on the flop. You have ${drawn(cardsOf(hero))}, they have ${drawn(cardsOf(villain))}, the board is ${drawn(cardsOf(board))}. Who wins more often?`,
          `${drawn(cardsOf(board))}, and the money's in: your ${drawn(cardsOf(hero))} against ${drawn(cardsOf(villain))}. Who's the favourite?`,
        ]),
        hint: "Being ahead now isn't the same as being the favourite. Count the outs and there are two cards to come.",
        explain: why,
        show: { hand: cardsOf(hero), villain: cardsOf(villain), board: cardsOf(board) },
        answer,
        why,
        traps: [you, even, them]
          .filter((label) => label !== answer)
          .map((value) => ({ value, mistake: why })),
        order: [you, even, them],
      },
      dice,
    );
  }
  const { hero, villain, board, difference } = dealUntil(
    dice,
    () => (level === 1 ? 3 : dice.pick([4, 5, 5])),
    (deal) => {
      const [a, b] = [madeHand(deal.hero, deal.board), madeHand(deal.villain, deal.board)];
      const difference =
        scoreIds([...deal.hero, ...deal.board]) - scoreIds([...deal.villain, ...deal.board]);
      const found = { ...deal, difference };
      if (level === 1) {
        return hasSomething(a.kind) && hasSomething(b.kind) && difference !== 0 ? found : undefined;
      }
      // Close ones: the same kind of hand, a split, or a pair of someone's that stopped counting.
      const tricky =
        a.counterfeited || b.counterfeited || difference === 0 || a.category === b.category;
      if (!tricky || (!hasSomething(a.kind) && !hasSomething(b.kind) && difference !== 0))
        return undefined;
      // Splits are rare, and worth meeting more often than they come up.
      return difference !== 0 && !dice.chance(0.4) ? undefined : found;
    },
  );
  const [mine, theirs] = [madeHand(hero, board), madeHand(villain, board)];
  const name = (hand: Ids) => plainName(scoreIds([...hand, ...board]));
  const [a, b] = [name(hero), name(villain)];
  const river = board.length === 5;
  const labels = ["You", "Them", river ? "Split pot" : "Dead level"];
  const answer = labels[difference > 0 ? 0 : difference < 0 ? 1 : 2] as string;
  const ending =
    difference === 0
      ? `Both of you ${river ? "play" : "have"} the same five: ${a}.`
      : a === b
        ? `Both have ${a}, so it comes down to the next card along, and ${difference > 0 ? "yours is" : "theirs is"} higher.`
        : `That's ${a} for you and ${b} for them.`;
  const why = `You: ${mine.label}. Them: ${theirs.label}. ${ending}`;
  return asPick(
    id,
    {
      think: "read",
      concepts: ["showdown", "kicker"],
      prompt: river
        ? dice.pick([
            `The board is ${drawn(cardsOf(board))}. You have ${drawn(cardsOf(hero))}, they have ${drawn(cardsOf(villain))}. Who wins?`,
            `Showdown on ${drawn(cardsOf(board))}: your ${drawn(cardsOf(hero))}, their ${drawn(cardsOf(villain))}. Who gets the pot?`,
          ])
        : dice.pick([
            `${drawn(cardsOf(board))} on the ${street(board)}. You have ${drawn(cardsOf(hero))}, they have ${drawn(cardsOf(villain))}. Who's ahead right now?`,
            `Your ${drawn(cardsOf(hero))} against ${drawn(cardsOf(villain))} on ${drawn(cardsOf(board))}. Who's in front?`,
          ]),
      hint: "Build each best five, card by card. The board belongs to both of you.",
      explain: why,
      show: { hand: cardsOf(hero), villain: cardsOf(villain), board: cardsOf(board) },
      answer,
      why,
      traps: labels.filter((label) => label !== answer).map((value) => ({ value, mistake: why })),
      order: labels,
    },
    dice,
  );
};

/* ---------- The door ---------- */

const GENERATORS: Record<DrillKind, Generator> = {
  "pot-odds": potOddsDrill,
  "folds-needed": foldsNeededDrill,
  outs: outsDrill,
  "outs-to-equity": outsToEquityDrill,
  "equity-guess": equityGuessDrill,
  "count-combos": combosDrill,
  spr: sprDrill,
  "board-texture": boardTextureDrill,
  "name-hand": nameHandDrill,
  "whos-ahead": whosAheadDrill,
  "geometric-sizing": geometricDrill,
};

/** One drill. The same kind, level, seed and style always give the same one. */
export function generateDrill(kind: DrillKind, options: DrillOptions): MathDrill {
  const { seed, level = 1, style } = options;
  const dice = new Dice(seedFor(kind, level, seed));
  const built = GENERATORS[kind](dice, level, `math.${kind}.${level}.${seed}`, style);
  return { kind, level, seed, ...built };
}

/** A run of drills: the kinds take turns in a mixed order, so none comes twice in a row. */
export function generateDrills(
  options: DrillOptions & { count: number; kinds?: readonly DrillKind[] },
): MathDrill[] {
  const { count, seed, level, style } = options;
  const kinds = options.kinds?.length ? options.kinds : DRILL_KINDS.map(({ kind }) => kind);
  const dice = new Dice(seed >>> 0);
  const drills: MathDrill[] = [];
  let round: DrillKind[] = [];
  while (drills.length < count) {
    if (round.length === 0) {
      round = dice.mix(kinds);
      if (round.length > 1 && round[0] === drills.at(-1)?.kind)
        round.push(round.shift() as DrillKind);
    }
    const kind = round.shift() as DrillKind;
    drills.push(
      generateDrill(kind, {
        seed: dice.below(0x7fffffff),
        ...(level ? { level } : {}),
        ...(style ? { style } : {}),
      }),
    );
  }
  return drills;
}
