/** A picked session, and a what-if on its own: both go through the same drill player as a lesson's reps. */
import { pickSession } from "@home-game/training/drills";
import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useMe } from "../../me";
import { useContent } from "../content";
import { DrillPlayer } from "../drills";
import { readDrills, useProgress } from "../progress";
import { type Catalog, filtersIn, lookAgain } from "./catalog";
import { leftToday, useItems } from "./items";
import { filterWords } from "./words";

/** Only the last session is kept. */
const SLOT = "session";

export const newSeed = () => Math.floor(Math.random() * 1_000_000_000);

export function DrillSession({ catalog }: { catalog: Catalog }) {
  const [q] = useSearchParams();
  const items = useItems();
  // Keyed by its address, so "ten more" is a new session and not the old one's end.
  if (!items) return <p className="tr tr-wait">Shuffling…</p>;
  return <Session key={q.toString()} catalog={catalog} q={q} progress={items} />;
}

function Session({
  catalog,
  q,
  progress,
}: {
  catalog: Catalog;
  q: URLSearchParams;
  progress: NonNullable<ReturnType<typeof useItems>>;
}) {
  const { glossary } = useContent();
  const { concepts } = useProgress();
  const { me } = useMe();
  const who = me?.username ?? "";
  const due = q.has("due");
  const size = Math.max(1, Math.min(40, Number(q.get("n")) || 10));
  const filters = filtersIn(q);
  // Picked once: answering doesn't deal a different session under you.
  const [items] = useState(() => {
    // Left halfway: the same hands again, though what's rusty has moved on since.
    const kept = readDrills(who, SLOT, q.toString())?.items;
    const same = kept?.flatMap((id) => catalog.byId.get(id) ?? []);
    if (kept && same?.length === kept.length) return same;
    const now = Date.now();
    if (due)
      return lookAgain(catalog, progress, concepts, now, Math.min(size, leftToday(progress, now)));
    return pickSession({
      items: catalog.pool,
      progress,
      ...(concepts.length ? { concepts } : {}),
      filters,
      size,
      seed: Number(q.get("seed")) || 1,
      now,
    });
  });
  if (due && !items.length) return <Navigate to="/training/drills" replace />;
  const next = new URLSearchParams(q);
  next.set("seed", String(newSeed()));
  const about = filterWords(filters, glossary);
  return (
    <DrillPlayer
      title={due ? "Worth another look" : about || "Mixed session"}
      items={items}
      // Picked again each time: whatever you've answered isn't due any more.
      keep={due ? undefined : { as: SLOT, of: q.toString() }}
      exit="/training/drills"
      then={due ? undefined : { label: "Another set", to: `/training/drills/run?${next}` }}
    />
  );
}

export function WhatIfSession({ catalog }: { catalog: Catalog }) {
  const [q] = useSearchParams();
  const at = catalog.whatIfs.findIndex((w) => w.item.id === q.get("w"));
  const run = catalog.whatIfs[at];
  if (!run) return <Navigate to="/training/drills" replace />;
  const next = catalog.whatIfs[(at + 1) % catalog.whatIfs.length];
  return (
    <DrillPlayer
      key={run.item.id}
      title="What if"
      items={[run.item]}
      exit="/training/drills"
      then={
        next && next !== run
          ? { label: "Another what-if", to: whatIfPath(next.item.id) }
          : undefined
      }
    />
  );
}

export const whatIfPath = (id: string) => `/training/drills/what-if?w=${encodeURIComponent(id)}`;
