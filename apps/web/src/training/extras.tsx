/**
 * What lives beside the path. Each is a page of its own at /training/<path>, in its own chunk:
 * give one a `Page` and it gets its route and its line on the path page; without one it isn't there.
 * `full` pages take the whole screen (a table), the others sit under Home's header.
 */
import type { ComponentType, LazyExoticComponent } from "react";

export interface Extra {
  path: string;
  title: string;
  /** One line: what it's for. */
  about: string;
  Page?: LazyExoticComponent<ComponentType> | ComponentType;
  full?: boolean;
}

export const EXTRAS: Extra[] = [
  { path: "daily", title: "Stack Builder", about: "One hand a day, the same one for everybody" },
  { path: "drills", title: "Drills", about: "Reps on whatever's rusty, or whatever you pick" },
  { path: "arena", title: "Arena", about: "Seat the types you want and go and play them" },
  { path: "tools", title: "Tools", about: "Odds, equity, outs and combos" },
];
