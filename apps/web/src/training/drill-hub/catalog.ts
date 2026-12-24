/**
 * Everything there is to drill, out of whatever modules have loaded: each lesson's drills, the
 * checkpoints, the lessons' what-ifs, and (only for going over again) the questions inside lessons,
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
import type { DrillFilters, ItemProgress } from "@home-game/training/drills";
import { dueItems, fits } from "@home-game/training/drills";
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

export function catalogOf(modules: readonly Module[]): Catalog {
  const pool: DrillItem[] = [];
  const byId = new Map<string, DrillItem>();
  const whatIfs: RunOption[] = [];
  const add = (item: DrillItem, where: string) => {
    // A drill's id is only its lesson's own. Two lessons with the same one: the second is told apart.
    const own = byId.has(item.id) ? { ...item, id: `${where}/${item.id}` } : item;
    if (byId.has(own.id)) return;
    byId.set(own.id, own);
    pool.push(own);
    if (own.whatIf)
      whatIfs.push({
        title: own.whatIf.title,
        from: where,
        item: own.questions.length
          ? { ...own, id: `${own.id}.${own.whatIf.id}`, questions: [] }
          : own,
      });
  };
  for (const module of modules) {
    for (const lesson of module.lessons) {
      for (const drill of lesson.drills) add(drill, lesson.title);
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
    for (const drill of module.checkpoint) add(drill, module.title);
  }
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
    pot: (["limped", "single", "3bet", "4bet"] as const)[Math.min(raises, 3)],
    position: after === others.length ? "in" : after === 0 ? "out" : "middle",
  };
}

/** What's ready to come back that's still in the curriculum, and the math kinds that are. */
export function dueIn(catalog: Catalog, progress: ItemProgress[], now: number) {
  const due = dueItems(progress, now);
  return {
    items: due.flatMap((p) => catalog.byId.get(p.item) ?? []),
    math: due.flatMap((p) => (p.item.startsWith("math:") ? [p.item.slice(5)] : [])),
  };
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
