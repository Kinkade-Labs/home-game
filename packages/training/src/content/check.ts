/**
 * Proves the curriculum: every spot deals at the real table, every option is a legal move, every
 * sum adds up, every combo count is live, every what-if changes one thing. Errors stop the tests;
 * warnings are for a person to read. `bun scripts/check.ts` runs it.
 */
import { cards as parseCards } from "@home-game/dealer";
import { liveCombos, parseRange } from "../poker";
import {
  type ActAmount,
  actAmounts,
  carriesOn,
  heroOptions,
  money,
  nextProblem,
  type PlayedSpot,
  playSpot,
  type Spot,
  type SpotAt,
  type SpotPoint,
  sizeSteps,
  sizeToAmount,
  twistProblem,
  whyIllegal,
} from "../spot";
import { sumsTo } from "./sum";
import type {
  Block,
  DrillItem,
  GlossaryEntry,
  Lesson,
  Module,
  Question,
  Step,
  Verdict,
  WhatIf,
} from "./types";

export interface Problem {
  severity: "error" | "warn";
  /** "bet-sizing.elastic step 3 question q2" */
  path: string;
  message: string;
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DOTTED = /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)+$/;

/** The app's repository is public: words about where an idea came from don't belong in it. */
const SOURCES = /\b(videos?|transcripts?)\b/i;

/**
 * Coaches' names, which don't either: kept as hashes (FNV-1a of the name in lower case), so this
 * list doesn't publish what it's for keeping out.
 */
const NAMES = new Set([0xdee410e9, 0xc1300071, 0xff897e60, 0xe3b4f7a2]);

function hashOf(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
  }
  return hash;
}

/** The first of those names in the text, as one word or two. */
function coachIn(text: string): string | null {
  const found = text.toLowerCase().match(/[a-z]+/g) ?? [];
  return (
    found.flatMap((w, i) => [w, `${w} ${found[i + 1] ?? ""}`]).find((w) => NAMES.has(hashOf(w))) ??
    null
  );
}

/**
 * Terms not chased for a link: ordinary words, where only a person can tell what was meant, and
 * the ones anybody at a home game already knows.
 */
const KNOWN = new Set(
  (
    "wet dry static dynamic linear merged balance line float position read deep out set air hero " +
    "commitment leak brick table-image tilt showdown blinds bluff limp heads-up kicker trips " +
    "straddle nuts flush-draw slowplay villain node stab barrel draw tell flat tendency baseline " +
    "trapper side-pot dead-money run-it-twice bomb-pot bounty match-the-stack inducing"
  ).split(" "),
);

/** What each tool on the page opens with. Money in dollars; cards and ranges in the usual notation. */
export const TOOL_PRESETS: Record<
  Extract<Block, { kind: "tool" }>["tool"],
  { needs: string[]; may: string[] }
> = {
  odds: { needs: ["pot", "bet"], may: [] },
  equity: { needs: ["hand", "range"], may: ["board"] },
  outs: { needs: ["hand", "board"], may: ["villain"] },
  spr: { needs: ["stack", "pot"], may: ["streets"] },
  combos: { needs: ["range"], may: ["dead"] },
};

