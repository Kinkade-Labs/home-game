/**
 * /training/drills: what's due, a session of hands (mixed, or on whatever you pick), quick math
 * that never runs out, and the what-ifs on their own. Full screen, since that's how it's played.
 *
 *   /training/drills            the hub
 *   /training/drills/run?…      a session, by its filters, size and seed; ?due=1 is only what's due
 *   /training/drills/math?…     the math reps
 *   /training/drills/what-if?w= one what-if
 */
import type { TrainingItems } from "@home-game/protocol";
import type { ItemProgress } from "@home-game/training/drills";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { get } from "../../api";
import { useContent } from "../content";
import { catalogOf } from "./catalog";
import { Hub } from "./hub";
import { MathRun } from "./math-run";
import { DrillSession, WhatIfSession } from "./session";
import "../../styles/training-tools.css";

export default function DrillsPage() {
  const { pathname } = useLocation();
  const { modules } = useContent();
  const catalog = useMemo(() => catalogOf(modules), [modules]);
  const what = pathname.split("/")[3] ?? "";
  useEffect(() => {
    document.title = "Drills · Home Game";
  }, []);
  if (what === "math") return <MathRun />;
  if (what === "what-if") return <WhatIfSession catalog={catalog} />;
  return what === "run" ? <DrillSession catalog={catalog} /> : <Hub catalog={catalog} />;
}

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
