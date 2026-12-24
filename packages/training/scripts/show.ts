/**
 * Prints a spot the way the table deals it: pots, stacks, prices, what you hold and how the board
 * looks. For a lesson, every spot in it with its questions, real bet amounts and live combo
 * counts. From packages/training:
 *
 *   bun scripts/show.ts bet-sizing.elastic                  a lesson (or a module)
 *   bun scripts/show.ts bet-sizing.jt-top-pair              one spot, wherever it's used
 *   bun scripts/show.ts bet-sizing.jt-top-pair --vs "QQ+, AK, KQs"
 *                                                           your equity against a range; give
 *                                                           --vs again for its parts and the whole
 */

import { stopOf } from "../src/content/check";
import type { Question } from "../src/content/types";
import { PLAYERS } from "../src/players";
import {
  boardTexture,
  equity,
  type HandReading,
  liveCombos,
  rangePercent,
  readHand,
} from "../src/poker";
import {
  actAmounts,
  heroOptions,
  money,
  type PlayedSpot,
  playSpot,
  prettyCards,
  type SpotAt,
  sizeSteps,
  sizeToAmount,
  sizeWords,
} from "../src/spot";
import { load, type Place, placesIn } from "./load";

const pct = (share: number, digits = 1) => `${(share * 100).toFixed(digits)}%`;
const pad = (text: string, width: number) => text.padEnd(width);
const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
const live = (hands: string, dead: string[]) =>
  liveCombos(hands, dead).reduce((sum, c) => sum + c.weight, 0);
const cardsIn = (...texts: (string | undefined)[]) =>
  texts.flatMap((t) => t?.match(/[2-9TJQKA][shdc]/g) ?? []);
const round = (n: number) => Number(n.toFixed(1));

function depth(p: PlayedSpot): string {
  const { spot } = p;
  const bb = (spot.blinds ?? [1, 2])[1];
  return `${money(spot.stack ?? 200)} stacks (${round((spot.stack ?? 200) / bb)} big blinds)`;
}

function sizesLine(p: PlayedSpot): string | null {
  const opts = heroOptions(p);
  if (!opts?.canRaise) return null;
  const word = opts.opening ? "Bets" : "Raises";
  const all = opts.allInTo / 100;
  const seen = new Set<number>();
  const list = [1 / 3, 0.5, 2 / 3, 0.75, 1, 1.5, 2].flatMap((share) => {
    const amount = sizeToAmount(p, share);
    if (amount >= all || seen.has(amount)) return [];
    seen.add(amount);
    return [`${sizeWords(share)} ${opts.opening ? "" : "to "}${money(amount)}`];
  });
  return `${word}: ${[...list, `all in ${money(all)}`].join(" · ")}`;
}

function handLines(p: PlayedSpot): string[] {
  const reading: HandReading = readHand(p.heroCards, p.board);
  if (!p.board.length) return [`You hold ${prettyCards(p.heroCards)}`];
  const texture = boardTexture(p.board);
  const outs = reading.outs.length
    ? `; ${reading.outs.length} cards make a straight, a flush or better`
    : "";
  const beaten = reading.isNuts
    ? "the nuts"
    : `${reading.beatenBy} of the holdings you can't see beat it now`;
  return [
    `You have ${reading.summary} (${beaten}${outs})`,
    `The board is ${texture.summary}; the nuts is ${texture.nuts.label}${
      texture.nuts.hands[0] ? ` (${prettyCards(texture.nuts.hands[0])})` : ""
    }`,
  ];
}

