/**
 * The table's short questions before a hand, in the run-it-twice bar's shape (1C): they spring up
 * over the act-ahead bar with a clock running down to the table's deadline.
 *
 * - **Sit this one out?** (2A): before each hand that isn't the main game. You're in unless you
 *   tap; tapping again ("I'm in") undoes it until the hand deals. A dealer's-choice pick asks too,
 *   unless it's Hold'em: once for its whole orbit, or before each hand of a bomb pot.
 * - **Straddle?**: when you may straddle this hand (left of the big blind first, then each next
 *   player, up to the game's limit). Silence is a no. A fuller design is coming (design 4).
 */
import { useEffect, useRef, useState } from "react";
import { tableAmount } from "../money";
import { seconds, useLeft } from "./clock";
import { play } from "./sound";

/** The bar running down to a server-time deadline (`total`: how long the question was open). */
function Drain({ deadline, offset, total }: { deadline: number; offset: number; total: number }) {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof el.animate !== "function") return;
    const left = Math.max(0, deadline - (Date.now() + offset));
    const a = el.animate(
      [{ transform: `scaleX(${Math.min(1, left / total)})` }, { transform: "scaleX(0)" }],
      { duration: left, fill: "forwards" },
    );
    return () => a.cancel();
  }, [deadline, offset, total]);
  return (
    <div className="rit-clock">
      <i ref={bar} />
    </div>
  );
}

export interface SitOutAsk {
  /** What the next hand is: "PLO bomb pot · $5 ante", "2-7 triple draw · hand 1 of 8". */
  what: string;
  deadline: number;
  /** You've said you're sitting it out. */
  out: boolean;
  /** The answer is for the whole orbit. */
  orbit?: boolean;
}

export function SitOutBar({
  ask,
  offset,
  total = 6000,
  onAnswer,
}: {
  ask: SitOutAsk | null;
  offset: number;
  total?: number;
  /** `out`: sit this one out (true), or back in (false). */
  onAnswer: (out: boolean) => void;
}) {
  const left = useLeft(ask?.deadline ?? null, offset);
  // The answer shows at once; the table's view catches up.
  const [mine, setMine] = useState<boolean | null>(null);
  const out = mine ?? ask?.out ?? false;
  const it = ask?.orbit ? "this orbit" : "this one";
  const key = ask ? `${ask.what}:${ask.deadline}` : "";
  useEffect(() => {
    void key;
    setMine(null);
  }, [key]);
  return (
    <div
      className="ritbar askbar"
      id="sitbar"
      role="dialog"
      aria-label={`Sit ${it} out?`}
      data-out={out || undefined}
      inert={!ask || undefined}
    >
      <div className="rit-q">
        <span className="ask-what">
          <span className="rit-tag">Next hand</span>
          <b>{ask?.what ?? ""}</b>
        </span>
        <button
          type="button"
          className={out ? "btn primary" : "btn"}
          aria-pressed={out}
          onClick={() => {
            play("ui");
            setMine(!out);
            onAnswer(!out);
          }}
        >
          {out ? "I'm in" : `Sit ${it} out`}
        </button>
      </div>
      {ask ? <Drain deadline={ask.deadline} offset={offset} total={total} /> : null}
      <p className="ask-fine">
        {out ? `You're sitting ${it} out` : "You're in unless you tap"}
        {left !== null ? (
          <>
            {" · deals in "}
            <span className="fig">{seconds(left)}s</span>
          </>
        ) : null}
      </p>
    </div>
  );
}

export interface StraddleOffer {
  /** What the straddle puts out: twice the last blind or straddle. */
  amount: number;
  /** 1 for a straddle, 2 for a re-straddle, 3 for a triple. */
  level: number;
  deadline: number;
}

const LEVEL = ["Straddle", "Straddle", "Re-straddle", "Triple straddle"];

export function StraddleBar({
  offer,
  offset,
  total = 5000,
  onAnswer,
}: {
  offer: StraddleOffer | null;
  offset: number;
  total?: number;
  onAnswer: (yes: boolean) => void;
}) {
  const left = useLeft(offer?.deadline ?? null, offset);
  const [sent, setSent] = useState<boolean | null>(null);
  const key = offer ? `${offer.level}:${offer.deadline}` : "";
  useEffect(() => {
    void key;
    setSent(null);
  }, [key]);
  const word = LEVEL[offer?.level ?? 1] ?? "Straddle";
  const answer = (yes: boolean) => {
    if (sent !== null) return;
    play("ui");
    setSent(yes);
    onAnswer(yes);
  };
  return (
    <div
      className="ritbar askbar"
      id="straddlebar"
      role="dialog"
      aria-label={offer ? `${word} ${tableAmount(offer.amount)}?` : "Straddle?"}
      inert={!offer || undefined}
    >
      <div className="rit-q">
        <b>
          {word} <span className="fig">{offer ? tableAmount(offer.amount) : ""}</span>?
        </b>
        <span className="rit-tag">Before the deal · you act last before the flop</span>
        {left !== null ? <span className="rit-them fig">{seconds(left)}s</span> : null}
      </div>
      {offer ? <Drain deadline={offer.deadline} offset={offset} total={total} /> : null}
      <div className="rit-acts">
        <button
          type="button"
          className={sent === false ? "btn pressed" : "btn"}
          disabled={sent !== null}
          onClick={() => answer(false)}
        >
          No
        </button>
        <button
          type="button"
          className={sent === true ? "btn primary pressed" : "btn primary"}
          disabled={sent !== null}
          onClick={() => answer(true)}
        >
          {word} <span className="fig">{offer ? tableAmount(offer.amount) : ""}</span>
        </button>
      </div>
    </div>
  );
}
