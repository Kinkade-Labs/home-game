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
import { type Everything, useEverything } from "../content";
import { catalogOf } from "./catalog";
import { Hub } from "./hub";
import { MathRun } from "./math-run";
import { DrillSession, WhatIfSession } from "./session";
import "../../styles/training-tools.css";

export default function DrillsPage() {
  const { pathname } = useLocation();
  const what = pathname.split("/")[3] ?? "";
  useEffect(() => {
    document.title = "Drills · Home Game";
  }, []);
  // The math is made up as it goes: it needs none of the lessons.
  return what === "math" ? <MathRun /> : <Hands what={what} />;
}

/** The pages that deal hands from anywhere in the curriculum, once it's all here. */
function Hands({ what }: { what: string }) {
  const all = useEverything();
  const { modules } = all;
  const catalog = useMemo(() => (modules ? catalogOf(modules) : null), [modules]);
  if (what !== "run" && what !== "what-if") return <Hub catalog={catalog} coming={all} />;
  if (!catalog)
    return (
      <div className="tr tr-wait">
        <Coming all={all} />
      </div>
    );
  return what === "run" ? <DrillSession catalog={catalog} /> : <WhatIfSession catalog={catalog} />;
}

/** How much of the curriculum has arrived. */
export function Coming({ all }: { all: Everything }) {
  if (all.failed)
    return (
      <div className="dh-coming">
        <p>The hands didn't all load.</p>
        <button type="button" className="tr-btn" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    );
  return (
    <div className="dh-coming" role="status">
      <p>Getting the hands out…</p>
      <progress max={Math.max(1, all.of)} value={all.arrived} aria-label="Hands loaded" />
    </div>
  );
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
