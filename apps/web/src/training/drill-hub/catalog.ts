/**
 * Everything there is to drill, out of whatever modules have loaded: each lesson's drills, the
 * checkpoints, the lessons' what-ifs, the practice bank, and (only for going over again) the questions inside lessons,
 * under the ids their answers were kept by.
 */
import type {
  DrillItem,
  DrillTags,
  Module,
  PlayerType,
  Position,
  SpotAt,
} from "@home-game/training";
import type { BankSet } from "@home-game/training/bank";
import { drillKey } from "@home-game/training/content";
import type { ConceptStrength, DrillFilters, ItemProgress } from "@home-game/training/drills";
import { conceptsOf, DAY, fits, interleave, spotOf, weakness } from "@home-game/training/drills";
import { inPosition } from "../kit/spot";

export interface RunOption {
  /** The item to play: the what-if on its own. */
  item: DrillItem;
  title: string;
  from: string;
}

export interface Catalog {
  /** What a session picks from: drills and what-ifs. */
  pool: DrillItem[];
  /** By the id an answer was kept under: the pool, and the lessons' own questions. */
  byId: Map<string, DrillItem>;
  whatIfs: RunOption[];
}

export function catalogOf(modules: readonly Module[], bank: readonly BankSet[] = []): Catalog {
  const pool: DrillItem[] = [];
  const byId = new Map<string, DrillItem>();
  const whatIfs: RunOption[] = [];
  const add = (item: DrillItem, where: string) => {
    if (byId.has(item.id)) return;
    byId.set(item.id, item);
    pool.push(item);
    if (!item.whatIf) return;
    const alone = item.questions.length
      ? { ...item, id: `${item.id}.${item.whatIf.id}`, table: undefined, questions: [] }
      : item;
    byId.set(alone.id, alone);
    whatIfs.push({ title: item.whatIf.title, from: where, item: alone });
  };
  /** Under the id its answers are kept by. */
  const kept = (home: string, drill: DrillItem) => ({ ...drill, id: drillKey(home, drill.id) });
  for (const module of modules) {
    for (const lesson of module.lessons) {
      for (const drill of lesson.drills) add(kept(lesson.id, drill), lesson.title);
      for (const step of lesson.steps)
        for (const block of step.blocks) {
          if (block.kind === "what-if")
            add(
              {
                id: `${lesson.id}.${block.whatIf.id}`,
                questions: [],
                whatIf: block.whatIf,
                tags: tagsOf(block.whatIf.start.table),
              },
              lesson.title,
            );
          const asked =
            block.kind === "question"
              ? [{ question: block.question, table: step.table }]
              : block.kind === "what-if"
                ? [block.whatIf.start, ...block.whatIf.twists]
                : [];
          for (const { question, table } of asked) {
            const id = `${lesson.id}.${question.id}`;
            if (byId.has(id)) continue;
            byId.set(id, {
              id,
              ...(table ? { table } : {}),
              questions: [question],
              tags: table ? tagsOf(table) : { level: 1 },
            });
          }
        }
    }
    for (const drill of module.checkpoint) add(kept(module.id, drill), module.title);
  }
  // "bank-multiway"'s answers are kept as "bank.multiway/<drill>".
  for (const { id, title, drills } of bank)
    for (const drill of drills) add(kept(id.replace(/^bank-/, "bank."), drill), title);
  return { pool, byId, whatIfs };
}

