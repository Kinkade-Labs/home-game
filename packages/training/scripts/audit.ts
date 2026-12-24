/**
 * The facts behind the words. For every question it prints the hand as it stood: what you hold, your
 * draws and outs, what the board allows, who's still to act, the price; then every hand the words
 * name, and how it stands against yours. `check.ts` proves the numbers in the data; this is for a
 * person to hold the prose against. Lines marked `!!` are claims that look wrong. It reads English
 * badly, so each is a question, not a verdict. From packages/training:
 *
 *   bun scripts/audit.ts bank                       the drill bank (or bank.limped, or one drill's id)
 *   bun scripts/audit.ts bet-sizing                 a module, a lesson, or "all" for every lesson
 *   bun scripts/audit.ts all --flags                only the lines that look wrong
 */

import { BANK } from "../src/content/bank";
import { stopOf } from "../src/content/check";
import type { DrillItem, Module, Question } from "../src/content/types";
import {
  boardTexture,
  comboKey,
  equity,
  type HandReading,
  handScore,
  liveCombos,
  outsAgainst,
  readHand,
} from "../src/poker";
import {
  actAmounts,
  money,
  type PlayedSpot,
  type Position,
  playSpot,
  prettyCards,
  type SpotAt,
  sizeSteps,
} from "../src/spot";
import { load, type Place, placesIn } from "./load";

const RANK_WORDS: Record<string, string> = {
  ace: "A",
  king: "K",
  queen: "Q",
  jack: "J",
  ten: "T",
  nine: "9",
  eight: "8",
  seven: "7",
  six: "6",
  five: "5",
  four: "4",
  three: "3",
  deuce: "2",
  two: "2",
};
const COUNTS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
};
const ORDER = "23456789TJQKA";
const WORD = "ace|king|queen|jack|ten|nine|eight|seven|six|five|four|three|deuce|two";
const PAIRED = new RegExp(`\\b(${WORD})-(${WORD})\\b( suited| offsuit)?`, "gi");
const PLURAL =
  /\b(aces|kings|queens|jacks|tens|nines|eights|sevens|sixes|fives|fours|threes|deuces|twos)\b/gi;
const NOTATION = /(?<![A-Za-z0-9$♠♥♦♣])([AKQJT2-9])-?([AKQJT2-9])([so])?(?![A-Za-z0-9%])/g;
const EXACT = /\[([AKQJT2-9][shdc]) ([AKQJT2-9][shdc])\]/g;

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
const pct = (share: number) => `${(share * 100).toFixed(1)}%`;

/** "ace-king", "AK", "[Ac Kd]", "sevens": the hands a text names, as notation or exact cards. */
export function handsNamed(text: string): string[] {
  const found = new Set<string>();
  const cell = (a: string, b: string, suit = "") => {
    const [hi, lo] = ORDER.indexOf(a) >= ORDER.indexOf(b) ? [a, b] : [b, a];
    if (hi && lo) found.add(hi === lo ? hi + lo : hi + lo + suit);
  };
  for (const m of text.matchAll(EXACT)) found.add(`${m[1]}${m[2]}`);
  for (const m of text.matchAll(PAIRED)) {
    const suit = m[3]?.trim() === "suited" ? "s" : m[3] ? "o" : "";
    cell(
      RANK_WORDS[(m[1] ?? "").toLowerCase()] ?? "",
      RANK_WORDS[(m[2] ?? "").toLowerCase()] ?? "",
      suit,
    );
  }
  for (const m of text.matchAll(PLURAL)) {
    const word = (m[1] ?? "").toLowerCase();
    const rank = RANK_WORDS[word === "sixes" ? "six" : word.replace(/s$/, "")];
    if (rank) found.add(rank + rank);
  }
  for (const m of text.matchAll(NOTATION)) {
    // "22 of them" and "$99" are numbers; "10" never matches.
    if (
      /^[2-9]$/.test(m[1] ?? "") &&
      /^[2-9]$/.test(m[2] ?? "") &&
      !m[3] &&
      !/\b(pocket|and|or|,)/.test(text)
    )
      continue;
    cell(m[1] ?? "", m[2] ?? "", m[3] ?? "");
  }
  return [...found];
}

