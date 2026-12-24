/** What the tools are made of: a money field, cards you tap in, a strip, and the answer said first. */
import type { Card } from "@home-game/dealer";
import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
  useState,
} from "react";
import { cardName, rankText, suitSymbol } from "../../table/cards";
import { Icon } from "../icons";
import { usePopup } from "../popups";
import { Inline, InlineCard } from "../text";
import type { Tone } from "./groups";

/** Inside a lesson, where the long parts start folded. */
export const InLesson = createContext(false);

/** A part of a tool worth having and not worth scrolling past in a lesson. */
export function Fold({ title, children }: { title: string; children: ReactNode }) {
  const small = useContext(InLesson);
  if (!small) return <>{children}</>;
  return (
    <details className="tl-fold">
      <summary>
        {title}
        <Icon name="down" />
      </summary>
      <div>{children}</div>
    </details>
  );
}

/** The answer in a sentence, before any numbers. Read out when it settles. */
export function Say({ text, busy }: { text: string; busy?: boolean }) {
  return (
    <p className="tl-say" role="status" aria-busy={busy || undefined}>
      <Inline text={text} />
    </p>
  );
}

export function Figures({ rows }: { rows: { label: string; value: ReactNode; note?: string }[] }) {
  return (
    <dl className="tl-figs">
      {rows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd>
            <b className="fig">{r.value}</b>
            {r.note && <small>{r.note}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Money({
  label,
  value,
  onChange,
  step = 5,
  max = 100_000,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  max?: number;
}) {
  const [text, setText] = useState<string | null>(null);
  const set = (n: number) => onChange(Math.max(1, Math.min(max, Math.round(n))));
  const id = useId();
  return (
    <div className="tl-money">
      <label htmlFor={id}>{label}</label>
      <div>
        <button
          type="button"
          aria-label={`${label}: less`}
          disabled={value <= 1}
          onClick={() => set(Math.ceil(value / step) * step - step)}
        >
          −
        </button>
        <span>
          <i>$</i>
          <input
            id={id}
            className="fig"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            value={text ?? String(value)}
            onFocus={(e) => {
              setText(String(value));
              e.target.select();
            }}
            onChange={(e) => {
              const t = e.target.value.replace(/\D/g, "").slice(0, 6);
              setText(t);
              if (Number(t) > 0) set(Number(t));
            }}
            onBlur={() => setText(null)}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          />
        </span>
        <button
          type="button"
          aria-label={`${label}: more`}
          onClick={() => set(Math.floor(value / step) * step + step)}
        >
          +
        </button>
      </div>
    </div>
  );
}

/** One of a few. */
export function Segments<T extends string | number>({
  label,
  value,
  options,
  onChange,
  quiet,
}: {
  label: string;
  value: T | null;
  options: readonly { id: T; label: string }[];
  onChange: (value: T) => void;
  /** Loose buttons that set something, not a switch between two states. */
  quiet?: boolean;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: buttons in a labelled group, not a form's fieldset.
    <div className={quiet ? "tl-quick" : "tl-seg"} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.id}
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Pick<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <span className="tl-pick">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="down" />
    </span>
  );
}

// ---- cards ----

export type Slots = (Card | null)[];
export const slots = (cards: readonly Card[], size: number): Slots =>
  Array.from({ length: size }, (_, i) => cards[i] ?? null);
export const cardsIn = (s: Slots): Card[] => s.filter((c): c is Card => c !== null);
/** The board as far as it's whole: a flop needs all three. */
export const boardIn = (s: Slots): Card[] => {
  const [a, b, c, turn, river] = s;
  if (!a || !b || !c) return [];
  return [a, b, c, ...(turn ? [turn, ...(river ? [river] : [])] : [])];
};
/** Cards out of a preset, "Kh 9h 4c", forgiving anything it can't read. */
export const readCards = (text: string | number | undefined): Card[] =>
  [...new Set(String(text ?? "").match(/[2-9TJQKA][shdc]/g) ?? [])] as Card[];

export interface CardGroup {
  id: string;
  label: string;
  /** Under the label: "or leave it open". */
  note?: string;
  slots: Slots;
  onChange: (slots: Slots) => void;
  /** Gaps after these slots: a board's flop, turn and river. */
  board?: boolean;
}

const RANKS = [..."AKQJT98765432"];
const SUITS = ["s", "h", "d", "c"] as const;
const SUIT_NAMES = { s: "spades", h: "hearts", d: "diamonds", c: "clubs" };

/** Cards in their places, and a pad for the one you've tapped: a rank, then a suit, then the next. */
export function CardsIn({ groups, dead = [] }: { groups: CardGroup[]; dead?: readonly Card[] }) {
  const [at, setAt] = useState<{ group: string; i: number } | null>(null);
  const [rank, setRank] = useState<string | null>(null);
  const group = groups.find((g) => g.id === at?.group);
  const now = at ? group?.slots[at.i] : null;
  const taken = new Set([...groups.flatMap((g) => cardsIn(g.slots)), ...dead]);
  if (now) taken.delete(now);

  const go = (to: typeof at) => {
    setAt(to);
    setRank(null);
  };
  usePopup(at !== null, () => go(null));
  const place = (r: string, suit: string) => {
    if (!group || !at || taken.has(r + suit)) return;
    const next = [...group.slots];
    next[at.i] = (r + suit) as Card;
    group.onChange(next);
    // On to the next gap: the rest of a hand or a flop, but a turn waits to be asked for.
    const end = group.board ? 3 : group.slots.length;
    const gap = next.findIndex((c, i) => c === null && i < end);
    go(gap >= 0 ? { group: group.id, i: gap } : null);
  };
  const clear = () => {
    if (!group || !at) return;
    const next = [...group.slots];
    // Without a turn there's no river: it moves up.
    if (group.board && at.i >= 3) next.splice(at.i, 1, ...next.slice(at.i + 1), null);
    else next[at.i] = null;
    group.onChange(next.slice(0, group.slots.length));
    setRank(null);
  };
  const keys = (e: KeyboardEvent) => {
    if (!at || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    const suit = e.key.toLowerCase();
    if (e.key === "Backspace" || e.key === "Delete") clear();
    else if (rank && (SUITS as readonly string[]).includes(suit)) place(rank, suit);
    else if (RANKS.includes(k) || k === "1") setRank(k === "1" ? "T" : k);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: typed cards, for whoever has a keyboard; every key has a button.
    <div className="tl-cards" onKeyDown={keys}>
      <div className="tl-hands">
        {groups.map((g) => {
          // The first place that can take a card: an empty turn shows once there's a flop.
          const shown = g.board ? g.slots.filter((_, i) => i <= 3 || g.slots[i - 1]) : g.slots;
          return (
            // biome-ignore lint/a11y/useSemanticElements: a row of cards, not a form.
            <div key={g.id} role="group" aria-label={g.label} data-board={g.board || undefined}>
              <span className="l">
                {g.label}
                {g.note && <small>{g.note}</small>}
              </span>
              <div>
                {shown.map((c, i) => {
                  const on = at?.group === g.id && at.i === i;
                  const place = g.board
                    ? i < 3
                      ? `flop card ${i + 1}`
                      : i === 3
                        ? "turn"
                        : "river"
                    : `card ${i + 1}`;
                  return (
                    <button
                      type="button"
                      // biome-ignore lint/suspicious/noArrayIndexKey: places, always the same ones.
                      key={i}
                      className="slot"
                      data-street={g.board && i >= 3 ? "" : undefined}
                      aria-expanded={on}
                      aria-label={`${g.label}, ${place}: ${c ? cardName(c) : "empty"}`}
                      onClick={() => go(on ? null : { group: g.id, i })}
                    >
                      {c && !(on && rank) ? (
                        <InlineCard card={c} />
                      ) : (
                        <span className="gap">
                          {on && rank ? rankText(`${rank}s` as Card) : g.board && i > 2 ? "+" : ""}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {group && at && (
        // biome-ignore lint/a11y/useSemanticElements: a pad of buttons, not a form.
        <div className="tl-pad" role="group" aria-label="Pick a card">
          {RANKS.map((r) => (
            <button
              type="button"
              key={r}
              className="r"
              aria-pressed={rank === r}
              disabled={SUITS.every((s) => taken.has(r + s))}
              onClick={() => setRank(r)}
            >
              {rankText(`${r}s` as Card)}
            </button>
          ))}
          <button
            type="button"
            className="r"
            aria-label="Take this card out"
            disabled={!now && !rank}
            onClick={clear}
          >
            <Icon name="close" />
          </button>
          <div>
            {SUITS.map((s) => (
              <button
                type="button"
                key={s}
                data-s={s}
                aria-label={SUIT_NAMES[s]}
                disabled={!rank || taken.has(rank + s)}
                onClick={() => rank && place(rank, s)}
              >
                {suitSymbol(`A${s}` as Card)}
              </button>
            ))}
            <button type="button" className="done" onClick={() => go(null)}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Cards nobody's holding, for "deal me one". */
export function randomCards(n: number, dead: readonly Card[]): Card[] {
  const deck = RANKS.flatMap((r) => SUITS.map((s) => (r + s) as Card)).filter(
    (c) => !dead.includes(c),
  );
  return Array.from(
    { length: n },
    () => deck.splice(Math.floor(Math.random() * deck.length), 1)[0] as Card,
  );
}

// ---- strips ----

export interface StripPart {
  id: string;
  label: string;
  tone: Tone;
  /** Out of anything: they're laid out against each other. */
  share: number;
  /** On the right: "38%". */
  value: string;
  /** Under the label. */
  more?: string;
}

/** A strip from strongest to weakest, and what each part is. Tapping one lights it on the grid. */
export function Strip({
  parts,
  picked,
  onPick,
  ends = ["Strongest", "Weakest"],
}: {
  parts: StripPart[];
  picked?: string | null;
  onPick?: (id: string | null) => void;
  ends?: [string, string] | null;
}) {
  const sum = parts.reduce((s, p) => s + p.share, 0) || 1;
  return (
    <div className="tr-spectrum tl-strip">
      {ends && (
        <div className="ends" aria-hidden="true">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
      <div className="strip" aria-hidden="true">
        {parts.map((p, i) => (
          <span
            key={p.id}
            data-tone={p.tone}
            data-dim={(picked && picked !== p.id) || undefined}
            style={{ flexGrow: p.share }}
          >
            {p.share / sum >= 0.06 && <b>{i + 1}</b>}
          </span>
        ))}
      </div>
      <ul>
        {parts.map((p, i) => {
          const row = (
            <>
              <i data-tone={p.tone}>{i + 1}</i>
              <span>
                {p.label}
                {p.more && <small>{p.more}</small>}
              </span>
              <b className="fig">{p.value}</b>
            </>
          );
          return (
            <li key={p.id}>
              {onPick ? (
                <button
                  type="button"
                  aria-pressed={picked === p.id}
                  onClick={() => onPick(picked === p.id ? null : p.id)}
                >
                  {row}
                </button>
              ) : (
                <div>{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Amounts as lengths: whose is whose, and the part that matters lit. */
export function Bar({
  parts,
}: {
  parts: { label: string; amount: number; value: string; lit?: boolean }[];
}) {
  return (
    <div
      className="tl-bar"
      role="img"
      aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")}
    >
      {parts
        .filter((p) => p.amount > 0)
        .map((p) => (
          <span key={p.label} data-lit={p.lit || undefined} style={{ flexGrow: p.amount }}>
            <b className="fig">{p.value}</b>
            <small>{p.label}</small>
          </span>
        ))}
    </div>
  );
}