/** The spot itself. */
export function describeSpot(at: SpotAt, versus: string[] = []): string[] {
  const p = playSpot(at);
  const { spot } = p;
  const [small, big] = spot.blinds ?? [1, 2];
  const out = [
    `${spot.players ?? 6}-handed, ${money(small)}/${money(big)}${spot.bombPot ? `, ${money(spot.bombPot)} bomb pot` : ""}, ${depth(p)}. You're ${spot.hero} with ${prettyCards(p.heroCards)}`,
  ];
  for (const [seat, v] of Object.entries(spot.villains)) {
    const traits = [
      v.stack ? money(v.stack) : "",
      ...(v.tendencies ?? []),
      v.notes ? `"${v.notes}"` : "",
    ].filter(Boolean);
    out.push(
      `${pad(seat, 5)}${PLAYERS[v.type].name}${traits.length ? `: ${traits.join(", ")}` : ""}`,
    );
  }
  out.push("");
  for (const s of p.history) {
    const cards = s.cards.length ? `${prettyCards(s.cards)}  ` : "";
    out.push(`${pad(s.street, 6)}${cards}${s.lines.join(" · ")}`);
  }
  out.push("");
  const actor = p.heroToAct ? "You" : p.toAct;
  const turn = p.heroToAct ? "You're to act" : `${p.toAct} is to act`;
  if (p.closed) {
    out.push(
      `The ${p.street === "pre" ? "preflop" : p.street} betting is over, the next card isn't out: pot ${money(p.pot)}`,
    );
  } else if (p.toCall > 0) {
    const back = p.uncalled
      ? ` (${money(p.uncalled)} of the pot goes back: ${actor === "You" ? "you" : actor} can't match it)`
      : "";
    const need = p.heroToAct ? "need" : "needs";
    out.push(
      `${turn}: ${money(p.toCall)} to call, pot ${money(p.pot)}. ${actor} ${need} ${pct(p.price ?? 0)}${back}`,
    );
  } else out.push(`${turn}: nothing to call, pot ${money(p.pot)}`);
  const behind = p.live.map(
    (seat) => `${seat === spot.hero ? "you" : seat} ${money(p.stacks[seat] ?? 0)}`,
  );
  const ratio = p.spr === null ? "" : `, SPR ${round(p.spr)}`;
  out.push(
    `Behind: ${behind.join(", ")}. Effective at the start of the ${p.street === "pre" ? "hand" : p.street}: ${money(p.effective)}${ratio}`,
  );
  const sizes = sizesLine(p);
  if (sizes) out.push(sizes);
  out.push(...handLines(p));
  for (const range of versus) out.push(versusLine(p, range));
  if (versus.length > 1) {
    out.push(versusLine(p, versus.join(", "), "all of those as one range"));
    if (p.live.length > versus.length) {
      const all = equity({ hand: p.heroCards, ranges: versus, board: p.board });
      const sampled = all.exact ? "" : " (sampled)";
      out.push(`Against ${versus.length} players, one with each: ${pct(all.equity)}${sampled}`);
    }
  }
  return out;
}

function versusLine(p: PlayedSpot, range: string, name = range): string {
  const dead = [...p.heroCards, ...p.board];
  const e = equity({ hand: p.heroCards, range, board: p.board });
  const price =
    p.heroToAct && p.price !== null
      ? `, ${e.equity >= p.price ? "enough" : "not enough"} for ${pct(p.price)}`
      : "";
  const ties = e.tie > 0.005 ? `, ties ${pct(e.tie)}` : "";
  return `Against ${name} (${round(live(range, dead))} live combos, ${pct(rangePercent(range))} of hands): ${pct(e.equity)} equity${ties}${e.exact ? "" : " (sampled)"}${price}`;
}

const MARK = { best: "best ", fine: "fine ", wrong: "wrong" };

/** A question, with everything the table works out for it. */
export function describeQuestion(q: Question, table?: SpotAt): string[] {
  const p = table ? playSpot(table) : null;
  const dead = p ? [...p.heroCards, ...p.board] : [];
  const out = [`${q.id} (${q.kind}, ${q.think}): ${oneLine(q.prompt)}`];
  switch (q.kind) {
    case "choice":
      for (const o of q.options) out.push(`  ${MARK[o.verdict]}  ${oneLine(o.label)}`);
      break;
    case "pick":
      for (const o of q.options) out.push(`  ${o.right ? "right" : "wrong"}  ${oneLine(o.label)}`);
      break;
    case "act": {
      const amounts = p ? actAmounts(p, q) : [];
      for (const [i, o] of q.options.entries()) {
        const a = amounts[i];
        out.push(`  ${MARK[o.verdict]}  ${a?.label ?? o.act}${a?.size ? ` (${a.size})` : ""}`);
      }
      break;
    }
    case "size": {
      let from = q.from;
      const steps = p?.heroToAct ? sizeSteps(p, q) : [];
      for (const [i, band] of q.bands.entries()) {
        const mine = steps.filter((s) => s.band === i).map((s) => money(s.amount));
        const dollars = mine.length ? `: ${mine.join(", ")}` : p ? ": no bet lands here" : "";
        out.push(
          `  ${MARK[band.verdict]}  ${pct(from, 0)} to ${pct(band.upTo, 0)} of the pot${dollars}`,
        );
        from = band.upTo;
      }
      break;
    }
    case "number":
      out.push(`  answer ${q.answer}${q.unit}, give or take ${q.within}`);
      break;
    case "sort": {
      const totals = new Map<string, number>();
      let all = 0;
      for (const item of q.items) {
        const homes = typeof item.in === "string" ? [item.in] : item.in;
        const n = item.hands === undefined ? null : live(item.hands, dead);
        if (n !== null) {
          all += n;
          for (const home of homes) totals.set(home, (totals.get(home) ?? 0) + n);
        }
        out.push(
          `  ${pad(homes.join(" or "), 14)}${pad(n === null ? "" : `${round(n)} combos`, 11)}${oneLine(item.label)}${item.hands ? `  [${item.hands}]` : ""}`,
        );
      }
      if (all) {
        const shares = q.buckets.map((b) => {
          const n = totals.get(b.id) ?? 0;
          return `${b.label} ${round(n)} (${pct(n / all, 0)})`;
        });
        out.push(
          `  Live combos: ${shares.join(" · ")} · all ${round(all)}${p ? "" : " (no table: nothing taken out)"}`,
        );
      }
      break;
    }
    case "range":
      out.push(
        `  must ${q.must}: ${round(live(q.must, cardsIn(q.dead)))} combos (${pct(rangePercent(q.must))})`,
      );
      if (q.not.trim()) out.push(`  not  ${q.not}: ${round(live(q.not, cardsIn(q.dead)))} combos`);
      break;
    case "say":
      for (const point of q.points) out.push(`  - ${oneLine(point)}`);
      break;
  }
  return out;
}

