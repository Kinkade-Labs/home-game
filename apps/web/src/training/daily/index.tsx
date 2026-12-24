/**
 * The daily Stack Builder.
 *
 *   /training/daily                   today, your days and the group's week
 *   /training/daily/play              the run
 *   /training/daily/:date/play        finishing yesterday's
 *   /training/daily/:date             how a day went
 *   /training/daily/:date/:n          one of its hands, gone over
 *   /training/daily/:date/:n/again    playing it again for practice
 */
import { HANDS, isDay } from "@home-game/training/stack";
import { useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useMe } from "../../me";
import "../../styles/training-daily.css";
import { AgainPage } from "./again";
import { PAGE, useReview } from "./data";
import { useGrades } from "./grading";
import { HandReview } from "./hand-review";
import { Problem } from "./parts";
import { PlayPage } from "./play";
import { ResultPage } from "./result";
import { TodayPage } from "./today";

export default function Daily() {
  const { pathname } = useLocation();
  const [first, second, third] = pathname.slice(PAGE.length).split("/").filter(Boolean);
  useEffect(() => {
    document.title = "Stack Builder · Home Game";
    void pathname;
    if (!navigator.userAgent.includes("jsdom")) scrollTo(0, 0);
  }, [pathname]);
  if (!first) return <TodayPage />;
  if (first === "play") return <PlayPage />;
  if (!isDay(first)) return <Navigate to={PAGE} replace />;
  if (second === "play") return <PlayPage key={first} date={first} />;
  return <Past key={first} date={first} hand={second} again={third === "again"} />;
}

function Past({ date, hand, again }: { date: string; hand?: string; again: boolean }) {
  const { me } = useMe();
  const { data, error, reload } = useReview(date);
  const grades = useGrades(me?.username ?? "", data);
  if (!data)
    return error ? (
      <Problem text={error} onRetry={reload} />
    ) : (
      <p className="tr tr-wait">Dealing…</p>
    );
  if (hand === undefined) return <ResultPage review={data} grades={grades} date={date} />;
  const n = Number(hand) - 1;
  if (!Number.isInteger(n) || n < 0 || n >= HANDS)
    return <Navigate to={`${PAGE}/${date}`} replace />;
  if (again) return <AgainPage key={n} review={data} date={date} n={n} />;
  const here = data.hands[n];
  if (!here?.actions) return <Navigate to={`${PAGE}/${date}`} replace />;
  return (
    <HandReview
      key={n}
      hand={here}
      graded={grades[n] ?? null}
      date={date}
      nav={
        <>
          <Link className="tr-btn" to={`${PAGE}/${date}/${n + 1}/again`}>
            Play it again
          </Link>
          <Link
            className="tr-btn primary"
            to={`${PAGE}/${date}${n + 1 < HANDS ? `/${n + 2}` : ""}`}
          >
            {n + 1 < HANDS ? "Next hand" : "Back to the day"}
          </Link>
        </>
      }
    />
  );
}
