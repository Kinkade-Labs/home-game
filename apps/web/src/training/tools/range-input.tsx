/** Somebody's range: what a kind of player does before the flop, or painted by hand. */
import type { PlayerType } from "@home-game/training";
import { PREFLOP } from "@home-game/training/bots";
import { PLAYER_TYPES, PLAYERS } from "@home-game/training/players";
import {
  countCombos,
  handName,
  parseRange,
  type RangeLike,
  rangeCells,
  rangeFromCells,
  rangeNotation,
  toRange,
  type WeightedRange,
} from "@home-game/training/poker";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { type CellLook, Grid } from "../range-grid";
import { TypeBadge } from "../type-badge";
import { comboText } from "./groups";
import { Pick } from "./parts";

// ---- what a player does ----

export type Does =
  | "open"
  | "limp"
  | "iso"
  | "callEarly"
  | "callLate"
  | "callBig"
  | "threeEarly"
  | "threeLate"
  | "callThree";
type SeatGroup = keyof (typeof PREFLOP)["reg"]["open"];

export const DOES: { id: Does; label: string; seats?: SeatGroup[] }[] = [
  { id: "open", label: "raises first", seats: ["early", "middle", "late", "button", "small"] },
  { id: "limp", label: "limps", seats: ["early", "middle", "late", "button", "small"] },
  {
    id: "iso",
    label: "raises the limpers",
    seats: ["early", "middle", "late", "button", "small", "big"],
  },
  { id: "callEarly", label: "calls an early raise" },
  { id: "callLate", label: "calls a late raise" },
  { id: "callBig", label: "calls from the big blind" },
  { id: "threeEarly", label: "re-raises an early raise" },
  { id: "threeLate", label: "re-raises a late raise" },
  { id: "callThree", label: "raises, then calls a re-raise" },
];
const SEATS: Record<SeatGroup, string> = {
  early: "up front",
  middle: "in the middle",
  late: "in the cutoff",
  button: "on the button",
  small: "in the small blind",
  big: "in the big blind",
};

export interface PlayerPick {
  type: PlayerType;
  does: Does;
  seat: SeatGroup;
}

/** Hands in `range`, less how often each is in `but` instead. */
function without(range: string, but: string): WeightedRange {
  const cells = rangeCells(range);
  const out = rangeCells(but);
  return rangeFromCells(
    Object.fromEntries(
      Object.entries(cells).map(([name, w]) => [name, Math.max(0, w * (1 - (out[name] ?? 0)))]),
    ),
  );
}

const made = new Map<string, WeightedRange>();
export function rangeOfPlayer({ type, does, seat }: PlayerPick): WeightedRange {
  const key = `${type}/${does}/${seat}`;
  const known = made.get(key);
  if (known) return known;
  const r = PREFLOP[type];
  const make = (): WeightedRange => {
    switch (does) {
      case "open":
        return parseRange(r.open[seat]);
      case "limp":
        // What they'd rather raise, they raise.
        return without(r.limp[seat], r.open[seat]);
      case "iso":
        return parseRange(r.iso[seat]);
      case "callEarly":
        return without(r.call.early, r.threeBet.early);
      case "callLate":
        return without(r.call.late, r.threeBet.late);
      case "callBig":
        return without(r.call.big, r.threeBet.late);
      case "threeEarly":
        return parseRange(r.threeBet.early);
      case "threeLate":
        return parseRange(r.threeBet.late);
      case "callThree":
        return parseRange(r.callThreeBet);
    }
  };
  const range = make();
  made.set(key, range);
  return range;
}

export function Who({ value, onChange }: { value: PlayerType; onChange: (t: PlayerType) => void }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: buttons in a labelled group, not a form's fieldset.
    <div className="tl-who" role="group" aria-label="Kind of player">
      {PLAYER_TYPES.map((t) => (
        <button type="button" key={t} aria-pressed={t === value} onClick={() => onChange(t)}>
          <TypeBadge type={t} />
          <span>{t === "unknown" ? "New" : PLAYERS[t].name}</span>
        </button>
      ))}
    </div>
  );
}

export function PlayerRange({
  value,
  onChange,
}: {
  value: PlayerPick;
  onChange: (value: PlayerPick) => void;
}) {
  const seats = DOES.find((d) => d.id === value.does)?.seats;
  return (
    <div className="tl-from">
      <Who value={value.type} onChange={(type) => onChange({ ...value, type })} />
      <div className="tl-picks">
        <Pick
          label="What they did"
          value={value.does}
          options={DOES}
          onChange={(does) => {
            const can = DOES.find((d) => d.id === does)?.seats;
            onChange({
              ...value,
              does,
              seat: can && !can.includes(value.seat) ? "button" : value.seat,
            });
          }}
        />
        {seats && (
          <Pick
            label="Where they sit"
            value={value.seat}
            options={seats.map((id) => ({ id, label: SEATS[id] }))}
            onChange={(seat) => onChange({ ...value, seat })}
          />
        )}
      </div>
    </div>
  );
}