/** The hands a notation can still be here, by what they've made, against yours. */
function standing(name: string, p: PlayedSpot): string {
  const dead = [...p.heroCards, ...p.board];
  let live: ReturnType<typeof liveCombos>;
  try {
    live = liveCombos(name, dead);
  } catch {
    const cards = name.match(/../g) ?? [];
    if (cards.some((c) => dead.includes(c as (typeof dead)[number])))
      return `${name}: can't exist here`;
    live = [{ cards: cards as never, weight: 1 }];
  }
  if (!live.length) return `${name}: none left`;
  if (!p.board.length) {
    if (name.length === 4) return name;
    const e = equity({ hand: p.heroCards, range: name, samples: 6000 });
    return `${name} ×${live.length}: you have ${pct(e.equity)}`;
  }
  const mine = handScore([...p.heroCards, ...p.board]);
  const groups = new Map<string, { n: number; share: number }>();
  for (const { cards } of live) {
    const hand = readHand(cards, p.board);
    const theirs = handScore([...cards, ...p.board]);
    const rel = theirs > mine ? "BEATS you" : theirs === mine ? "ties" : "behind";
    const key = `${rel}: ${hand.summary}`;
    const was = groups.get(key) ?? { n: 0, share: 0 };
    was.n++;
    if (p.board.length < 5 && was.n <= 2) {
      const o = p.board.length === 4 ? outsAgainst(p.heroCards, cards, p.board) : null;
      was.share = o ? o.wins.length : 0;
    }
    groups.set(key, was);
  }
  const parts = [...groups]
    .sort((a, b) => b[1].n - a[1].n)
    .slice(0, 6)
    .map(([key, g]) => `${g.n} ${key}${p.board.length === 4 ? ` (${g.share}/44)` : ""}`);
  return `${name} ×${live.length}: ${parts.join(" | ")}`;
}

/** Live, with chips, who can still answer if you call (or check) now. */
export function stillToAct(p: PlayedSpot): Position[] {
  const acts = p.frames.flatMap((f) => (f.act && f.street === p.street ? [f.act] : []));
  let answered = new Set<Position>();
  for (const { verb, position } of acts) {
    if (verb === "straddle") continue;
    if (verb === "bet" || verb === "raise" || verb === "allin") answered = new Set([position]);
    else answered.add(position);
  }
  return p.live.filter(
    (seat) => seat !== p.spot.hero && (p.stacks[seat] ?? 0) > 0 && !answered.has(seat),
  );
}

function facts(p: PlayedSpot): string[] {
  const { spot } = p;
  const who = Object.entries(spot.villains)
    .map(
      ([seat, v]) =>
        `${seat} ${v.type}${v.stack ? ` $${v.stack}` : ""}${v.tendencies ? ` ${v.tendencies.join(",")}` : ""}${v.notes ? ` "${v.notes}"` : ""}`,
    )
    .join("; ");
  const out = [
    `${spot.players ?? 6}-handed ${(spot.blinds ?? [1, 2]).join("/")} $${spot.stack ?? 200}${spot.bombPot ? ` bomb ${spot.bombPot}` : ""} · you ${spot.hero} ${prettyCards(p.heroCards)} · ${who}`,
    ...p.history.map(
      (s) => `  ${s.street} ${s.cards.length ? prettyCards(s.cards) : ""} ${s.lines.join(" · ")}`,
    ),
  ];
  const behind = p.live.map((s) => `${s === spot.hero ? "you" : s} ${money(p.stacks[s] ?? 0)}`);
  const wait = stillToAct(p);
  out.push(
    `  pot ${money(p.pot)}${p.toCall ? `, ${money(p.toCall)} to call = ${pct(p.price ?? 0)}` : ""} · behind ${behind.join(", ")} · ${p.heroToAct ? `after you: ${wait.length ? wait.join(", ") : "nobody"}` : p.closed ? "street over" : `${p.toAct} to act`}`,
  );
  if (p.board.length) {
    const r = readHand(p.heroCards, p.board);
    const t = boardTexture(p.board);
    const draws = r.draws.map((d) => `${d.label}${d.outs.length ? ` (${d.outs.length})` : ""}`);
    const groups = r.outGroups.map((g) => `${g.cards.length} ${g.makes}`);
    out.push(
      `  HAVE ${r.made.label}${r.isNuts ? " = NUTS" : ""} · draws ${draws.join(", ") || "none"}${groups.length ? ` · improves ${groups.join(", ")}` : ""}`,
      `  BOARD ${prettyCards(p.board)} ${t.summary}; straights now ${t.straightsPossible.join(",") || "none"}; nuts ${t.nuts.label} ${t.nuts.hands[0] ? prettyCards(t.nuts.hands[0]) : ""}`,
    );
  }
  return out;
}

