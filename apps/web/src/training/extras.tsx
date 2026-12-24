/**
 * What lives beside the path. Each is a page of its own at /training/<path>, in its own chunk:
 * give one a `Page` and it gets its route and its line on the path page; without one it isn't there.
 * `full` pages take the whole screen (a table), the others sit under Home's header.
 */
import { type ComponentType, type LazyExoticComponent, lazy } from "react";

export interface Extra {
  path: string;
  title: string;
  /** One line: what it's for. */
  about: string;
  /** Said instead of `about` once it's loaded: where you are with it today. */
  Line?: LazyExoticComponent<ComponentType>;
  Page?: LazyExoticComponent<ComponentType> | ComponentType;
  full?: boolean;
}

export const EXTRAS: Extra[] = [
  {
    path: "daily",
    title: "Stack Builder",
    about: "Five hands a day, the same five for everybody",
    Page: lazy(() => import("./daily")),
    Line: lazy(() => import("./daily/line")),
    full: true,
  },
  {
    path: "drills",
    title: "Drills",
    about: "Reps on whatever's rusty, or whatever you pick",
    Page: lazy(() => import("./drill-hub")),
    Line: lazy(() => import("./drill-hub/line")),
    full: true,
  },
  {
    path: "arena",
    title: "Arena",
    about: "Seat the types you want and go and play them",
    Page: lazy(() => import("./arena/setup")),
    full: true,
  },
  {
    path: "tools",
    title: "Tools",
    about: "Ranges, equity, odds, outs, stacks and combos",
    Page: lazy(() => import("./tools")),
  },
];
