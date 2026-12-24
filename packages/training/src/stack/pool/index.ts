/**
 * Every setup the days are dealt from. A file here holds a few; add yours to `POOL`. Never import
 * this from the browser: it's everybody's cards. ../AUTHORING.md says how to write one.
 */
import type { StackSetup } from "../types";
import { OPENERS } from "./openers";

export const POOL: readonly StackSetup[] = [...OPENERS];

export const setupById = (id: string): StackSetup | null => POOL.find((s) => s.id === id) ?? null;
