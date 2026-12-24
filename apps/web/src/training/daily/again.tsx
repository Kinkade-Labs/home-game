/**
 * A hand of a day that's over, played again here for practice, and then gone over like the real
 * one. Nothing's sent and nothing counts.
 */
import type { Action } from "@home-game/dealer";
import type { StackReview } from "@home-game/protocol";
import { type Graded, playDeal } from "@home-game/training/stack";
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { PAGE } from "./data";
import { grade } from "./grading";
import { HandReview } from "./hand-review";
import { HandScreen } from "./hand-screen";

export function AgainPage({ review, date, n }: { review: StackReview; date: string; n: number }) {
  const hand = review.hands[n];
  const [actions, setActions] = useState<Action[]>([]);
  const [round, setRound] = useState(0);
  const [reading, setReading] = useState(false);
  const [graded, setGraded] = useState<Graded[] | null>(null);
  const played = useMemo(
    () => (hand ? playDeal({ deal: hand.deal, dice: hand.dice, actions }) : null),
    [hand, actions],
  );
  const again = useMemo(() => hand && { ...hand, actions }, [hand, actions]);
  useEffect(() => {
    if (!reading || !again) return;
    let live = true;
    grade(again).then((g) => live && setGraded(g));
    return () => {
      live = false;
    };
  }, [reading, again]);
  if (!hand || !again || !played) return <Navigate to={`${PAGE}/${date}`} replace />;

  const went = hand.actions !== null;
  const next = n + 1 < review.hands.length;
  const once = () => {
    setActions([]);
    setGraded(null);
    setReading(false);
    setRound((r) => r + 1);
    scrollTo(0, 0);
  };
  const more = (
    <button type="button" className="tr-btn" onClick={once}>
      Once more
    </button>
  );
  if (reading)
    return (
      <HandReview
        hand={again}
        graded={graded}
        date={date}
        practice
        nav={
          <>
            {more}
            {!went && next ? (
              <Link className="tr-btn primary" to={`${PAGE}/${date}/${n + 2}/again`}>
                Next hand
              </Link>
            ) : (
              <Link className="tr-btn primary" to={`${PAGE}/${date}`}>
                Back to the day
              </Link>
            )}
          </>
        }
      />
    );
  return (
    <HandScreen
      key={`${n}:${round}`}
      title={`Practice: hand ${n + 1}`}
      exit={went ? `${PAGE}/${date}/${n + 1}` : `${PAGE}/${date}`}
      stack={played.over?.stack ?? hand.deal.spot.stack ?? 0}
      played={played}
      before={actions.length || !went ? null : "Same cards, same people. Try something else."}
      onAct={(action) => setActions((a) => [...a, action])}
      after={
        played.over && {
          holds: hand.deal.holds,
          note: "Practice, so it doesn't count.",
          action: (
            <div className="two">
              {more}
              <button
                type="button"
                className="tr-btn primary"
                onClick={() => {
                  setReading(true);
                  scrollTo(0, 0);
                }}
              >
                What the coach says
              </button>
            </div>
          ),
        }
      }
    />
  );
}