/** Words too common to give anything away. */
const PLAIN = new Set(
  (
    "about above after again against another around before being below better between bigger " +
    "could doing either facing flops hands having hero's might other others people player players " +
    "really should small smaller still street table their there these they're thing think those " +
    "through turns under until villain what's where which while whole would you're you've your " +
    "check checks checking calls calling raise raises raising folds folding river preflop bets betting " +
    "chips dollars money pairs cards board"
  ).split(" "),
);

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const plainText = (text: string) =>
  text
    .replace(/\{([a-z0-9-]+)(?:\|([^}]*))?\}/g, (_, id: string, shown?: string) => shown ?? id)
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[*#]/g, "");

interface Told {
  path: string;
  text: string;
}

export class Checker {
  readonly problems: Problem[] = [];
  /** By every id, other words' included. */
  readonly terms: Map<string, GlossaryEntry>;
  readonly spots = new Map<string, { json: string; path: string }>();
  readonly played = new Map<string, PlayedSpot | null>();
  /** Everything a lesson says, in order, for the term check. */
  told: Told[] = [];

  constructor(
    readonly modules: Module[],
    readonly glossary: GlossaryEntry[],
  ) {
    this.terms = new Map(
      glossary.flatMap((e) => [e.id, ...(e.aka ?? []).map((a) => a.id)].map((id) => [id, e])),
    );
  }

  error(path: string, message: string) {
    this.problems.push({ severity: "error", path, message });
  }

  warn(path: string, message: string) {
    this.problems.push({ severity: "warn", path, message });
  }

  unique(path: string, what: string, ids: string[]) {
    for (const [i, id] of ids.entries()) {
      if (!SLUG.test(id)) {
        this.error(path, `${what} id "${id}" should be lower-case words joined by dashes`);
      }
      if (ids.indexOf(id) !== i) this.error(path, `two ${what}s are called "${id}"`);
    }
  }

  // --- Words ---------------------------------------------------------------------------------

  /** One piece of text: its cards, its terms, and what a person should look at again. */
  text(path: string, text: string | undefined, what = "", needed = false) {
    const at = what ? `${path} ${what}` : path;
    if (!text?.trim()) {
      if (needed) this.error(at, "is empty");
      return;
    }
    this.told.push({ path: at, text });
    this.banned(at, text);
    for (const [whole, inside = ""] of text.matchAll(/\[([^\]]*)\]/g)) {
      try {
        const found = parseCards(inside);
        if (!found.length) throw new Error("no cards");
        if (new Set(found).size < found.length) this.error(at, `${whole} has a card twice`);
      } catch {
        this.error(at, `${whole} isn't cards: brackets are for cards, like [Ah] or [Jd Td]`);
      }
    }
    for (const [whole, inside = ""] of text.matchAll(/\{([^}]*)\}/g)) {
      const [id = "", shown] = inside.split("|");
      if (!this.terms.has(id)) this.error(at, `${whole}: "${id}" isn't in the glossary`);
      if (shown !== undefined && !shown.trim()) this.error(at, `${whole} shows nothing`);
    }
    const bare = text.replace(/\{[^}]*\}/g, "").replace(/\[[^\]]*\]/g, "");
    if (/[{}[\]]/.test(bare)) this.error(at, "a bracket is never closed");
    for (const para of text.split(/\n\s*\n/)) {
      const count = words(para);
      if (count > 90) {
        this.warn(at, `a ${count}-word paragraph ("${para.trim().slice(0, 40)}…"): split it`);
      }
    }
    const sure = [...new Set(text.toLowerCase().match(/\b(always|never|every)\b/g) ?? [])];
    if (sure.length) this.warn(at, `says ${sure.join(" and ")}: look for a counterexample`);
    if (/\bin this lesson\b/i.test(text)) this.warn(at, `"in this lesson": just say the thing`);
    if (/\p{Extended_Pictographic}/u.test(text.replace(/[♠♥♦♣]/g, ""))) this.warn(at, "no emoji");
  }

  banned(path: string, text: string) {
    const word = text.match(SOURCES)?.[0];
    if (word) this.error(path, `"${word}" is about a source: this repository is public`);
    const name = coachIn(text);
    if (name) this.error(path, `"${name}" is a coach's name: this repository is public`);
  }

  concepts(path: string, ids: string[], what: string) {
    for (const id of ids) {
      const entry = this.terms.get(id);
      if (!entry) this.error(path, `${what} "${id}" isn't in the glossary`);
      // Progress is kept by the one id, or somebody's reps on one idea would count as two.
      else if (entry.id !== id) {
        this.error(path, `${what} "${id}" is another word for "${entry.id}": use that id here`);
      }
    }
  }

  // --- Spots ---------------------------------------------------------------------------------

  /**
   * Questions asked in turn about one table: each one's own stop (`at`), going forward. Returns
   * where the last of them leaves it.
   */
  inTurn(path: string, questions: Question[], table: SpotAt | undefined): SpotAt | undefined {
    let last: SpotAt | undefined;
    for (const q of questions) {
      const here = stopOf(q, table);
      if (q.at && !table) {
        this.error(`${path} question ${q.id}`, "stops at a point in the hand, but has no table");
      }
      if (here && last && orderOf(here) < orderOf(last)) {
        this.error(
          `${path} question ${q.id}`,
          `stops at ${pointText(here)}, before the question it follows (${pointText(last)}): a hand only goes forward`,
        );
      }
      last = here ?? last;
    }
    return last ?? table;
  }

  /** The table a question is asked at: its own stop, when it has one. */
  tableFor(path: string, q: Question, table: SpotAt | undefined, whole: PlayedSpot | null) {
    const here = stopOf(q, table);
    return q.at && here ? this.spot(path, here) : whole;
  }

  /** Takes note of a spot's id without dealing it: another module's. */
  name(path: string, spot: Spot) {
    if (!this.spots.has(spot.id)) this.spots.set(spot.id, { json: canonical(spot), path });
  }

  /** Deals it once; the same id must always be the same spot. */
  spot(path: string, table: SpotAt): PlayedSpot | null {
    const { spot } = table;
    if (!DOTTED.test(spot.id)) {
      this.error(path, `spot id "${spot.id}" should look like "bet-sizing.jt-top-pair"`);
    }
    const json = canonical(spot);
    const known = this.spots.get(spot.id);
    if (!known) {
      this.spots.set(spot.id, { json, path });
      for (const [seat, v] of Object.entries(spot.villains)) {
        if (v.notes) this.banned(`${path} ${seat} notes`, v.notes);
      }
    } else if (known.json !== json) {
      this.error(
        path,
        `spot "${spot.id}" is a different spot in ${known.path}: give it its own id`,
      );
    }
    const key = `${json}@${table.at?.street ?? ""}${table.at?.acts ?? ""}`;
    const before = this.played.get(key);
    if (before) return before;
    // A spot that doesn't deal is said everywhere it's used: each place needs it.
    try {
      const played = playSpot(table);
      this.played.set(key, played);
      return played;
    } catch (error) {
      this.error(path, `the spot doesn't deal: ${(error as Error).message}`);
      return null;
    }
  }

  /** Cards taken out of a count: written as cards, none twice, none on the block's own board. */
  dead(path: string, text: string | undefined, board = ""): string[] {
    if (!text?.trim()) return [];
    try {
      const dead = parseCards(text);
      const all = [...dead, ...parseCards(board)];
      if (new Set(all).size < all.length) {
        this.error(path, `dead "${text}" has a card twice, or one that's on the board`);
      }
      return dead;
    } catch (error) {
      this.error(path, `dead "${text}": ${(error as Error).message}`);
      return [];
    }
  }

  range(path: string, what: string, notation: string, dead: string[] = []): Set<string> {
    try {
      parseRange(notation);
      return new Set(liveCombos(notation, dead).map((c) => [...c.cards].sort().join("")));
    } catch (error) {
      this.error(path, `${what} "${notation}": ${(error as Error).message}`);
      return new Set();
    }
  }

  board(path: string, text: string) {
    try {
      const board = parseCards(text);
      if (![3, 4, 5].includes(board.length))
        this.error(path, `the board "${text}" needs 3 to 5 cards`);
      if (new Set(board).size < board.length)
        this.error(path, `the board "${text}" has a card twice`);
    } catch (error) {
      this.error(path, `the board "${text}": ${(error as Error).message}`);
    }
  }

  // --- Questions -----------------------------------------------------------------------------

  question(path: string, q: Question, table: PlayedSpot | null, hasTable: boolean) {
    this.text(path, q.prompt, "prompt", true);
    this.text(path, q.hint, "hint");
    this.concepts(path, q.concepts, "concept");
    this.unplaced(path, q);
    if (!q.concepts.length) this.warn(path, "has no concepts, so it teaches the review nothing");
    if (/\b(because|since)\b/i.test(q.prompt)) {
      this.warn(path, "the prompt explains itself (because, since): save it for the explanation");
    }
    switch (q.kind) {
      case "choice":
        this.unique(
          path,
          "option",
          q.options.map((o) => o.id),
        );
        if (q.options.length < 2) this.error(path, "needs two options or more");
        this.verdicts(path, q.options);
        for (const o of q.options) {
          this.text(path, o.label, `option ${o.id}`, true);
          this.text(path, o.why, `option ${o.id} why`, true);
        }
        this.giveaway(
          path,
          q.prompt,
          q.options.filter((o) => o.verdict === "best").map((o) => o.label),
          q.options.filter((o) => o.verdict !== "best").map((o) => o.label),
        );
        break;
      case "pick":
        this.unique(
          path,
          "option",
          q.options.map((o) => o.id),
        );
        if (!q.options.some((o) => o.right)) this.error(path, "no option is right");
        if (q.options.every((o) => o.right)) this.warn(path, "every option is right");
        for (const o of q.options) {
          this.text(path, o.label, `option ${o.id}`, true);
          this.text(path, o.why, `option ${o.id} why`);
        }
        this.giveaway(
          path,
          q.prompt,
          q.options.filter((o) => o.right).map((o) => o.label),
          q.options.filter((o) => !o.right).map((o) => o.label),
        );
        break;
      case "act":
        this.unique(
          path,
          "option",
          q.options.map((o) => o.id),
        );
        if (q.options.length < 2) this.error(path, "needs two options or more");
        this.verdicts(path, q.options);
        for (const o of q.options) this.text(path, o.why, `option ${o.id} why`, true);
        if (!hasTable) this.error(path, "asks for a move but has no table");
        else if (table) this.moves(path, table, q);
        break;
      case "size":
        this.sizes(path, q, table, hasTable);
        break;
      case "number":
        if (!Number.isFinite(q.answer)) this.error(path, "the answer isn't a number");
        if (!(q.within >= 0)) this.error(path, "within can't be negative");
        if (q.unit === "%" && q.answer > 0 && q.answer < 1) {
          this.warn(path, `the answer is ${q.answer}%: percents are written 25, not 0.25`);
        }
        if (
          new RegExp(`(^|[^\\d.])${String(q.answer).replace(".", "\\.")}(?![\\d.]*\\d)`).test(
            q.prompt,
          )
        ) {
          this.warn(path, `the prompt has the answer (${q.answer}) in it`);
        }
        break;
      case "sort":
        this.sort(path, q, table);
        break;
      case "range":
        this.paint(path, q);
        break;
      case "say":
        this.text(path, q.model, "model", true);
        if (!q.points.length) this.error(path, "needs points to mark yourself against");
        for (const [i, point] of q.points.entries()) this.text(path, point, `point ${i + 1}`, true);
        break;
    }
    this.text(path, q.explain, "explain", true);
  }

  /** The app shuffles the options, so words that point at one by its place point at nothing. */
  unplaced(path: string, q: Question) {
    if (q.kind !== "choice" && q.kind !== "pick" && q.kind !== "act") return;
    const all = [q.prompt, q.hint, q.explain, ...q.options.map((o) => o.why)];
    for (const text of all) {
      const found = text?.match(
        /\b(the (first|second|third|last|top|bottom) (option|answer|choice)|(option|answer|choice) [A-E1-5]\b|(option|answer|choice) (above|below))/i,
      )?.[0];
      if (found) this.warn(path, `says "${found}", but the options are shuffled: name it instead`);
    }
  }

  verdicts(path: string, options: { verdict: Verdict }[]) {
    if (!options.some((o) => o.verdict === "best")) this.error(path, "no option is best");
    if (options.every((o) => o.verdict === "best")) this.error(path, "every option is best");
  }

  /** Words that point at the answer: in the prompt and the right answers, in no wrong one. */
  giveaway(path: string, prompt: string, right: string[], wrong: string[]) {
    const split = (text: string) =>
      new Set(
        plainText(text)
          .toLowerCase()
          .match(/[a-z][a-z'-]{4,}/g) ?? [],
      );
    const asked = split(prompt);
    const others = split(wrong.join(" "));
    const given = [...split(right.join(" "))].filter(
      (w) => asked.has(w) && !others.has(w) && !PLAIN.has(w),
    );
    if (given.length) {
      this.warn(
        path,
        `the prompt may give it away: "${given.join('", "')}" is only in the right answer`,
      );
    }
    const longest = Math.max(0, ...wrong.map((l) => l.length));
    if (
      right.length === 1 &&
      (right[0] as string).length > 40 &&
      (right[0] as string).length > longest * 1.7
    ) {
      this.warn(path, "the right answer is much the longest: people pick it for that");
    }
  }

  moves(path: string, table: PlayedSpot, q: Extract<Question, { kind: "act" }>) {
    if (!table.heroToAct) {
      this.error(path, `asks for a move, but it's ${table.toAct}'s turn, not yours`);
      return;
    }
    const legal = q.options.filter((o) => {
      const at = `${path} option ${o.id}`;
      const why = whyIllegal(table, o.act);
      if (why) this.error(at, `isn't legal here: ${why}`);
      const sized = o.act === "bet" || o.act === "raise";
      const given = [o.size, o.to].filter((n) => n !== undefined).length;
      if (sized && given !== 1) {
        this.error(
          at,
          `a ${o.act} needs a size (a share of the pot) or a "to" (dollars), one of them`,
        );
      }
      if (!sized && given) this.error(at, `${o.act} takes no size`);
      if (o.size !== undefined && !(o.size > 0))
        this.error(at, "a size is a share of the pot, above 0");
      return !why && (!sized || given === 1);
    });
    const opts = heroOptions(table);
    if (!opts) return;
    const seen = new Map<string, string>();
    for (const o of actAmounts(table, { ...q, options: legal })) {
      const at = `${path} option ${o.id}`;
      const from = legal.find((x) => x.id === o.id);
      if (from?.to !== undefined && (from.to * 100 < opts.minTo || from.to * 100 > opts.maxTo)) {
        this.error(
          at,
          `${o.act} to $${from.to} isn't legal: $${opts.minTo / 100} to $${opts.maxTo / 100}`,
        );
      }
      if (from?.size !== undefined) this.clamped(at, table, from.size, o);
      const key = o.label;
      const same = seen.get(key);
      if (same) this.error(at, `comes to "${o.label}", the same as option ${same}`);
      seen.set(key, o.id);
    }
  }

  /** Two questions on one table, at the same point in the hand, shouldn't mark the same bet differently. */
  agree(path: string, questions: Question[], table: SpotAt | undefined) {
    for (const size of questions) {
      if (size.kind !== "size") continue;
      const played = this.tableFor(path, size, table, table ? this.spot(path, table) : null);
      if (!played?.heroToAct) continue;
      const steps = sizeSteps(played, size);
      for (const act of questions) {
        if (act.kind !== "act" || pointKey(act.at) !== pointKey(size.at)) continue;
        for (const o of act.options) {
          if (o.size === undefined || o.size < size.from || o.size > size.to) continue;
          const amount = sizeToAmount(played, o.size);
          const band = size.bands[steps.find((s) => s.amount >= amount)?.band ?? -1];
          if (band && band.verdict !== o.verdict) {
            this.warn(
              path,
              `${o.size} of the pot is "${o.verdict}" in ${act.id} and "${band.verdict}" in ${size.id}`,
            );
          }
        }
      }
    }
  }

  /** A share the stacks or the smallest legal bet can't honour. */
  clamped(path: string, table: PlayedSpot, size: number, amount: ActAmount) {
    const pot = table.pot + table.toCall;
    const mine = (amount.amount ?? 0) - (table.toCall + committedOf(table));
    if (Math.abs(mine - size * pot) > Math.max(3, size * pot * 0.1)) {
      this.error(
        path,
        `${size} of the pot is $${Math.round(size * pot)}, but it comes to "${amount.label}": use allin or a legal size`,
      );
    }
  }

  sizes(
    path: string,
    q: Extract<Question, { kind: "size" }>,
    table: PlayedSpot | null,
    hasTable: boolean,
  ) {
    if (!(q.from > 0 && q.to > q.from)) this.error(path, "the slider needs 0 < from < to");
    let last = q.from;
    for (const [i, band] of q.bands.entries()) {
      if (band.upTo <= last)
        this.error(path, `band ${i + 1} ends at ${band.upTo}, not past ${last}`);
      last = band.upTo;
      this.text(path, band.why, `band ${i + 1} why`, true);
    }
    if (last !== q.to) this.error(path, `the bands end at ${last}, but the slider goes to ${q.to}`);
    this.verdicts(path, q.bands);
    if (!hasTable) this.error(path, "asks for a size but has no table");
    if (!table) return;
    const why = !table.heroToAct
      ? `it's ${table.toAct}'s turn, not yours`
      : whyIllegal(table, table.toCall > 0 ? "raise" : "bet");
    if (why) {
      this.error(path, `asks for a size, but ${why}`);
      return;
    }
    const max = (heroOptions(table)?.maxTo ?? 0) / 100;
    const steps = sizeSteps(table, q);
    for (const [i, band] of q.bands.entries()) {
      if (steps.some((s) => s.band === i)) continue;
      this.error(
        path,
        `no bet on the slider lands in band ${i + 1} (to ${band.upTo}): it goes ${steps.map((s) => money(s.amount)).join(", ")}. Widen the band or drop it`,
      );
    }
    // Every band has to be reachable with the stacks as they are.
    for (const [i, band] of q.bands.slice(0, -1).entries()) {
      if (sizeToAmount(table, band.upTo) >= max) {
        this.error(path, `band ${i + 2} is past all in ($${max}): end the slider sooner`);
        break;
      }
    }
  }

  sort(path: string, q: Extract<Question, { kind: "sort" }>, table: PlayedSpot | null) {
    this.unique(
      path,
      "bucket",
      q.buckets.map((b) => b.id),
    );
    this.unique(
      path,
      "item",
      q.items.map((i) => i.id),
    );
    if (q.buckets.length < 2) this.error(path, "needs two buckets or more");
    const buckets = new Set(q.buckets.map((b) => b.id));
    const dead = table ? [...table.heroCards, ...table.board] : [];
    const taken = new Map<string, string>();
    for (const item of q.items) {
      const at = `${path} item ${item.id}`;
      this.text(at, item.label, "label", true);
      this.text(at, item.why, "why");
      const homes = typeof item.in === "string" ? [item.in] : item.in;
      if (!homes.length) this.error(at, "goes in no bucket");
      for (const home of homes) {
        if (!buckets.has(home)) this.error(at, `goes in "${home}", which isn't a bucket`);
      }
      if (item.hands === undefined) continue;
      const before = this.problems.length;
      const combos = this.range(at, "hands", item.hands, dead);
      if (!combos.size && this.problems.length === before) {
        this.error(at, `no combos of "${item.hands}" are left with your cards and the board out`);
      }
      const clash = new Map<string, string[]>();
      for (const combo of combos) {
        const other = taken.get(combo);
        if (other) clash.set(other, [...(clash.get(other) ?? []), combo]);
        else taken.set(combo, item.id);
      }
      for (const [other, shared] of clash) {
        this.error(
          at,
          `shares ${shared.length} combos with item ${other} (${shared.slice(0, 3).join(", ")})`,
        );
      }
    }
    for (const b of q.buckets) {
      if (!q.items.some((i) => (typeof i.in === "string" ? i.in === b.id : i.in.includes(b.id)))) {
        this.warn(path, `nothing goes in the bucket "${b.id}"`);
      }
    }
  }

  paint(path: string, q: Extract<Question, { kind: "range" }>) {
    const must = this.range(path, "must", q.must);
    const not = q.not.trim() ? this.range(path, "not", q.not) : new Set<string>();
    if (q.start?.trim()) this.range(path, "start", q.start);
    this.dead(path, q.dead);
    if (!q.must.trim()) this.error(path, "must is empty: there's nothing to paint");
    const both = [...must].filter((c) => not.has(c));
    if (both.length) {
      this.error(path, `must and not share ${both.length} combos (${both.slice(0, 3).join(", ")})`);
    }
  }

  /** A range block beside a table that counts hands the table says nobody can have. */
  uncounted(path: string, b: Extract<Block, { kind: "range" }>, table: PlayedSpot | null) {
    if (!table?.board.length || b.board || b.dead) return;
    const count = (dead: string[]) =>
      new Set(
        b.layers.flatMap((l) => {
          try {
            return liveCombos(l.range, dead).map((c) => [...c.cards].sort().join(""));
          } catch {
            return [];
          }
        }),
      ).size;
    const [all, live] = [count([]), count([...table.heroCards, ...table.board])];
    if (all === live) return;
    this.warn(
      path,
      `range "${b.title}" counts ${all} combos, ${live} with your cards and the board out: add board "${table.board.join(" ")}" and dead "${table.heroCards.join(" ")}", or say it's from before the flop`,
    );
  }

  // --- Blocks --------------------------------------------------------------------------------

  block(path: string, b: Block, table: PlayedSpot | null, at: SpotAt | undefined) {
    switch (b.kind) {
      case "text":
        this.text(path, b.text, "text", true);
        break;
      case "callout":
        this.text(path, b.title, "callout title", true);
        this.text(path, b.text, "callout", true);
        break;
      case "thinking":
        if (!b.lines.length) this.error(path, "thinking has no lines");
        for (const line of b.lines) this.text(path, line.text, `thinking ${line.think}`, true);
        break;
      case "range":
        if (!b.layers.length) this.error(path, `range "${b.title}" has no layers`);
        for (const layer of b.layers) {
          this.range(path, `range layer ${layer.label}`, layer.range);
          this.text(path, layer.label, "range label", true);
          if (!layer.range.trim()) this.error(path, `range layer "${layer.label}" is empty`);
        }
        if (b.board) this.board(path, b.board);
        this.dead(path, b.dead, b.board);
        this.uncounted(path, b, table);
        this.text(path, b.title, "range title", true);
        this.text(path, b.note, "range note");
        break;
      case "spectrum":
        this.text(path, b.title, "spectrum title", true);
        for (const row of b.rows) {
          const total = row.parts.reduce((sum, p) => sum + p.share, 0);
          if (Math.abs(total - 100) > 0.01) {
            this.error(
              path,
              `spectrum row "${row.label}" adds to ${Number(total.toFixed(2))}, not 100`,
            );
          }
          for (const part of row.parts) {
            if (!(part.share > 0)) this.error(path, `spectrum part "${part.label}" has no share`);
            this.text(path, part.label, "spectrum part", true);
            this.text(path, part.does, "spectrum part");
          }
        }
        this.text(path, b.note, "spectrum note");
        break;
      case "compare":
        for (const [i, row] of b.rows.entries()) {
          if (row.length !== b.head.length) {
            this.error(
              path,
              `compare row ${i + 1} has ${row.length} cells under ${b.head.length} headings`,
            );
          }
        }
        for (const cell of [...b.head, ...b.rows.flat()]) this.text(path, cell, "compare");
        this.text(path, b.note, "compare note");
        break;
      case "math":
        this.text(path, b.title, "math title", true);
        for (const [i, line] of b.lines.entries()) this.sum(`${path} math line ${i + 1}`, line);
        break;
      case "question":
        this.ask(`${path} question ${b.question.id}`, b.question, table, at);
        break;
      case "what-if":
        this.whatIf(path, b.whatIf);
        break;
      case "tool":
        this.text(path, b.title, "tool title", true);
        this.tool(path, b);
        break;
    }
  }

  sum(path: string, line: Extract<Block, { kind: "math" }>["lines"][number]) {
    this.text(path, line.say, "", true);
    if (line.sum === undefined) return;
    if (line.is === undefined) {
      this.error(path, `"${line.sum}" has no answer: add is`);
      return;
    }
    try {
      const { ok, value } = sumsTo(line.sum, line.is, line.unit);
      if (!ok)
        this.error(
          path,
          `"${line.sum}" comes to ${Number(value.toFixed(3))}, not ${line.is}${line.unit ?? ""}`,
        );
    } catch (error) {
      this.error(path, (error as Error).message);
    }
  }

  /** What each tool opens with: the keys it needs, its cards and its range. */
  tool(path: string, b: Extract<Block, { kind: "tool" }>) {
    const { needs, may } = TOOL_PRESETS[b.tool];
    const keys = Object.keys(b.preset);
    const missing = needs.filter((k) => !keys.includes(k));
    if (missing.length) this.error(path, `the ${b.tool} tool needs ${missing.join(", ")}`);
    const extra = keys.filter((k) => !needs.includes(k) && !may.includes(k));
    if (extra.length) {
      this.error(
        path,
        `the ${b.tool} tool has no ${extra.join(", ")}: it takes ${[...needs, ...may].join(", ")}`,
      );
    }
    const seen = new Map<string, string>();
    for (const [key, value] of Object.entries(b.preset)) {
      if (["hand", "villain", "board", "dead"].includes(key)) {
        try {
          for (const card of parseCards(String(value))) {
            const other = seen.get(card);
            if (other) this.error(path, `tool: ${card} is in ${other} and ${key}`);
            seen.set(card, key);
          }
        } catch (error) {
          this.error(path, `tool ${key} "${value}": ${(error as Error).message}`);
        }
      } else if (key === "range") this.range(path, "tool range", String(value));
      else if (typeof value !== "number" || !(value > 0)) {
        this.error(path, `tool ${key} should be a number above 0, not "${value}"`);
      }
    }
  }

  /** A question at the point in the hand it's asked. */
  ask(path: string, q: Question, whole: PlayedSpot | null, table: SpotAt | undefined) {
    this.question(path, q, this.tableFor(path, q, table, whole), !!table);
  }

  whatIf(path: string, w: WhatIf) {
    const at = `${path} what-if ${w.id}`;
    this.text(at, w.title, "title", true);
    const start = this.spot(`${at} start`, w.start.table);
    this.question(`${at} start`, w.start.question, start, true);
    this.unique(
      at,
      "twist",
      w.twists.map((t) => t.id),
    );
    if (!w.twists.length) this.error(at, "has no twists");
    for (const q of [w.start.question, ...w.twists.map((t) => t.question)]) {
      if (q.at) {
        this.error(
          at,
          `question ${q.id} has its own stop: in a what-if the table's "at" says where it is`,
        );
      }
    }
    let last = w.start.table;
    for (const twist of w.twists) {
      const here = `${at} twist ${twist.id}`;
      this.text(here, twist.say, "say", true);
      const table = this.spot(here, twist.table);
      try {
        const from = twist.from === "start" ? w.start.table : last;
        const why = twist.next
          ? twist.changes === "action"
            ? nextProblem(from, twist.table)
            : `is marked next, but changes the ${twist.changes}: only an action twist is the next street`
          : twistProblem(from, twist.table, twist.changes);
        if (why) this.error(here, why);
        else if (!twist.next && twist.changes === "action" && carriesOn(from, twist.table)) {
          this.warn(here, "is the same hand a street later: mark it next: true");
        }
      } catch {
        // A line that doesn't read was reported when the spot didn't deal.
      }
      this.question(here, twist.question, table, true);
      this.text(here, twist.shift, "shift", true);
      last = twist.table;
    }
    this.text(at, w.lesson, "lesson", true);
  }

  // --- Lessons -------------------------------------------------------------------------------

  step(path: string, step: Step): string[] {
    const table = step.table ? this.spot(path, step.table) : null;
    this.text(path, step.title, "title");
    if (!step.blocks.length) this.error(path, "has no blocks");
    for (const block of step.blocks) this.block(path, block, table, step.table);
    const asked = step.blocks.flatMap((b) => (b.kind === "question" ? [b.question] : []));
    this.inTurn(path, asked, step.table);
    this.agree(path, asked, step.table);
    return step.blocks.flatMap((b) =>
      b.kind === "question" ? [b.question.id] : b.kind === "what-if" ? questionIds(b.whatIf) : [],
    );
  }

  drill(path: string, drill: DrillItem) {
    const table = drill.table ? this.spot(path, drill.table) : null;
    if (!drill.questions.length && !drill.whatIf) this.error(path, "asks nothing");
    for (const q of drill.questions) {
      this.ask(`${path} question ${q.id}`, q, table, drill.table);
    }
    const end = this.inTurn(path, drill.questions, drill.table);
    this.agree(path, drill.questions, drill.table);
    if (drill.whatIf) this.whatIf(path, drill.whatIf);
    this.unique(path, "question", [
      ...drill.questions.map((q) => q.id),
      ...(drill.whatIf ? questionIds(drill.whatIf) : []),
    ]);
    // Where the asking ends is what the drill is filed under.
    const shown = drill.questions.length ? end : (drill.table ?? drill.whatIf?.start.table);
    if (shown) this.tags(path, drill, this.spot(path, shown));
  }

  /** The tags drive the drill filters, so they have to be what the spot is. */
  tags(path: string, { tags }: DrillItem, table: PlayedSpot | null) {
    if (!table) return;
    const wrong = (what: string, said: unknown, is: unknown) => {
      if (said !== undefined && said !== is) {
        this.error(path, `is tagged ${what} "${said}", but the spot is "${is}"`);
      }
    };
    // Between streets, waiting on the next card, it's about either.
    const streets = ["pre", "flop", "turn", "river"] as const;
    const coming = table.closed && streets[streets.indexOf(table.street) + 1];
    if (tags.street !== coming) wrong("street", tags.street, table.street);
    const villains = table.live.filter((p) => p !== table.spot.hero);
    for (const type of tags.players ?? []) {
      if (!Object.values(table.spot.villains).some((v) => v.type === type)) {
        this.error(path, `is tagged for a ${type}, but nobody in the spot is one`);
      }
    }
    const [, bigBlind] = table.spot.blinds ?? [1, 2];
    const pre = table.history[0]?.lines ?? [];
    const raises = table.frames.filter(
      (f) => f.street === "pre" && f.events.some((e) => e.type === "raise"),
    ).length;
    if (table.street === "pre" || !pre.length) return;
    wrong("multiway", tags.multiway, villains.length > 1);
    const pots = ["limped", "single", "3bet", "4bet"] as const;
    wrong("pot", tags.pot, table.spot.bombPot ? "bomb" : pots[Math.min(raises, 3)]);
    const order = ["SB", "BB", "UTG", "UTG1", "UTG2", "MP", "LJ", "HJ", "CO", "BTN"];
    const seats = table.live.toSorted((a, b) => order.indexOf(a) - order.indexOf(b));
    const place = seats.indexOf(table.spot.hero);
    wrong(
      "position",
      tags.position,
      place === seats.length - 1 ? "in" : place === 0 ? "out" : "middle",
    );
    if (tags.depth) {
      const deep = startingDepth(table) / bigBlind;
      const is = deep <= 60 ? "short" : deep >= 150 ? "deep" : "normal";
      if (is !== tags.depth) {
        this.warn(
          path,
          `is tagged depth "${tags.depth}", but it's ${Math.round(deep)} big blinds (${is})`,
        );
      }
    }
  }

  lesson(lesson: Lesson, module: Module, known: Set<string>) {
    const path = lesson.id;
    this.told = [];
    const [front, ...back] = lesson.id.split(".");
    if (front !== module.id || back.length !== 1 || !SLUG.test(back[0] ?? "")) {
      this.error(path, `a lesson id is its module's, a dot and its own: "${module.id}.something"`);
    }
    this.text(path, lesson.title, "title", true);
    this.text(path, lesson.asks, "asks", true);
    this.text(path, lesson.summary, "summary", true);
    this.concepts(path, lesson.teaches, "teaches");
    if (!lesson.teaches.length) this.warn(path, "teaches nothing in the glossary");
    if (!lesson.steps.length) this.error(path, "has no steps");
    this.unique(
      path,
      "step",
      lesson.steps.map((s) => s.id),
    );
    const ids = lesson.steps.flatMap((step, i) => this.step(`${path} step ${i + 1}`, step));
    this.unique(path, "question", ids);
    for (const [i, line] of lesson.takeaways.entries())
      this.text(path, line, `takeaway ${i + 1}`, true);
    if (lesson.takeaways.length < 2 || lesson.takeaways.length > 4) {
      this.warn(path, `has ${lesson.takeaways.length} takeaways: two to four`);
    }
    // Drills come after the lesson, so its own terms are known by then.
    this.unlinked(lesson, known);
    this.told = [];
    this.unique(
      path,
      "drill",
      lesson.drills.map((d) => d.id),
    );
    for (const drill of lesson.drills) this.drill(`${path} drill ${drill.id}`, drill);
  }

  /** A term used before the lesson that teaches it, with no link the first time. */
  unlinked(lesson: Lesson, known: Set<string>) {
    for (const entry of this.glossary) {
      if (known.has(entry.id) || lesson.teaches.includes(entry.id) || KNOWN.has(entry.id)) continue;
      const used = spoken(entry.term);
      const own = [entry.id, ...(entry.aka ?? []).map((a) => a.id)].join("|");
      const linked = new RegExp(`\\{(${own})[|}]`);
      // "Fold equity" isn't "equity".
      const longer = this.glossary
        .filter((e) => e !== entry && e.term.toLowerCase().includes(entry.term.toLowerCase()))
        .map((e) => spoken(e.term));
      for (const { path: at, text } of this.told) {
        if (linked.test(text)) break;
        // What's linked to something else ("{range-advantage}") isn't this word used plainly.
        const plain = longer.reduce(
          (left, term) => left.replace(term, " "),
          text.replace(/\{[^}]*\}|\[[^\]]*\]/g, " "),
        );
        if (plain.search(used) >= 0) {
          this.warn(at, `uses "${entry.term}" before a lesson teaches it: link it, {${entry.id}}`);
          break;
        }
      }
    }
  }

  module(module: Module, known: Set<string>) {
    const path = module.id;
    if (!SLUG.test(module.id)) this.error(path, "a module id is lower-case words joined by dashes");
    this.text(path, module.title, "title", true);
    this.text(path, module.promise, "promise", true);
    this.text(path, module.intro, "intro", true);
    const index = this.modules.indexOf(module);
    for (const need of module.needs) {
      const at = this.modules.findIndex((m) => m.id === need);
      if (at < 0) this.error(path, `needs the module "${need}", which doesn't exist`);
      else if (at >= index) this.error(path, `needs the module "${need}", which comes later`);
    }
    if (!module.lessons.length) this.error(path, "has no lessons");
    for (const lesson of module.lessons) {
      this.lesson(lesson, module, known);
      for (const id of lesson.teaches) known.add(id);
    }
    if (!module.checkpoint.length) this.warn(path, "has no checkpoint");
    this.unique(
      `${path} checkpoint`,
      "drill",
      module.checkpoint.map((d) => d.id),
    );
    for (const drill of module.checkpoint) this.drill(`${path} checkpoint ${drill.id}`, drill);
  }

  /** Lesson and module ids, and `needs`, across everything. */
  order() {
    const modules = this.modules.map((m) => m.id);
    for (const [i, id] of modules.entries()) {
      if (modules.indexOf(id) !== i) this.error(id, "two modules have this id");
    }
    const lessons = this.modules.flatMap((m) => m.lessons);
    const ids = lessons.map((l) => l.id);
    for (const [i, lesson] of lessons.entries()) {
      if (ids.indexOf(lesson.id) !== i) this.error(lesson.id, "two lessons have this id");
      for (const need of lesson.needs ?? []) {
        const at = ids.indexOf(need);
        if (at < 0) this.error(lesson.id, `needs the lesson "${need}", which doesn't exist`);
        else if (at >= i) this.error(lesson.id, `needs the lesson "${need}", which comes later`);
      }
    }
  }

  dictionary() {
    const ids = this.glossary.flatMap((e) => [e.id, ...(e.aka ?? []).map((a) => a.id)]);
    for (const [i, entry] of this.glossary.entries()) {
      const path = `glossary ${entry.id}`;
      if (!SLUG.test(entry.id)) this.error(path, "an id is lower-case words joined by dashes");
      if (this.glossary.findIndex((e) => e.id === entry.id) !== i) {
        this.error(path, "is in the glossary twice");
      }
      for (const { id, term } of entry.aka ?? []) {
        if (!SLUG.test(id)) this.error(path, `aka "${id}" is lower-case words joined by dashes`);
        if (ids.filter((x) => x === id).length > 1) this.error(path, `aka "${id}" is used twice`);
        if (!term.trim()) this.error(path, `aka "${id}" has no term`);
      }
      if (!entry.term.trim()) this.error(path, "has no term");
      this.text(path, entry.short, "", true);
      this.text(path, entry.example, "example");
      if (words(entry.short) > 60)
        this.warn(path, `is ${words(entry.short)} words: one or two sentences`);
    }
  }
}

