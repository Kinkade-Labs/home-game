/** The daily's line on the Training page: what today is for you. Quiet, and gone quiet once it's done. */
import type { StackHome } from "@home-game/protocol";
import { HANDS } from "@home-game/training/stack";
import { useEffect, useState } from "react";
import { money } from "../kit/spot";
import { loadToday } from "./data";

export default function DailyLine() {
  const [home, setHome] = useState<StackHome | null>(null);
  useEffect(() => {
    let live = true;
    loadToday().then(
      (h) => live && setHome(h),
      // It's only a line: the page is fine without it.
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);
  const run = home?.run;
  if (!home) return <>Five hands a day, the same five for everybody</>;
  if (!run) return <>Today's five hands are waiting</>;
  if (run.score !== null) return <>Today: {money(run.score)}</>;
  return (
    <>
      Hand {run.hand + 1} of {HANDS}, {money(run.stack)} in front of you
    </>
  );
}
