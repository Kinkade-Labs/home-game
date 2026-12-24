/**
 * The bank: more hands for the spots our game deals most and the lessons drill least. Drills only,
 * no lesson. A set's id is its file's name; its answers are kept under `bank.<id>/<drill>`, so
 * neither ever changes. Not in `loadModules`: import it on its own.
 */
import type { DrillItem } from "../types";
import { BOMB_AND_STRADDLE } from "./bomb-and-straddle";
import { LIMPED } from "./limped";
import { MIDDLE_SEAT } from "./middle-seat";
import { MULTIWAY } from "./multiway";

export interface BankSet {
  id: string;
  title: string;
  drills: DrillItem[];
}

export const BANK: BankSet[] = [
  { id: "multiway", title: "Raised pots with a crowd", drills: MULTIWAY },
  { id: "limped", title: "Limped pots", drills: LIMPED },
  { id: "middle-seat", title: "Stuck in the middle", drills: MIDDLE_SEAT },
  {
    id: "bomb-and-straddle",
    title: "Bomb pots, straddles and short-handed",
    drills: BOMB_AND_STRADDLE,
  },
];