/** What a spot is, read off its line without dealing it: enough for the filters. */
export function tagsOf({ spot, at }: SpotAt): DrillTags {
  const { line, hero, villains, blinds = [1, 2], stack = 200 } = spot;
  const street =
    at?.street ?? (line.river ? "river" : line.turn ? "turn" : line.flop ? "flop" : "pre");
  const upTo = (["pre", "flop", "turn", "river"] as const).slice(
    0,
    ["pre", "flop", "turn", "river"].indexOf(street) + 1,
  );
  const live = new Set<Position>([hero]);
  let raises = 0;
  for (const s of upTo) {
    const acts = (s === "pre" ? line.pre : (line[s]?.acts ?? "")).split(",").map((a) => a.trim());
    for (const act of at?.street === s ? acts.slice(0, at.acts) : acts) {
      const [who, verb] = act.split(/\s+/) as [Position, string];
      if (!who) continue;
      if (verb === "fold") live.delete(who);
      else live.add(who);
      if (s === "pre" && (verb === "raise" || verb === "allin")) raises++;
    }
  }
  const others = [...live].filter((p) => p !== hero);
  const players = [
    ...new Set(
      others.flatMap((p): PlayerType[] => {
        const type = villains[p]?.type;
        return type && type !== "unknown" ? [type] : [];
      }),
    ),
  ];
  const deepest = Math.max(0, ...others.map((p) => villains[p]?.stack ?? stack));
  const deep = Math.min(stack, deepest || stack) / blinds[1];
  const tags: DrillTags = {
    level: 2,
    street,
    depth: deep <= 60 ? "short" : deep >= 150 ? "deep" : "normal",
    ...(players.length ? { players } : {}),
  };
  if (street === "pre" || !others.length) return tags;
  const after = others.filter((p) => inPosition(hero, p)).length;
  return {
    ...tags,
    multiway: others.length > 1,
    pot:
      spot.bombPot === undefined
        ? (["limped", "single", "3bet", "4bet"] as const)[Math.min(raises, 3)]
        : "bomb",
    position: after === others.length ? "in" : after === 0 ? "out" : "middle",
  };
}

/**
 * The `most` worth going over again out of everything that's come back: what was missed, what's
 * about something they're weak at, what's waited longest, and not five of the same idea. The rest
 * are still there tomorrow, when these aren't.
 */
export function lookAgain(
  catalog: Catalog,
  progress: ItemProgress[],
  strengths: ConceptStrength[],
  now: number,
  most: number,
): DrillItem[] {
  const need = new Map(strengths.map((c) => [c.concept, weakness(c)]));
  const left = progress.flatMap((p) => {
    const item = p.dueAt !== null && p.dueAt <= now ? catalog.byId.get(p.item) : undefined;
    if (!item) return [];
    const concepts = conceptsOf(item);
    const worth =
      3 * (1 - p.score) +
      2 * Math.max(0, ...concepts.map((c) => need.get(c) ?? 0)) +
      Math.min(1, (now - (p.dueAt as number)) / (14 * DAY)) -
      // A lesson's question with no hand to it leaned on the page it was on.
      (item.table || item.whatIf || p.kind === "drill" ? 0 : 1);
    return [{ item, concepts, spot: spotOf(item), worth }];
  });
  const picked: typeof left = [];
  const times = new Map<string, number>();
  while (left.length && picked.length < most) {
    const value = (e: (typeof left)[number]) =>
      e.worth -
      Math.max(0, ...e.concepts.map((c) => times.get(c) ?? 0)) -
      (e.spot && picked.some((x) => x.spot === e.spot) ? 2 : 0);
    let best = 0;
    left.forEach((e, i) => {
      if (value(e) > value(left[best] as typeof e)) best = i;
    });
    const [next] = left.splice(best, 1);
    if (!next) break;
    picked.push(next);
    for (const c of next.concepts) times.set(c, (times.get(c) ?? 0) + 1);
  }
  return interleave(picked.map((e) => e.item));
}

export const countFits = (pool: DrillItem[], filters: DrillFilters) =>
  pool.reduce((n, item) => n + (fits(item, filters) ? 1 : 0), 0);

// ---- a session's address, so a reload or a shared link asks the same ----

const LISTS = ["concepts", "players", "street", "depth", "position", "pot"] as const;

export function filtersTo(filters: DrillFilters): URLSearchParams {
  const q = new URLSearchParams();
  for (const key of LISTS) if (filters[key]?.length) q.set(key, filters[key].join("."));
  if (filters.multiway !== undefined) q.set("way", filters.multiway ? "multi" : "two");
  return q;
}
export function filtersIn(q: URLSearchParams): DrillFilters {
  const out: Record<string, unknown> = {};
  for (const key of LISTS) {
    const list = q.get(key)?.split(".").filter(Boolean);
    if (list?.length) out[key] = list;
  }
  if (q.has("way")) out.multiway = q.get("way") === "multi";
  return out as DrillFilters;
}
