/** The drills' line on the path: what's come due, when something has. */
import { useProgress } from "../progress";
import { plural } from "../words";

export default function DrillsLine() {
  const { due } = useProgress();
  if (!due) return "Reps on whatever's rusty, or whatever you pick";
  return (
    <em>
      {due > 99 ? "99+ hands" : plural(due, "hand")} {due === 1 ? "is" : "are"} ready to come back
    </em>
  );
}