/** Finds a term as it's said, plurals included; an acronym only in capitals. */
function spoken(term: string): RegExp {
  const word = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\w-])${word}(e?s)?(?![\\w-])`, /[A-Z]{2}/.test(term) ? "g" : "gi");
}

/** The table a question is asked at: its own stop in the hand, or the table as it's given. */
export function stopOf(q: Question, table: SpotAt | undefined): SpotAt | undefined {
  return table && q.at ? { spot: table.spot, at: q.at } : table;
}

const pointKey = (at?: SpotPoint) => (at ? `${at.street} ${at.acts}` : "");
const pointText = ({ at }: SpotAt) =>
  at
    ? `${at.acts} acts into the ${at.street === "pre" ? "preflop betting" : at.street}`
    : "its end";
/** How far through the hand a stop is: later is bigger. */
const orderOf = ({ at }: SpotAt) =>
  at ? ["pre", "flop", "turn", "river"].indexOf(at.street) * 100 + at.acts : 1000;

function questionIds(w: WhatIf): string[] {
  return [w.start.question.id, ...w.twists.map((t) => t.question.id)];
}

function committedOf(table: PlayedSpot): number {
  const mine = table.view.hand?.seats.find((s) => s.id === "you");
  return (mine?.committed ?? 0) / 100;
}

/** What you and the deepest player still in started the hand with, the shorter of the two. */
function startingDepth(table: PlayedSpot): number {
  const { spot } = table;
  const own = (p: keyof Spot["villains"]) => spot.villains[p]?.stack ?? spot.stack ?? 200;
  const others = table.live.filter((p) => p !== spot.hero).map(own);
  return Math.min(spot.stack ?? 200, Math.max(...others));
}

/** The same whatever order the keys were written in. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
      : v,
  );
}

/** Every table in a module, and where it is. */
function tablesIn(module: Module): { path: string; table: SpotAt }[] {
  const inRun = (path: string, w: WhatIf) =>
    [w.start.table, ...w.twists.map((t) => t.table)].map((table) => ({ path, table }));
  const inDrills = (path: string, drills: DrillItem[]) =>
    drills.flatMap((d) => [
      ...(d.table ? [{ path: `${path} ${d.id}`, table: d.table }] : []),
      ...(d.whatIf ? inRun(`${path} ${d.id}`, d.whatIf) : []),
    ]);
  return [
    ...module.lessons.flatMap((l) => [
      ...l.steps.flatMap((s, i) => {
        const path = `${l.id} step ${i + 1}`;
        return [
          ...(s.table ? [{ path, table: s.table }] : []),
          ...s.blocks.flatMap((b) => (b.kind === "what-if" ? inRun(path, b.whatIf) : [])),
        ];
      }),
      ...inDrills(`${l.id} drill`, l.drills),
    ]),
    ...inDrills(`${module.id} checkpoint`, module.checkpoint),
  ];
}

/**
 * Everything wrong with the curriculum, in the order it's written. With `only`, a module's id, the
 * others aren't dealt: just what it shares with them (order, spot ids, terms already taught).
 */
export function checkContent(
  modules: Module[],
  glossary: GlossaryEntry[],
  only?: string,
): Problem[] {
  const checker = new Checker(modules, glossary);
  checker.dictionary();
  checker.order();
  const known = new Set<string>();
  for (const module of modules) {
    if (only === undefined || module.id === only) checker.module(module, known);
    else {
      for (const { path, table } of tablesIn(module)) checker.name(path, table.spot);
      for (const id of module.lessons.flatMap((l) => l.teaches)) known.add(id);
    }
  }
  return checker.problems;
}

/**
 * Everything wrong with the drill bank (bank/index.ts): each drill, as in a lesson, with spot ids
 * that nothing in the curriculum has and drill ids used once in the whole bank. With `only`, a
 * set's id, just that set's drills are dealt.
 */
export function checkBank(
  bank: { id: string; title: string; drills: DrillItem[] }[],
  modules: Module[],
  glossary: GlossaryEntry[],
  only?: string,
): Problem[] {
  const checker = new Checker(modules, glossary);
  for (const module of modules) {
    for (const { path, table } of tablesIn(module)) checker.name(path, table.spot);
  }
  checker.unique(
    "bank",
    "set",
    bank.map((set) => set.id),
  );
  checker.unique(
    "bank",
    "drill",
    bank.flatMap((set) => set.drills.map((d) => d.id)),
  );
  for (const set of bank) {
    if (only !== undefined && set.id !== only) continue;
    const path = `bank.${set.id}`;
    checker.text(path, set.title, "title", true);
    if (!set.drills.length) checker.error(path, "has no drills");
    for (const drill of set.drills) checker.drill(`${path} ${drill.id}`, drill);
  }
  return checker.problems;
}
