/**
 * Every setup the days are dealt from. A file here holds a few; add yours to `POOL`. Never import
 * this from the browser: it's everybody's cards. ../AUTHORING.md says how to write one.
 */
import type { StackSetup } from "../types";
import { DEFENCE } from "./defence";
import { OPENERS } from "./openers";
import { PRESSURE } from "./pressure";
import { STRADDLES } from "./straddles";
import { VALUE } from "./value";

export const POOL: readonly StackSetup[] = [
  ...OPENERS,
  ...DEFENCE,
  ...VALUE,
  ...PRESSURE,
  ...STRADDLES,
];

export const setupById = (id: string): StackSetup | null => POOL.find((s) => s.id === id) ?? null;
