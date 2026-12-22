/**
 * The bet control (1C): quick sizes with their amounts; − [ $ amount ] slider +; Fold and the amber
 * button that names itself (Call $45 / Raise to $90 / All in $262). The amount is always a field:
 * tap it and the number pad comes up, the old amount stays as the placeholder (and comes back if
 * you leave it empty), and every keystroke moves the button, the slider and the quick sizes; a note
 * in your turn row says what's off ("min raise $90"). Desktop keys: F fold, C check / call,
 * R raise, ↑/↓ size, Enter confirms. The logic is bet.ts.
 *
 * It stays on the table between your turns, slid away under the bar that says who's acting, and
 * springs up when your turn comes (the root's `data-turn`).
 */
import type { Action } from "@home-game/dealer";
import { useCallback, useEffect, useRef, useState } from "react";
import { playingForChips, tableAmount } from "../money";
import {
  amountText,
  buttonFor,
  clampAmount,
  cleanTyped,
  type QuickSize,
  type Spot,
  settleTyped,
  sliderPercent,
  stepAmount,
  typing,
} from "./bet";
import { SettingsIcon } from "./icons";
import { play } from "./sound";
import { reducedMotion, TUNE } from "./tune";

export function BetControl({
  spot,
  sizes,
  step,
  active,
  onSettings,
  onNote,
  onAct,
}: {
  spot: Spot;
  onSettings?: () => void;
  sizes: QuickSize[];
  /** − / + step, in cents. */
  step: number;
  /** It's your turn: the control is up and takes keys. */
  active: boolean;
  /** The turn row's note while you type ("min raise $90"), or null. */
  onNote: (note: { text: string; err: boolean } | null) => void;
  onAct: (action: Action) => void;
}) {
  const [amt, setAmtState] = useState(spot.call);
  const [pressed, setPressed] = useState<"go" | "fold" | null>(null);
  const [sent, setSent] = useState(false);
  // The field: what's typed, and whether you're in it.
  const [text, setText] = useState(amountText(spot.call));
  const [editing, setEditing] = useState(false);
  const amtRef = useRef(amt);
  amtRef.current = amt;
  const fieldRef = useRef<HTMLInputElement>(null);
  const chips = playingForChips();
  const cents = !chips && spot.unit % 100 !== 0;

  /** Sets the amount (the slider, − / +, a quick size, or leaving the field). */
  const setAmt = useCallback(
    (v: number, tapped = false) => {
      const a = clampAmount(spot, v);
      setAmtState(a);
      setText(amountText(a));
      // The figure springs as it's set by a tap (1C's bump).
      const f = fieldRef.current;
      if (tapped && f && typeof f.animate === "function" && !reducedMotion()) {
        f.animate([{ transform: "scale(.86)" }, { transform: "none" }], {
          duration: TUNE.ms.pop,
          easing: TUNE.ease.spring,
        });
      }
    },
    [spot],
  );

  // The press flash's timer, cleared if the control goes away first.
  const flash = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (flash.current) clearTimeout(flash.current);
      if (noteTimer.current) clearTimeout(noteTimer.current);
    },
    [],
  );
  const act = useCallback(
    (action: Action, which: "go" | "fold") => {
      if (sent || !active) return;
      setPressed(which);
      if (flash.current) clearTimeout(flash.current);
      flash.current = setTimeout(() => setPressed(null), 140);
      setSent(true);
      onNote(null);
      onAct(action);
    },
    [onAct, onNote, sent, active],
  );

  // While typing, the button names what's typed.
  const typed = editing ? typing(spot, text, amtRef.current) : null;
  const shown = typed ? typed.shown : amt;
  const face = buttonFor(spot, shown);
  const separateCheck = spot.toCall === 0 && spot.canRaise;
  const picking = separateCheck && face.action.type === "check";
  const nowFace = buttonFor(spot, amt);

  const go = useCallback(() => {
    // Typed but not yet left the field: what the button says is what goes.
    const v = editing ? settleTyped(spot, text, amtRef.current) : amtRef.current;
    act(buttonFor(spot, v).action, "go");
  }, [act, spot, editing, text]);
  const fold = useCallback(() => act({ type: "fold" }, "fold"), [act]);

  const showNote = (t: string, err: boolean) => onNote(t ? { text: t, err } : null);
  const hideNote = (after = 0) => {
    if (noteTimer.current) clearTimeout(noteTimer.current);
    if (after) noteTimer.current = setTimeout(() => onNote(null), after);
    else onNote(null);
  };

  const step1 = (d: 1 | -1) => {
    play("ui");
    setAmt(stepAmount(spot, amtRef.current, d, step), true);
    hideNote();
  };

  // ---- desktop keys ----
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.matches?.("input:not([type=range]), textarea, select")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (matchMedia("(max-width:760px)").matches) return;
      const k = e.key.toLowerCase();
      if (k === "f") fold();
      else if (k === "c") act(buttonFor(spot, spot.call).action, "go");
      else if (k === "r") {
        if (!spot.canRaise) return;
        if (amtRef.current <= spot.call) setAmt(spot.min, true);
        else go();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        step1(1);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        step1(-1);
      } else if (e.key === "Enter" && (t === document.body || t?.id === "range")) {
        e.preventDefault();
        go();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const pct = sliderPercent(spot, typed ? typed.slider : amt);
  const sliderValue = typed ? typed.slider : amt;
  const pressedSize = (v: number) => (editing ? typedValue(text) === v : v === amt);
  const disabled = !spot.canRaise || !active;

  return (
    <div className="betbar" id="betbar" inert={!active || undefined} aria-hidden={!active}>
      <div
        className="presets"
        hidden={!spot.canRaise}
        style={{
          gridTemplateColumns: `repeat(${sizes.length},minmax(0,1fr)) ${onSettings ? "42px" : ""}`,
        }}
      >
        {sizes.map((q) => (
          <button
            type="button"
            key={q.id}
            aria-pressed={pressedSize(q.amount)}
            disabled={disabled}
            onClick={() => {
              play("ui");
              setEditing(false);
              setAmt(q.amount, true);
              hideNote();
            }}
          >
            {q.label} <b>{tableAmount(q.amount)}</b>
          </button>
        ))}
        {onSettings ? (
          <button type="button" aria-label="Bet sizes and step" onClick={onSettings}>
            <SettingsIcon />
          </button>
        ) : null}
      </div>
      <div className="sizer" hidden={!spot.canRaise}>
        <button
          type="button"
          className="btn step minus"
          id="minus"
          aria-label="Less (down arrow)"
          disabled={disabled}
          onClick={() => step1(-1)}
        >
          −<kbd>↓</kbd>
        </button>
        <label className="amt" id="amtbox">
          {chips ? null : <span>$</span>}
          <input
            ref={fieldRef}
            id="amtin"
            inputMode={cents ? "decimal" : "numeric"}
            pattern={cents ? undefined : "[0-9]*"}
            enterKeyHint="done"
            autoComplete="off"
            aria-label="Amount"
            disabled={disabled}
            value={text}
            placeholder={editing ? amountText(amt) : "0"}
            onFocus={() => {
              // Tapping it clears it: the old amount stays as the placeholder.
              setEditing(true);
              setText("");
            }}
            onChange={(e) => {
              const t = cleanTyped(e.target.value, cents);
              setText(t);
              const ty = typing(spot, t, amtRef.current);
              showNote(ty.note, ty.err);
            }}
            onBlur={() => {
              setEditing(false);
              setAmt(settleTyped(spot, text, amtRef.current), true);
              hideNote(900);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                fieldRef.current?.blur();
              } else if (e.key === "Escape") {
                e.preventDefault();
                setText("");
                fieldRef.current?.blur();
              }
            }}
          />
        </label>
        <input
          id="range"
          type="range"
          step={1}
          min={spot.call}
          max={Math.max(spot.max, spot.call + 1)}
          value={sliderValue}
          disabled={disabled}
          aria-label="Bet size"
          aria-valuetext={`${nowFace.verb} ${nowFace.amount}`.trim()}
          style={{ "--pct": `${pct}%` } as React.CSSProperties}
          onChange={(e) => {
            setEditing(false);
            setAmt(Number(e.target.value));
            hideNote();
            tick();
          }}
        />
        <button
          type="button"
          className="btn step plus"
          id="plus"
          aria-label="More (up arrow)"
          disabled={disabled}
          onClick={() => step1(1)}
        >
          +<kbd>↑</kbd>
        </button>
      </div>
      <div className="acts">
        <button
          type="button"
          className={pressed === "fold" ? "btn fold pressed" : "btn fold"}
          id="fold"
          disabled={sent || !active}
          onClick={fold}
        >
          Fold <kbd>F</kbd>
        </button>
        <div className={separateCheck ? "check-bet" : "single-action"}>
          {separateCheck && (
            <button
              type="button"
              className="btn check"
              disabled={sent || !active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => act({ type: "check" }, "go")}
            >
              Check
            </button>
          )}
          <button
            type="button"
            className={pressed === "go" ? "btn primary go pressed" : "btn primary go"}
            id="go"
            disabled={sent || !active || picking}
            // Pressing it while typing: the field's blur settles first, then this sends it.
            onMouseDown={(e) => {
              if (editing) e.preventDefault();
            }}
            onClick={go}
          >
            <span className="what">
              <span id="verb">{picking ? (spot.opening ? "Bet" : "Raise") : face.verb}</span>
              {face.amount ? <b id="amt">{face.amount}</b> : null}
            </span>
            <span className="keys">
              <kbd id="vk">{face.key}</kbd>
              <kbd>↵</kbd>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

const typedValue = (text: string) => {
  const v = Number.parseFloat(text);
  return Number.isFinite(v) ? Math.round(v * (playingForChips() ? 1 : 100)) : -1;
};

/** The slider's tick: a quick sound as it moves, no more often than every 45ms. */
let lastTick = 0;
function tick() {
  const n = performance.now();
  if (n - lastTick > 45) {
    play("ui");
    lastTick = n;
  }
}
