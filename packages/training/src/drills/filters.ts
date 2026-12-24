/** The drill picker: what there is to choose from, and whether a drill fits what was chosen. */
import type { ConceptId, DrillItem, Question } from "../content/types";
import type { DrillFilters, FilterOption, FilterOptions } from "./types";

const questionsOf = (item: DrillItem): Question[] => [
  ...item.questions,
  ...(item.whatIf
    ? [item.whatIf.start.question, ...item.whatIf.twists.map((t) => t.question)]
    : []),
];

/** What a drill is about, the main one first. */
export function conceptsOf(item: DrillItem): ConceptId[] {
  return [...new Set(questionsOf(item).flatMap((q) => q.concepts))];
}

/** The hand it's asked about; undefined for a question with no table. */
export function spotOf(item: DrillItem): string | undefined {
  return (item.table ?? item.whatIf?.start.table)?.spot.id;
}

/** The tag headings that hold one value each. */
const SINGLE = ["depth", "position", "street", "pot", "level"] as const;

export function fits(item: DrillItem, filters: DrillFilters): boolean {
  const { tags } = item;
  const any = <T>(wanted: readonly T[] | undefined, has: readonly T[]) =>
    !wanted?.length || wanted.some((w) => has.includes(w));
  return (
    any(filters.concepts, conceptsOf(item)) &&
    any(filters.players, tags.players ?? []) &&
    SINGLE.every((key) =>
      any<string | number>(filters[key], tags[key] === undefined ? [] : [tags[key]]),
    ) &&
    (filters.multiway === undefined || filters.multiway === (tags.multiway ?? false))
  );
}

const ORDER = {
  players: ["nit", "reg", "rec", "station", "whale", "maniac", "unknown"],
  depth: ["short", "normal", "deep"],
  position: ["in", "middle", "out"],
  street: ["pre", "flop", "turn", "river"],
  pot: ["limped", "single", "3bet", "4bet", "bomb"],
  level: [1, 2, 3],
  multiway: [false, true],
} as const;

/** The choices some of these drills have, in the order you'd list them; concepts, most drills first. */
export function filtersFrom(items: DrillItem[]): FilterOptions {
  const count = <T>(values: (item: DrillItem) => readonly T[]) => {
    const counts = new Map<T, number>();
    for (const item of items)
      for (const value of new Set(values(item))) counts.set(value, (counts.get(value) ?? 0) + 1);
    return counts;
  };
  const listed = <T>(order: readonly T[], values: (item: DrillItem) => readonly T[]) => {
    const counts = count(values);
    return order.flatMap((value): FilterOption<T>[] => {
      const n = counts.get(value);
      return n ? [{ value, count: n }] : [];
    });
  };
  const one = <T>(value: T | undefined) => (value === undefined ? [] : [value]);
  return {
    concepts: [...count(conceptsOf)]
      .map(([value, n]) => ({ value, count: n }))
      .sort((a, b) => b.count - a.count || (a.value < b.value ? -1 : 1)),
    players: listed(ORDER.players, (i) => i.tags.players ?? []),
    depth: listed(ORDER.depth, (i) => one(i.tags.depth)),
    position: listed(ORDER.position, (i) => one(i.tags.position)),
    street: listed(ORDER.street, (i) => one(i.tags.street)),
    pot: listed(ORDER.pot, (i) => one(i.tags.pot)),
    level: listed(ORDER.level, (i) => one(i.tags.level)),
    multiway: listed<boolean>(ORDER.multiway, (i) => [i.tags.multiway ?? false]),
  };
}
