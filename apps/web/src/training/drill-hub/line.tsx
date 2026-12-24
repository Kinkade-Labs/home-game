/** The drills' line on the path: what's worth another look, when something is. */
import { useProgress } from "../progress";
import { plural } from "../words";
import { leftToday, useItems } from "./items";

const ABOUT = "Reps on whatever's rusty, or whatever you pick";

export default function DrillsLine() {
  return useProgress().due ? <Again /> : ABOUT;
}

function Again() {
  const { due } = useProgress();
  const items = useItems();
  const n = items ? Math.min(due, leftToday(items, Date.now())) : 0;
  return n ? <em>{plural(n, "hand")} worth another look</em> : ABOUT;
}
