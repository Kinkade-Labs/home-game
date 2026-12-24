/**
 * The curated ways through the curriculum (`FRIDAY` and `DOORS` in the training package's
 * content/routes.ts). The one you're on is in the address (`?route=an-hour-before-friday`), so a
 * reload or a link keeps it, and this browser remembers it so "Carry on" does too.
 */
import type { ModuleOutline } from "@home-game/training/outline";
import { DOORS, FRIDAY } from "@home-game/training/routes";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { allLessons, type Found, lessonPath, useContent } from "./content";
import { type Progress, useProgress } from "./progress";

export interface Route {
  /** What the address calls it: its name, so it needs no other id. */
  id: string;
  title: string;
  lessons: Found[];
}

/** What the address calls a route. */
export const slug = (words: string) =>
  words
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ROUTES = [
  { title: FRIDAY.title, lessons: FRIDAY.lessons },
  ...DOORS.map((d) => ({ title: d.you, lessons: d.lessons })),
].map((r) => ({ ...r, id: slug(r.title) }));

/** A route with the lessons of it there are; null when there's no such thing. */
export function routeOf(modules: ModuleOutline[], id: string): Route | null {
  const route = ROUTES.find((r) => r.id === id);
  if (!route) return null;
  const all = allLessons(modules);
  const lessons = route.lessons.flatMap((l) => all.find((x) => x.lesson.id === l) ?? []);
  return lessons.length ? { ...route, lessons } : null;
}

/** A lesson's address on a route, or its plain one. */
export const onRoute = (path: string, route: Pick<Route, "id"> | null) =>
  route ? `${path}?route=${route.id}` : path;

/**
 * Where a route goes after one of its lessons: the next you haven't done, then any you skipped.
 * With all of them done it's over once the one that finished it is; read again, it runs in order.
 */
export function nextOn(route: Route, id: string, done: Progress["lessons"]): Found | null {
  const { lessons } = route;
  const at = lessons.findIndex((l) => l.lesson.id === id);
  const doneAt = (l: Found) => done[l.lesson.id]?.doneAt ?? 0;
  const open = [...lessons.slice(at + 1), ...lessons.slice(0, at)].find((l) => !doneAt(l));
  if (open) return open;
  const here = lessons[at];
  if (here && lessons.every((l) => l === here || doneAt(l) < doneAt(here))) return null;
  return lessons[at + 1] ?? null;
}

export interface OnRoute {
  route: Route;
  /** "2 of 5, An hour before Friday". */
  says: string;
  next: Found | null;
}

/** The route in the address, when this lesson is on it. */
export function useRoute(lesson: string | undefined): OnRoute | null {
  const [q] = useSearchParams();
  const { modules } = useContent();
  const { lessons } = useProgress();
  const id = q.get("route");
  return useMemo(() => {
    const route = id && lesson ? routeOf(modules, id) : null;
    const at = route?.lessons.findIndex((l) => l.lesson.id === lesson) ?? -1;
    if (!route || !lesson || at < 0) return null;
    return { route, says: placeOn(route, at), next: nextOn(route, lesson, lessons) };
  }, [id, lesson, modules, lessons]);
}

const placeOn = (route: Route, at: number) =>
  route.lessons.length > 1 ? `${at + 1} of ${route.lessons.length}, ${route.title}` : route.title;

/** After a lesson: "2 of 5, An hour before Friday.", or that it's the end of it. */
export function sayRoute({ route, says, next }: OnRoute) {
  if (next) return `${says}.`;
  const n = route.lessons.length;
  const words = ["", "", "", "three", "four", "five", "six", "seven"][n] ?? n;
  const all = n === 1 ? "the one" : n === 2 ? "both of them" : `all ${words} of them`;
  return `${route.title}. That's ${all}.`;
}

export const routePath = (route: Route, { module, lesson }: Found) =>
  onRoute(lessonPath(module.id, lesson.id), route);

// ---- the one you were on ----

const key = (who: string) => `training:route:${who}`;
export function keepRoute(who: string, id: string) {
  try {
    localStorage.setItem(key(who), id);
  } catch {
    // "Carry on" goes by the path instead.
  }
}
function readRoute(who: string): string {
  try {
    return localStorage.getItem(key(who)) ?? "";
  } catch {
    return "";
  }
}

/** Where to carry on when the last lesson you were in was on a route that isn't over. */
export function carryOn(
  who: string,
  modules: ModuleOutline[],
  done: Progress["lessons"],
): (OnRoute & { next: Found }) | null {
  const route = routeOf(modules, readRoute(who));
  const [last] = allLessons(modules)
    .filter((l) => done[l.lesson.id])
    .sort((a, b) => (done[b.lesson.id]?.updatedAt ?? 0) - (done[a.lesson.id]?.updatedAt ?? 0));
  if (!route || !last || !route.lessons.some((l) => l.lesson.id === last.lesson.id)) return null;
  const next = done[last.lesson.id]?.doneAt ? nextOn(route, last.lesson.id, done) : last;
  if (!next || done[next.lesson.id]?.doneAt) return null;
  const at = route.lessons.findIndex((l) => l.lesson.id === next.lesson.id);
  return { route, says: placeOn(route, at), next };
}
