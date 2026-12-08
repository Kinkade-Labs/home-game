/**
 * The bet control: one amount, one button (2G). Quick sizes with their amounts, − slider +, Fold
 * and the amber button that names itself (Call $45 / Raise to $90 / All in $262). "123" types an
 * amount: a keypad sheet on the phone, an amount field in the bar on desktop. Desktop keys: F fold,
 * C check / call, R raise, ↑/↓ size, Enter confirms. The logic is bet.ts.
 */
import type { Action } from "@home-game/dealer";
import { useCallback, useEffect, useRef, useState } from "react";
import { dollars } from "../money";
import {
  buttonFor,
  checkTyped,
  clampAmount,
  keypadVerb,
  type QuickSize,
  type Spot,
  sliderPercent,
  stepAmount,
} from "./bet";
import { CloseIcon, DeleteIcon } from "./icons";

export function BetControl({
  spot,
  sizes,
  step,
  typing,
  setTyping,
  phone,
  onAct,
}: {
  spot: Spot;
  sizes: QuickSize[];
  /** − / + step, in cents. */
  step: number;
  typing: boolean;
  setTyping: (on: boolean) => void;
  phone: boolean;
  onAct: (action: Action) => void;
}) {
  const [amt, setAmtState] = useState(spot.call);
  const [pressed, setPressed] = useState<"go" | "fold" | null>(null);
  const [sent, setSent] = useState(false);
  const amtRef = useRef(amt);
  amtRef.current = amt;
  const setAmt = useCallback((v: number) => setAmtState(clampAmount(spot, v)), [spot]);

  // The press flash's timer, cleared if the control goes away first.
  const flash = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (flash.current) clearTimeout(flash.current);
    },
    [],
  );
  const act = useCallback(
    (action: Action, which: "go" | "fold") => {
      if (sent) return;
      setPressed(which);
      if (flash.current) clearTimeout(flash.current);
      flash.current = setTimeout(() => setPressed(null), 160);
      setSent(true);
      onAct(action);
    },
    [onAct, sent],
  );
  const go = useCallback((v = amtRef.current) => act(buttonFor(spot, v).action, "go"), [act, spot]);
  const fold = useCallback(() => act({ type: "fold" }, "fold"), [act]);

  // ---- 123: keypad (phone) and field (desktop) ----
  const [kb, setKb] = useState("");
  const [field, setField] = useState("");
  const fieldRef = useRef<HTMLInputElement>(null);
  const wasTyping = useRef(false);
  useEffect(() => {
    if (typing && !wasTyping.current) {
      const a = amtRef.current;
      const start = a > spot.call && a < spot.max ? String(Math.floor(a / 100)) : "";
      setKb(start);
      setField(start);
      if (!phone)
        requestAnimationFrame(() => {
          const f = fieldRef.current;
          if (!f) return;
          // The field may not have re-rendered with the amount yet: set it, then select it all.
          f.value = start;
          f.focus();
          f.select();
        });
    }
    wasTyping.current = typing;
  }, [typing, phone, spot]);

  const key = (k: string) =>
    setKb((cur) =>
      k === "back"
        ? cur.slice(0, -1)
        : k === "clear"
          ? ""
          : cur.length < 5
            ? (cur + k).replace(/^0+/, "")
            : cur,
    );
  const kbCheck = checkTyped(spot, (Number(kb) || 0) * 100);
  const kbFace = keypadVerb(spot, kb);
  const setFromKeypad = () => {
    if (!kbCheck.ok) return;
    setAmt(kbCheck.amount);
    setTyping(false);
  };

  const fieldCheck = checkTyped(spot, (Number(field) || 0) * 100);
  const setTyped = () => {
    if (!fieldCheck.ok) {
      fieldRef.current?.focus();
      return;
    }
    setAmt(fieldCheck.amount);
    setTyping(false);
  };

  // ---- desktop keys, and the phone keypad's keys ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.matches?.("input:not([type=range]), textarea, select")) return;
      if (typing && phone) {
        if (/^[0-9]$/.test(e.key)) key(e.key);
        else if (e.key === "Backspace") key("back");
        else if (e.key === "Enter") setFromKeypad();
        return;
      }
      if (phone || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "f") fold();
      else if (k === "c") {
        setAmt(spot.call);
        go(spot.call);
      } else if (k === "r") {
        if (!spot.canRaise) return;
        if (amtRef.current <= spot.call) setAmt(spot.min);
        else go();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setAmt(stepAmount(spot, amtRef.current, 1, step));
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setAmt(stepAmount(spot, amtRef.current, -1, step));
      } else if (e.key === "Enter" && (t === document.body || t?.id === "range")) {
        e.preventDefault();
        go();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // What the button shows: the typed amount while it's valid (desktop field), else the amount.
  const shown = typing && !phone && fieldCheck.ok ? fieldCheck.amount : amt;
  const face = buttonFor(spot, shown);
  const nowFace = buttonFor(spot, amt);
  const pct = sliderPercent(spot, amt);
  const columns = phone ? `repeat(${sizes.length + 1},1fr)` : `repeat(${sizes.length},1fr) 72px`;

  return (
    <>
      <div className="betbar" id="betbar">
        <div
          hidden={!spot.canRaise}
          className="presets"
          style={sizes.length !== 4 ? { gridTemplateColumns: columns } : undefined}
        >
          {sizes.map((q) => (
            <button
              type="button"
              key={q.id}
              aria-pressed={q.amount === amt}
              onClick={() => {
                setAmt(q.amount);
                if (typing) setTyping(false);
              }}
            >
              {q.label} <b>{dollars(q.amount)}</b>
            </button>
          ))}
          <button
            type="button"
            className="k123"
            aria-label="Type an amount"
            disabled={!spot.canRaise}
            onClick={() => setTyping(!typing)}
          >
            123
          </button>
        </div>
        <div className="act">
          <button
            type="button"
            className={pressed === "fold" ? "btn fold pressed" : "btn fold"}
            id="fold"
            disabled={sent}
            onClick={fold}
          >
            Fold <kbd>F</kbd>
          </button>
          <button
            type="button"
            className="btn step minus"
            id="minus"
            aria-label="Less (down arrow)"
            disabled={!spot.canRaise}
            onClick={() => setAmt(stepAmount(spot, amt, -1, step))}
          >
            −<kbd>↓</kbd>
          </button>
          <input
            id="range"
            type="range"
            step={1}
            min={spot.call}
            max={Math.max(spot.max, spot.call + 1)}
            value={amt}
            disabled={!spot.canRaise}
            aria-label="Bet size"
            aria-valuetext={`${nowFace.verb} ${nowFace.amount}`.trim()}
            style={{ "--pct": `${pct}%` } as React.CSSProperties}
            onChange={(e) => setAmt(Number(e.target.value))}
          />
          <label className="amtfield" id="amtfield">
            <span>$</span>
            <input
              ref={fieldRef}
              id="amtin"
              inputMode="numeric"
              autoComplete="off"
              maxLength={5}
              aria-label="Amount"
              aria-describedby="amthint"
              value={field}
              onChange={(e) =>
                setField(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 5))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setTyped();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setTyping(false);
                } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  const base = (Number(field) || 0) * 100 || amt;
                  const v = Math.max(spot.min, base + (e.key === "ArrowUp" ? step : -step));
                  setField(String(Math.floor(Math.min(spot.max, v) / 100)));
                }
              }}
            />
          </label>
          <button
            type="button"
            className="btn step plus"
            id="plus"
            aria-label="More (up arrow)"
            disabled={!spot.canRaise}
            onClick={() => setAmt(stepAmount(spot, amt, 1, step))}
          >
            +<kbd>↑</kbd>
          </button>
          <button
            type="button"
            className={pressed === "go" ? "btn primary go pressed" : "btn primary go"}
            id="go"
            disabled={sent}
            onClick={() => (typing && !phone ? setTyped() : go())}
          >
            <span className="what">
              <span id="verb">{face.verb}</span>
              {face.amount ? <b id="amt">{face.amount}</b> : null}
            </span>
            <span className="keys">
              <kbd id="vk">{face.key}</kbd>
              <kbd>↵</kbd>
            </span>
          </button>
        </div>
        <div className={fieldCheck.error ? "amthint err" : "amthint"} id="amthint">
          {fieldCheck.hint} · <kbd>↵</kbd> to set · <kbd>Esc</kbd> to cancel
        </div>
      </div>

      {phone ? (
        <div className="pop" id="kp" role="dialog" aria-label="Type an amount">
          <div className="grab" />
          <div className="k-h">
            <h2 id="k-title">{spot.opening ? "Bet" : "Raise to"}</h2>
            <button
              type="button"
              className="ib"
              aria-label="Cancel"
              style={{ border: 0 }}
              onClick={() => setTyping(false)}
            >
              <CloseIcon />
            </button>
          </div>
          <div className="k-amt">
            <span id="k-val">${kb || "0"}</span>
            <span className="caret" />
          </div>
          <div className={kbCheck.error ? "k-hint err" : "k-hint"} id="k-hint">
            {kbCheck.hint}
          </div>
          <div className="keys">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => (
              <button type="button" key={k} onClick={() => key(k)}>
                {k}
              </button>
            ))}
            <button
              type="button"
              aria-label="Clear"
              style={{
                fontFamily: "var(--sans)",
                fontSize: "var(--t-14)",
                color: "var(--text-2)",
              }}
              onClick={() => key("clear")}
            >
              Clear
            </button>
            <button type="button" onClick={() => key("0")}>
              0
            </button>
            <button type="button" aria-label="Delete" onClick={() => key("back")}>
              <DeleteIcon />
            </button>
          </div>
          <button
            type="button"
            className="btn primary k-set"
            id="k-set"
            disabled={!kbCheck.ok}
            onClick={setFromKeypad}
          >
            <span id="k-verb">{kbFace.verb}</span> <b id="k-set-amt">{kbFace.amount}</b>
          </button>
        </div>
      ) : null}
    </>
  );
}
