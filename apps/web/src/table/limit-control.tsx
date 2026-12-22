/**
 * The limit bet control (3A, 4A): one size a round, so three taps and nothing to size. A line says
 * what you face and the size ("Marcus bets $4 · Big bet $4 · 3 raises left"), then Fold / Call $4
 * / Raise to $8. Checked to you, it's Check / Bet $4 (no Fold); at the cap the raise reads
 * Capped. Stud's low card gets Bring in $1 / Complete to $2. Desktop keys: F fold, C call or
 * check (or bring in), R raise, bet or complete.
 *
 * Like the no-limit control it stays drawn between your turns, slid away, and springs up when
 * your turn comes (the root's `data-turn`). The logic is `limitFace`, tested on its own.
 */
import type { Action, Options } from "@home-game/dealer";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { tableAmount } from "../money";

type BetOptions = Extract<Options, { kind: "bet" }>;
type BringInOptions = Extract<Options, { kind: "bring-in" }>;
export type LimitOptions = BetOptions | BringInOptions;

/** The round's limit: its size, the bets made so far and the cap (the view's `hand.limit`). */
export interface LimitRound {
  size: number;
  bets: number;
  cap: number;
  bet: "small" | "big";
}

export interface LimitButton {
  verb: string;
  amount: string;
  action: Action | null;
}

/** What each of the three buttons says and does. */
export interface LimitFace {
  /** Null: nothing to fold (checked to you, or the bring-in). */
  fold: LimitButton | null;
  call: LimitButton;
  raise: LimitButton;
  /** "Small bet $2 · 3 raises left", "Big bet $4 · capped". */
  size: string;
}

/** The three buttons for your options in a limit round. */
export function limitFace(options: LimitOptions, round: LimitRound | null): LimitFace {
  if (options.kind === "bring-in") {
    return {
      fold: null,
      call: { verb: "Bring in", amount: tableAmount(options.amount), action: { type: "bring-in" } },
      raise: options.canComplete
        ? {
            verb: "Complete to",
            amount: tableAmount(options.completeTo),
            action: { type: "bet", to: options.completeTo },
          }
        : { verb: "Complete", amount: "", action: null },
      size: `Bring-in ${tableAmount(options.amount)} · small bet ${tableAmount(options.completeTo)}`,
    };
  }
  const word = round?.bet === "big" ? "Big bet" : "Small bet";
  const sizeText = `${word} ${tableAmount(round?.size ?? options.minTo)}`;
  const capped = !!round && round.bets >= round.cap;
  const left = round ? Math.max(0, round.cap - round.bets) : 0;
  const call: LimitButton = options.canCheck
    ? { verb: "Check", amount: "", action: { type: "check" } }
    : { verb: "Call", amount: tableAmount(options.toCall), action: { type: "call" } };
  const raise: LimitButton = options.canRaise
    ? {
        verb: options.opening ? (options.canCheck ? "Bet" : "Complete to") : "Raise to",
        amount: tableAmount(options.minTo),
        action: { type: options.opening ? "bet" : "raise", to: options.minTo },
      }
    : { verb: capped ? "Capped" : options.canCheck ? "Bet" : "Raise", amount: "", action: null };
  return {
    fold: options.canCheck ? null : { verb: "Fold", amount: "", action: { type: "fold" } },
    call,
    raise,
    size: `${sizeText} · ${
      options.canCheck && options.opening
        ? "nothing bet yet"
        : capped
          ? "capped"
          : `${left} ${left === 1 ? "raise" : "raises"} left`
    }`,
  };
}

export function LimitControl({
  options,
  round,
  what,
  primary = "raise",
  active,
  onAct,
}: {
  options: LimitOptions;
  round: LimitRound | null;
  /** What you face, on the left of the line ("Marcus bets $4", "Before the first draw"). */
  what: ReactNode;
  /** Which button is the amber one: the raise (stud, 3A) or the call (draw, 4A). */
  primary?: "raise" | "call";
  active: boolean;
  onAct: (action: Action) => void;
}) {
  const face = limitFace(options, round);
  const [sent, setSent] = useState(false);
  const [pressed, setPressed] = useState<"fold" | "call" | "raise" | null>(null);
  const flash = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (flash.current) clearTimeout(flash.current);
    },
    [],
  );
  const act = useCallback(
    (which: "fold" | "call" | "raise", action: Action | null) => {
      if (!action || sent || !active) return;
      setPressed(which);
      if (flash.current) clearTimeout(flash.current);
      flash.current = setTimeout(() => setPressed(null), 140);
      setSent(true);
      onAct(action);
    },
    [sent, active, onAct],
  );

  // ---- desktop keys ----
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.matches?.("input, textarea, select")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (matchMedia("(max-width:760px)").matches) return;
      const k = e.key.toLowerCase();
      if (k === "f" && face.fold) act("fold", face.fold.action);
      else if (k === "c") act("call", face.call.action);
      else if (k === "r") act("raise", face.raise.action);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const cls = (which: "fold" | "call" | "raise", base: string) =>
    ["btn", base, primary === which ? "primary go" : "", pressed === which ? "pressed" : ""]
      .filter(Boolean)
      .join(" ");
  const disabled = sent || !active;

  return (
    <div
      className="betbar limbar"
      id="betbar"
      inert={!active || undefined}
      aria-hidden={!active}
      data-primary={primary}
    >
      <div className="lim">
        <span className="what">{what}</span>
        <span className="r">{face.size}</span>
      </div>
      <div className={face.fold ? "acts3" : "acts3 two"}>
        {face.fold ? (
          <button
            type="button"
            className={cls("fold", "fold")}
            id="fold"
            disabled={disabled}
            onClick={() => act("fold", face.fold?.action ?? null)}
          >
            Fold <kbd>F</kbd>
          </button>
        ) : null}
        <button
          type="button"
          className={cls("call", "call")}
          id="call"
          disabled={disabled || !face.call.action}
          onClick={() => act("call", face.call.action)}
        >
          <span className="what">
            <span>{face.call.verb}</span>
            {face.call.amount ? <b>{face.call.amount}</b> : null}
          </span>
          <kbd>C</kbd>
        </button>
        <button
          type="button"
          className={cls("raise", "raise")}
          id="raise"
          disabled={disabled || !face.raise.action}
          onClick={() => act("raise", face.raise.action)}
        >
          <span className="what">
            <span>{face.raise.verb}</span>
            {face.raise.amount ? <b>{face.raise.amount}</b> : null}
          </span>
          <kbd>R</kbd>
        </button>
      </div>
    </div>
  );
}
