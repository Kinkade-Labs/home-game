/** What they've answered so far, and how much going over again a day is worth offering. */
import type { TrainingItems } from "@home-game/protocol";
import type { ItemProgress } from "@home-game/training/drills";
import { useEffect, useState } from "react";
import { get } from "../../api";

/** Every answer they've given, fresh each time it's shown. Null while it's coming; none if it can't. */
export function useItems(): ItemProgress[] | null {
  const [items, setItems] = useState<ItemProgress[] | null>(null);
  useEffect(() => {
    let live = true;
    get<TrainingItems>("/api/training/items")
      .then((r) => r.items ?? [])
      // Offline: the drills still work, they just can't tell what's rusty.
      .catch(() => [])
      .then((list) => live && setItems(list));
    return () => {
      live = false;
    };
  }, []);
  return items;
}

/** A week of lessons comes back as hundreds of hands. This many is a sitting; the rest wait their turn. */
export const A_DAY = 20;

/** How many more to offer today: what's been gone over since midnight comes off. */
export function leftToday(items: ItemProgress[], now: number): number {
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  const been = items.filter((i) => i.dueAt !== null && i.seen > 1 && i.lastAt >= midnight).length;
  return Math.max(0, A_DAY - been);
}