const indent = (lines: string[], by = "  ") => lines.map((l) => (l ? by + l : l)).join("\n");

function attempt(make: () => string[]): string[] {
  try {
    return make();
  } catch (error) {
    return [`DOESN'T WORK: ${(error as Error).message}`];
  }
}

const stopText = (at?: SpotAt["at"]) =>
  at ? `, stopped after ${at.acts} on the ${at.street}` : "";

function printPlace(place: Place, versus: string[], shown: Set<string>) {
  console.log(
    `\n${"─".repeat(78)}\n${place.path}${place.title ? `: ${oneLine(place.title)}` : ""}`,
  );
  const { table } = place;
  const draw = (at: SpotAt) => {
    const key = JSON.stringify([at.spot, at.at]);
    const name = `${at.spot.id}${stopText(at.at)}`;
    if (shown.has(key)) console.log(`\n  ${name} (above)`);
    else console.log(`\n  ${name}\n${indent(attempt(() => describeSpot(at, versus)))}`);
    shown.add(key);
  };
  // Each question at its own stop in the hand, when it has one.
  let last: string | undefined;
  if (table && !place.questions[0]?.at) {
    draw(table);
    last = JSON.stringify(table.at);
  }
  for (const q of place.questions) {
    const at = stopOf(q, table);
    if (at && (q.at || last !== undefined) && JSON.stringify(at.at) !== last) draw(at);
    if (at) last = JSON.stringify(at.at) ?? "";
    console.log(`\n${indent(attempt(() => describeQuestion(q, at)))}`);
  }
}

/** Range blocks and their counts: they belong to a step, not to a question. */
function printRanges(place: Place) {
  const index = Number(place.path.match(/ step (\d+)$/)?.[1] ?? 0) - 1;
  for (const block of place.lesson?.steps[index]?.blocks ?? []) {
    if (block.kind !== "range") continue;
    console.log(`\n  range: ${block.title}`);
    const out = cardsIn(block.board, block.dead);
    if (out.length) console.log(`    without ${prettyCards(out)}`);
    for (const layer of block.layers) {
      const lines = attempt(() => [
        `${pad(layer.tone, 8)}${round(live(layer.range, out))} combos (${pct(rangePercent(layer.range))})  ${layer.label}: ${layer.range}`,
      ]);
      console.log(indent(lines, "    "));
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const versus: string[] = [];
  let id = "";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--vs") versus.push(args[++i] ?? "");
    else id = args[i] ?? "";
  }
  const { modules, spots, broken } = await load();
  for (const { file, why } of broken) console.log(`(modules/${file} won't load: ${why})`);
  const places = modules.flatMap(placesIn);
  if (!id) {
    console.log("Give a module, a lesson or a spot. Lessons:");
    for (const m of modules) for (const l of m.lessons) console.log(`  ${pad(l.id, 36)}${l.title}`);
    return;
  }
  const inLesson = places.filter((p) => p.module.id === id || p.lesson?.id === id);
  if (inLesson.length) {
    const shown = new Set<string>();
    for (const place of inLesson) {
      printPlace(place, versus, shown);
      printRanges(place);
    }
    return;
  }
  const uses = places.filter((p) => p.table?.spot.id === id);
  const loose = spots.filter((s) => s.id === id);
  if (!uses.length && !loose.length) {
    const near = [
      ...places.flatMap((p) => (p.table ? [p.table.spot.id] : [])),
      ...spots.map((s) => s.id),
    ];
    const some = [...new Set(near)].filter(
      (s) => s.includes(id) || id.includes(s.split(".")[0] ?? ""),
    );
    console.error(
      `Nothing is called "${id}".${some.length ? ` Spots like it: ${some.slice(0, 12).join(", ")}` : ""}`,
    );
    process.exit(2);
  }
  if (!uses.length) {
    console.log(
      `\n${id} (not used yet)\n${indent(attempt(() => describeSpot({ spot: loose[0] as SpotAt["spot"] }, versus)))}`,
    );
    return;
  }
  const shown = new Set<string>();
  for (const place of uses) printPlace(place, versus, shown);
}

if (import.meta.main) await main();