/** "The station calls a late raise with". */
export const sayPlayer = ({ type, does, seat }: PlayerPick) => {
  const d = DOES.find((x) => x.id === does);
  const who = type === "unknown" ? "Someone new" : PLAYERS[type].title;
  return `${who} ${d?.label ?? ""}${d?.seats ? ` ${SEATS[seat]}` : ""}`;
};

// ---- by hand ----

const FAMILIES: { label: string; range: string }[] = [
  { label: "Big pairs", range: "TT+" },
  { label: "Small pairs", range: "22-99" },
  { label: "Suited aces", range: "A2s+" },
  { label: "Suited connectors", range: "54s, 65s, 76s, 87s, 98s, T9s, JTs, QJs, KQs, AKs" },
  { label: "Big cards", range: "AT+, KT+, QT+, JT" },
  { label: "Any ace", range: "A2+" },
];

/** The range with these hands in it (all of each), or without them. The rest keep their suits. */
export function withHands(range: RangeLike, names: readonly string[], on: boolean): WeightedRange {
  const set = new Set(names);
  const rest = toRange(range).combos.filter((c) => !set.has(handName(c.cards)));
  return { combos: on && names.length ? [...rest, ...parseRange(names.join(", ")).combos] : rest };
}

export function Painter({
  range,
  onChange,
  look,
  label = "Paint a range",
  children,
}: {
  range: RangeLike;
  onChange: (range: RangeLike) => void;
  /** How a painted hand looks; lit when there's nothing better to say. */
  look?: (name: string, weight: number) => CellLook;
  label?: string;
  children?: ReactNode;
}) {
  const cells = useMemo(() => rangeCells(range), [range]);
  const combos = useMemo(() => countCombos(range), [range]);
  const families = useMemo(
    () =>
      FAMILIES.map((f) => ({
        ...f,
        names: Object.entries(rangeCells(f.range)).flatMap(([n, w]) => (w > 0 ? [n] : [])),
      })),
    [],
  );
  /** What this stroke does: lays hands down, or takes them off. */
  const laying = useRef(true);
  // Quicker than React: a fast finger crosses several cells before the next render.
  const latest = useRef(range);
  latest.current = range;
  const put = (names: string[], on: boolean) => {
    latest.current = withHands(latest.current, names, on);
    onChange(latest.current);
  };
  return (
    <div className="tr-paint tl-paint">
      <div className="count">
        <span>
          <b className="fig">{comboText(combos)}</b> combos
        </span>
        <span>
          <b className="fig">{((combos / 1326) * 100).toFixed(combos && combos < 133 ? 1 : 0)}%</b>{" "}
          of hands
        </span>
        <button type="button" className="tr-quiet" disabled={!combos} onClick={() => onChange("")}>
          Clear
        </button>
      </div>
      <Grid
        label={label}
        look={(n) => {
          const w = cells[n] ?? 0;
          if (w <= 0) return {};
          return look?.(n, w) ?? { tone: "on", weight: w };
        }}
        onPaint={(n, first) => {
          if (first) laying.current = !((cells[n] ?? 0) > 0);
          put([n], laying.current);
        }}
      />
      {children}
      <div className="families">
        {families.map((f) => {
          const all = f.names.every((n) => (cells[n] ?? 0) > 0);
          return (
            <button
              type="button"
              key={f.label}
              aria-pressed={all}
              onClick={() => put(f.names, !all)}
            >
              {f.label}
            </button>
          );
        })}
      </div>
      <Notation range={range} onChange={onChange} />
    </div>
  );
}

/** The same range in writing, for whoever would rather type it. */
export function Notation({
  range,
  onChange,
}: {
  range: RangeLike;
  onChange: (range: RangeLike) => void;
}) {
  const written = useMemo(
    () => (typeof range === "string" ? range : rangeNotation(range)),
    [range],
  );
  const [text, setText] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  // A range that came from watching somebody is a page of odds and ends: it isn't for typing.
  const long = text === null && written.length > 160;
  return (
    <div className="tl-notation">
      <label>
        <span>In writing</span>
        <input
          value={text ?? (long ? "" : written)}
          placeholder={long ? "A long one. Type to start again." : "TT+, AJs+, KQs"}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={wrong !== null}
          onFocus={() => setText(long ? "" : written)}
          onChange={(e) => {
            const t = e.target.value;
            setText(t);
            try {
              // Phones like to start with a capital and end with a smart quote: ranks up, suits down.
              const tidy = t.replace(/[akqjt]/g, (c) => c.toUpperCase());
              parseRange(tidy);
              onChange(tidy);
              setWrong(null);
            } catch (error) {
              setWrong((error as Error).message);
            }
          }}
          onBlur={() => {
            setText(null);
            setWrong(null);
          }}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
      </label>
      {wrong && <small role="alert">{wrong}</small>}
    </div>
  );
}