const sentencesOf = (text: string) => oneLine(text).split(/(?<=[.!?;])\s+/);

/** What "your top pair" has to be when it's said about the hand on the table. */
const MADE: [words: string, kinds: string[]][] = [
  ["top two pair|two pair|bottom two", ["two-pair"]],
  ["top pair", ["top-pair"]],
  ["second pair|middle pair", ["second-pair", "middle-pocket-pair"]],
  ["third pair", ["third-pair"]],
  ["bottom pair", ["low-pair", "third-pair", "second-pair"]],
  ["overpair", ["overpair"]],
  ["trips", ["trips"]],
  ["set", ["top-set", "middle-set", "bottom-set"]],
  ["straight", ["straight", "straight-flush"]],
  ["flush", ["flush", "nut-flush", "straight-flush"]],
  ["full house", ["full-house"]],
];
const HAVE =
  "you've got|you have|you hold|you're holding|your|you flopped|you've flopped|you've made";
const SAYS_MADE = MADE.map(([words, kinds]) => ({
  words: new RegExp(`\\b(?:${HAVE}) (?:a |an |the |only |just )?(${words})\\b(?! draw)`),
  kinds,
}));
const SUITS = { hearts: "h", spades: "s", diamonds: "d", clubs: "c" } as const;
/** Somebody else's hand, another day's, or one that hasn't come yet. */
const NOT_NOW =
  /\b(if|when|once|unless|with|without|had|were|was|would|could|make it|say|before|after|until|imagine|against|no)\b/;

type Reads = (hand: HandReading) => boolean;
const drawsLike =
  (kind: RegExp): Reads =>
  (hand) =>
    hand.draws.some((d) => kind.test(d.kind));
const CLAIMED: [words: RegExp, what: string, has: Reads][] = [
  [
    /\b(got there|is there|are there|already there|ha(?:s|ve|d) a straight|made a straight|is a straight)\b/,
    "a straight or better",
    (hand) => ["straight", "flush", "straight-flush"].some((k) => hand.made.kind.includes(k)),
  ],
  [/\bgutshots?\b/, "a gutshot", drawsLike(/gutshot|open-ender/)],
  [/\bopen-end(?:ed|ers?)\b/, "an open-ender", drawsLike(/open-ender|double-gutshot/)],
  [/\bflush draws?\b/, "a flush draw", drawsLike(/^(nut-)?flush-draw/)],
];

/** Claims in a text that don't match the table. English is slippery: a person decides. */
export function flags(text: string, p: PlayedSpot): string[] {
  const out: string[] = [];
  const dead = [...p.heroCards, ...p.board];
  const r = p.board.length ? readHand(p.heroCards, p.board) : null;
  const kinds = r?.draws.map((d) => d.kind) ?? [];
  const drawing = p.board.length === 3 || p.board.length === 4;
  const suits = r ? boardTexture(p.board).suits : null;
  const mineScore = r ? handScore(dead) : 0;
  for (const s of sentencesOf(text)) {
    const low = s.toLowerCase();
    const flag = (why: string) => out.push(`!! ${why}: "${s}"`);
    const mine = /\b(you|your|you're|you've)\b/.test(low);
    const theirs =
      /\b(they|their|he|his|she|her|them|him|somebody|someone|anyone|anybody|people|opponents?)\b/.test(
        low,
      );
    const now = mine && !theirs && !NOT_NOW.test(low);

    // What you have, and what you're drawing to.
    if (r && drawing && now) {
      const flushy = kinds.some((k) => k.endsWith("flush-draw")) || r.made.kind.includes("flush");
      if (/\bflush draw\b/.test(low) && !flushy) flag("you have no flush draw");
      const straighty = kinds.some((k) => /open-ender|gutshot|straight-draw/.test(k));
      if (
        /\b(open-ender|open-ended|straight draw|gutshot)\b/.test(low) &&
        !straighty &&
        r.made.kind !== "straight"
      )
        flag("you have no straight draw");
    }
    if (r && now) {
      const said = SAYS_MADE.find(({ words }) => words.test(low));
      if (said && !said.kinds.includes(r.made.kind)) flag(`you have ${r.made.label}`);
      if (/\byou(?: have|'ve got| hold) the nuts\b/.test(low) && !r.isNuts) flag("not the nuts");
    }

    // Outs and suits, counted.
    if (r && drawing && mine) {
      const total = (groups: typeof r.outGroups) =>
        groups.reduce((sum, g) => sum + g.cards.length, 0);
      const counted = new Set([
        r.outs.length,
        ...r.draws.map((d) => d.outs.length),
        ...r.outGroups.map((g) => g.cards.length),
        total(r.outGroups),
        total(r.outGroups.filter((g) => g.makes === "quads" || g.makes === "full-house")),
      ]);
      for (const m of low.matchAll(/\b(\d+|[a-z]+) outs\b/g)) {
        const n = COUNTS[m[1] ?? ""] ?? Number(m[1]);
        if (!Number.isFinite(n) || counted.has(n)) continue;
        const real = [...counted].filter(Boolean).sort((a, b) => a - b);
        flag(`${n} outs? counted ${real.join("/") || "none"}`);
      }
      for (const m of low.matchAll(/\b(\w+) (hearts|spades|diamonds|clubs)\b/g)) {
        const n = COUNTS[m[1] ?? ""];
        const suit = SUITS[m[2] as keyof typeof SUITS];
        const left = 13 - dead.filter((c) => c[1] === suit).length;
        // Against a made flush, two more of them are gone.
        if (n !== undefined && n >= 5 && n !== left && n !== left - 2)
          flag(`${n} ${m[2]}? ${left} unseen`);
      }
    }
    const arrived = low.match(/\b(hearts|spades|diamonds|clubs) (?:just )?(?:got there|came in)\b/);
    if (r && arrived) {
      const suit = SUITS[arrived[1] as keyof typeof SUITS];
      if (p.board.filter((c) => c[1] === suit).length < 3) flag(`no flush in ${arrived[1]} here`);
    }
    if (p.board.length === 3 && !NOT_NOW.test(low)) {
      const said = low.match(/\b(rainbow|two-tone)\b/)?.[1];
      if (said && said !== suits) flag(`the flop is ${suits}`);
    }

    // Who's left, and the money.
    if (
      p.heroToAct &&
      p.toCall > 0 &&
      !/\bheads-up\b/.test(low) &&
      /\b(last to act|you close|closes? the action|closing the action|nobody (?:left )?(?:to act |to come )?behind|nobody left to act|nobody can raise)\b/.test(
        low,
      )
    ) {
      const wait = stillToAct(p);
      if (wait.length) flag(`${wait.join(", ")} can still act`);
    }
    if (p.heroToAct && p.price !== null) {
      const said = low.match(/(\d+)% needed|\byou need (?:about |only |just )?(\d+)%/);
      const n = Number(said?.[1] ?? said?.[2]);
      if (said && Math.abs(n - p.price * 100) > 1.01) flag(`${n}%? the price is ${pct(p.price)}`);
    }
    for (const m of s.matchAll(/\$(\d+(?:\.\d+)?) (?:in the middle|in there|out there)/g)) {
      if (p.heroToAct && Math.abs(Number(m[1]) - p.pot) > 1)
        flag(`$${m[1]}? the pot is ${money(p.pot)}`);
    }

    // What a named hand is said to have made, or to be drawing to.
    for (const clause of r ? s.split(/[,;:.]| but /) : []) {
      const c = clause.toLowerCase();
      if (NOT_NOW.test(c)) continue;
      const says = CLAIMED.find(([words]) => words.test(c));
      if (!says) continue;
      for (const name of handsNamed(clause.replace(PLURAL, ""))) {
        if (name.length === 4 || name[0] === name[1]) continue;
        const live = liveCombos(name, dead);
        if (live.length && !live.some((x) => says[2](readHand(x.cards, p.board))))
          flag(`${name} hasn't got ${says[1]}`);
      }
    }

    // Hands named beside "beats you" and "you beat".
    for (const clause of r ? s.split(/[,;:.]| but | and /) : []) {
      const c = clause.toLowerCase();
      const ahead =
        /\b(beats? you|ahead of you|(?:has|have|had) you beat|you're behind|you lose to|loses to)\b/.test(
          c,
        );
      const behind = /\b(you beat|you're ahead of|you are ahead of|worse hands like)\b/.test(c);
      if (ahead === behind) continue;
      // "Nines" is as often one card as a pair of them.
      const words = clause.replace(PLURAL, (word, _rank, at: number) =>
        /(pocket|set of) $/i.test(clause.slice(0, at)) ? word : "",
      );
      for (const name of handsNamed(words)) {
        if (name.length === 4) continue;
        const live = liveCombos(name, dead);
        const over = live.filter((x) => handScore([...x.cards, ...p.board]) > mineScore).length;
        if (!live.length) flag(`${name} can't be there`);
        else if (ahead && over === 0) flag(`${name} doesn't beat you`);
        else if (behind && over === live.length) flag(`${name} beats you`);
      }
    }
    for (const m of s.matchAll(EXACT)) {
      const cards = [m[1], m[2]] as string[];
      if (comboKey(cards.join(" ")) === comboKey(p.heroCards)) continue;
      const onBoard = cards.filter((c) => p.board.some((b) => b === c)).length;
      if (onBoard === 1) flag(`[${cards.join(" ")}] has a card from the board`);
      if (theirs && !onBoard && cards.some((c) => p.heroCards.some((h) => h === c)))
        flag(`[${cards.join(" ")}] has one of your cards`);
    }
  }
  return out;
}

/** A sort into "beats you" and "you beat it": is each hand in the right one? */
export function sortFlags(q: Question, p: PlayedSpot): string[] {
  if (q.kind !== "sort" || !p.board.length) return [];
  const dead = [...p.heroCards, ...p.board];
  const mine = handScore(dead);
  const means = (id: string) => {
    const label = q.buckets.find((b) => b.id === id)?.label.toLowerCase() ?? "";
    if (/^(it )?beats (you|me)|has you beat|calls, beats you|^better(,| hands)/.test(label))
      return "ahead";
    if (/^you beat|^worse(,| hands)|you were winning/.test(label)) return "behind";
    return null;
  };
  return q.items.flatMap((item) => {
    if (!item.hands) return [];
    const said = [item.in].flat().map(means);
    if (said.length !== 1 || !said[0]) return [];
    const live = liveCombos(item.hands, dead);
    const over = live.filter((x) => handScore([...x.cards, ...p.board]) > mine).length;
    const wrong = said[0] === "ahead" ? live.length - over : over;
    return wrong > live.length / 4
      ? [`!! ${wrong} of ${live.length} aren't: "${item.label}" sorted as ${said[0]}`]
      : [];
  });
}

const MARK = { best: "BEST ", fine: "FINE ", wrong: "WRONG" };

/** Every text in a question, each with its label. */
function textsOf(
  q: Question,
  p: PlayedSpot | null,
): { head: string; text: string; judge: string }[] {
  const out = [{ head: `Q ${q.id} (${q.kind}/${q.think})`, text: q.prompt, judge: q.prompt }];
  const add = (head: string, text = "", judge = text) => out.push({ head, text, judge });
  if (q.hint) add("hint", q.hint);
  if (q.kind === "act") {
    const amounts = p?.heroToAct ? actAmounts(p, q) : [];
    for (const [i, o] of q.options.entries()) {
      const a = amounts[i];
      add(`${MARK[o.verdict]} ${a?.label ?? o.act}${a?.size ? ` (${a.size})` : ""}`, o.why);
    }
  } else if (q.kind === "choice")
    for (const o of q.options)
      add(
        MARK[o.verdict],
        `<${o.label}> ${o.why}`,
        `${o.verdict === "wrong" ? "" : o.label}. ${o.why}`,
      );
  else if (q.kind === "pick")
    for (const o of q.options)
      add(
        o.right ? "RIGHT" : "NO   ",
        `<${o.label}> ${o.why ?? ""}`,
        `${o.right ? o.label : ""}. ${o.why ?? ""}`,
      );
  else if (q.kind === "size") {
    const steps = p?.heroToAct ? sizeSteps(p, q) : [];
    for (const [i, b] of q.bands.entries()) {
      const mine = steps.filter((s) => s.band === i).map((s) => s.amount);
      add(
        `${MARK[b.verdict]} to ${b.upTo}: ${mine.length ? `$${mine[0]}-${mine.at(-1)}` : "no bet"}`,
        b.why,
      );
    }
  } else if (q.kind === "sort")
    for (const i of q.items) {
      const dead = p ? [...p.heroCards, ...p.board] : [];
      const n = i.hands ? liveCombos(i.hands, dead).reduce((sum, c) => sum + c.weight, 0) : null;
      add(
        `→ ${[i.in].flat().join("/")}${n === null ? "" : ` ${n}x`}`,
        `<${i.label}>${i.hands ? ` {${i.hands}}` : ""} ${i.why ?? ""}`,
      );
    }
  else if (q.kind === "number") add(`ANSWER ${q.answer}${q.unit} ±${q.within}`);
  else if (q.kind === "range") add(`must ${q.must} · not ${q.not} · dead ${q.dead ?? ""}`);
  else if (q.kind === "say") {
    for (const t of q.points) add("point", t);
    add("model", q.model);
  }
  add("explain", q.explain);
  return out;
}

interface Asked {
  path: string;
  words: { head: string; text: string }[];
  table?: SpotAt;
  questions: Question[];
}

/** What a set's items ask, in order, with the words round them. */
function askedIn(path: string, d: DrillItem): Asked[] {
  const w = d.whatIf;
  return [
    ...(d.questions.length ? [{ path, words: [], table: d.table, questions: d.questions }] : []),
    ...(w
      ? [
          {
            path: `${path} start`,
            words: [{ head: "title", text: w.title }],
            table: w.start.table,
            questions: [w.start.question],
          },
          ...w.twists.map((t, i) => ({
            path: `${path} twist ${t.id} (${t.next ? "next street" : t.changes}, from ${t.from})`,
            words: [
              { head: "say", text: t.say },
              { head: "shift", text: t.shift },
              ...(i === w.twists.length - 1 ? [{ head: "lesson", text: w.lesson }] : []),
            ],
            table: t.table,
            questions: [t.question],
          })),
        ]
      : []),
  ];
}

function lessonAsked(module: Module, only: string): Asked[] {
  return placesIn(module)
    .filter((p: Place) => only === "all" || module.id === only || p.lesson?.id === only)
    .map((p) => {
      const step = p.path.match(/ step (\d+)$/);
      const blocks = step ? (p.lesson?.steps[Number(step[1]) - 1]?.blocks ?? []) : [];
      const words = blocks.flatMap((b) => {
        if (b.kind === "text") return [{ head: "text", text: b.text }];
        if (b.kind === "callout") return [{ head: b.tone, text: `${b.title}. ${b.text}` }];
        if (b.kind === "thinking") return b.lines.map((l) => ({ head: l.think, text: l.text }));
        return "note" in b && b.note ? [{ head: b.kind, text: b.note }] : [];
      });
      return { path: p.path, words, table: p.table, questions: p.questions };
    });
}

function print(asked: Asked, flagsOnly: boolean): number {
  const out: string[] = [];
  let found = 0;
  let last = "";
  const part = (head: string, text: string, judge: string, p: PlayedSpot | null) => {
    if (!flagsOnly) out.push(`  ${head}: ${oneLine(text)}`);
    for (const f of p ? flags(judge, p) : []) {
      found++;
      out.push(`    ${flagsOnly ? `[${head}] ` : ""}${f}`);
    }
  };
  const played = (at?: SpotAt) => (at ? playSpot(at) : null);
  const names = (texts: string[], p: PlayedSpot | null) => {
    if (!p || flagsOnly) return;
    const all = new Set(texts.flatMap(handsNamed));
    for (const name of all) out.push(`    · ${standing(name, p)}`);
  };
  const draw = (p: PlayedSpot | null) => {
    if (!p || flagsOnly) return;
    const lines = facts(p);
    const key = lines.join("\n");
    if (key !== last) out.push(...lines);
    last = key;
  };
  if (asked.words.length) {
    const p = played(asked.table);
    draw(p);
    for (const w of asked.words) part(w.head, w.text, w.text, p);
    if (!asked.questions.length)
      names(
        asked.words.map((w) => w.text),
        p,
      );
  }
  for (const [i, q] of asked.questions.entries()) {
    const p = played(stopOf(q, asked.table));
    draw(p);
    const texts = textsOf(q, p);
    for (const t of texts) part(t.head, t.text, t.judge, p);
    for (const f of p ? sortFlags(q, p) : []) {
      found++;
      out.push(`    ${f}`);
    }
    names([...texts.map((t) => t.text), ...(i === 0 ? asked.words.map((w) => w.text) : [])], p);
  }
  if (out.length) console.log(`\n=== ${asked.path}\n${out.join("\n")}`);
  return found;
}

async function main() {
  const args = process.argv.slice(2);
  const flagsOnly = args.includes("--flags");
  const only = args.find((a) => !a.startsWith("--"));
  if (!only) {
    console.error('Give "bank", a bank set or drill, a module, a lesson, or "all".');
    process.exit(2);
  }
  const bank = BANK.flatMap((set) =>
    set.drills
      .filter((d) => only === "bank" || only === `bank.${set.id}` || only === d.id)
      .flatMap((d) => askedIn(`${set.id} / ${d.id}`, d)),
  );
  const asked = bank.length ? bank : (await load()).modules.flatMap((m) => lessonAsked(m, only));
  if (!asked.length) {
    console.error(`Nothing is called "${only}".`);
    process.exit(2);
  }
  let found = 0;
  for (const a of asked) {
    try {
      found += print(a, flagsOnly);
    } catch (error) {
      console.log(`\n=== ${a.path}\n  DOESN'T WORK: ${(error as Error).message}`);
    }
  }
  console.log(`\n${asked.length} places, ${found} to look at`);
}

if (import.meta.main) await main();
