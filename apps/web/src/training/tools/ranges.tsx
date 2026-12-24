/**
 * The range explorer. Follow a player down a hand and watch what they can still have get smaller,
 * street by street, then ask the same of everybody else; or paint a range, put a board on it, and
 * see what it turns into.
 */
import type { Card } from "@home-game/dealer";
import type { PlayerType, Position } from "@home-game/training";
import { PLAYER_TYPES, PLAYERS } from "@home-game/training/players";
import { liveCombos, type RangeLike, toRange } from "@home-game/training/poker";
import { type ReactNode, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { cellCombos } from "../marks";
import { usePopup } from "../popups";
import { type CellLook, Grid } from "../range-grid";
import { Cards } from "../text";
import { TypeBadge } from "../type-badge";
import { SEAT_WORDS } from "../words";
import { combosText, comboText, GROUPS, type GroupId, type Laid, layOut, sayLaid } from "./groups";
import type { LineStep } from "./jobs";
import {
  type Did,
  type Line,
  STARTS,
  type Start,
  type StreetAct,
  theyActLast,
  yourSeat,
} from "./line";
import { boardIn, CardsIn, cardsIn, Pick, randomCards, Say, Segments, Strip, slots } from "./parts";
import { Painter, type PlayerPick, PlayerRange, rangeOfPlayer, Who } from "./range-input";
import { useWork } from "./work";

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function Ranges() {
  const [how, setHow] = useState<"follow" | "paint">("follow");
  const [board, setBoard] = useState(() => slots(["Kh", "9h", "4c", "3s"], 5));
  const [hand, setHand] = useState(() => slots([], 2));
  // A hand half typed in isn't a hand yet.
  const mine = useMemo(() => (cardsIn(hand).length === 2 ? cardsIn(hand) : []), [hand]);
  const out = useMemo(() => boardIn(board), [board]);
  const cards = (
    <CardsIn
      groups={[
        { id: "board", label: "Board", slots: board, onChange: setBoard, board: true },
        { id: "hand", label: "You", note: "optional", slots: hand, onChange: setHand },
      ]}
    />
  );
  const deal = (
    <p className="tl-deal">
      <button
        type="button"
        className="tr-quiet"
        onClick={() => setBoard(slots(randomCards(3, cardsIn(hand)), 5))}
      >
        Deal a new flop
      </button>
      <button
        type="button"
        className="tr-quiet"
        disabled={out.length < 3 || out.length > 4}
        onClick={() => {
          setBoard(slots([...out, ...randomCards(1, [...out, ...cardsIn(hand)])], 5));
        }}
      >
        {out.length === 4 ? "Deal the river" : "Deal the turn"}
      </button>
    </p>
  );
  const mode = (
    <Segments
      label="What to do"
      value={how}
      options={[
        { id: "follow", label: "Follow a player" },
        { id: "paint", label: "Paint a range" },
      ]}
      onChange={setHow}
    />
  );
  const shared = { hand: mine, board: out, cards, deal, mode };
  return how === "follow" ? <Follow {...shared} /> : <Paint {...shared} />;
}

interface Shared {
  hand: Card[];
  board: Card[];
  cards: ReactNode;
  deal: ReactNode;
  mode: ReactNode;
}

// ---- follow a player ----

const SIZES = [
  { id: "0.33", label: "⅓ pot" },
  { id: "0.5", label: "½ pot" },
  { id: "0.75", label: "¾ pot" },
  { id: "1", label: "pot" },
  { id: "1.5", label: "1½ pot" },
] as const;
const DIDS: { id: Did | "none"; label: string }[] = [
  { id: "call", label: "called" },
  { id: "bet", label: "bet" },
  { id: "check", label: "checked" },
  { id: "raise", label: "raised" },
  { id: "none", label: "no move yet" },
];
const STREETS = ["pre", "flop", "turn", "river"] as const;
const NAMES = { pre: "Before the flop", flop: "Flop", turn: "Turn", river: "River" };

function Follow({ hand, board, cards, deal, mode }: Shared) {
  const [type, setType] = useState<PlayerType>("station");
  const [start, setStart] = useState<Start>("called");
  const [seat, setSeat] = useState<Line["seat"]>("BB");
  const [stack, setStack] = useState("200");
  const [acts, setActs] = useState<StreetAct[]>([
    { did: "call", size: 0.75 },
    { did: "call", size: 0.75 },
    { did: null, size: 0.75 },
  ]);
  const [at, setAt] = useState<(typeof STREETS)[number] | null>(null);
  const line = useMemo<Line>(
    () => ({ start, seat, stack: Number(stack), hand, board, acts }),
    [start, seat, stack, hand, board, acts],
  );
  const {
    value: steps,
    busy,
    error,
  } = useWork(
    "follow",
    useMemo(() => [type, line], [type, line]),
  );
  // The other players wait for this one, so what you asked for comes first.
  const others = useWork(
    "everybody",
    useMemo(() => (steps && !busy ? [line, PLAYER_TYPES] : null), [line, steps, busy]),
  );
  const last = steps?.at(-1);
  const step = (at && steps?.find((s) => s.street === at)) || last;
  const seats = STARTS.find((s) => s.id === start)?.seats ?? [];
  const who = type === "unknown" ? "Someone new" : PLAYERS[type].title;
  const setAct = (i: number, act: Partial<StreetAct>) =>
    setActs(acts.map((a, n) => (n === i ? { ...a, ...act } : a)));

  return (
    <div className="tl tl-two" aria-busy={busy || undefined}>
      <Shown
        busy={busy}
        error={error}
        who={`${who} still has`}
        handoff={`what ${type === "unknown" ? "they have" : `${who.toLowerCase()} has`} left`}
        range={step?.range ?? null}
        board={step?.board ?? []}
        dead={hand}
        before={
          <>
            {mode}
            <Who value={type} onChange={setType} />
            {cards}
            {deal}
            <ol className="tl-line" aria-label="The hand so far">
              {STREETS.map((street, i) => {
                const s = steps?.find((x) => x.street === street);
                const act = acts[i - 1];
                const dealt = i === 0 || board.length >= i + 2;
                if (!dealt) return null;
                const stuck = !s || s.did === "All in already";
                return (
                  <li key={street} data-on={step?.street === street || undefined}>
                    <div className="what">
                      <h3>{NAMES[street]}</h3>
                      {i === 0 ? (
                        <>
                          <Pick
                            label="Before the flop they"
                            value={start}
                            options={STARTS}
                            onChange={(id) => {
                              setStart(id);
                              const can = STARTS.find((x) => x.id === id)?.seats ?? [];
                              if (!can.includes(seat))
                                setSeat(can.includes("BTN") ? "BTN" : (can[0] ?? "BB"));
                            }}
                          />
                          <Pick
                            label="Their seat"
                            value={seat}
                            options={seats.map((id) => ({
                              id,
                              label: `from ${id === "UTG" ? "" : "the "}${SEAT_WORDS[id].toLowerCase()}`,
                            }))}
                            onChange={setSeat}
                          />
                        </>
                      ) : act && !stuck ? (
                        <>
                          <Pick
                            label={`On the ${street} they`}
                            value={act.did ?? "none"}
                            options={DIDS}
                            onChange={(d) => {
                              setAct(i - 1, { did: d === "none" ? null : d });
                              setAt(null);
                            }}
                          />
                          {act.did && act.did !== "check" && (
                            <Pick
                              label={`How much on the ${street}`}
                              value={String(act.size)}
                              options={SIZES}
                              onChange={(z) => setAct(i - 1, { size: Number(z) })}
                            />
                          )}
                        </>
                      ) : (
                        <span className="tl-stuck">
                          {s
                            ? "Nothing left to bet"
                            : `Say what they did on the ${STREETS[i - 1]} first`}
                        </span>
                      )}
                    </div>
                    {s && (
                      <Narrow
                        step={s}
                        of={steps?.[0]?.combos ?? 1}
                        dead={hand}
                        on={step?.street === street}
                        onPick={() => setAt(street)}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="tl-deal">
              <span>
                You're {YOUR_SEAT[yourSeat(start, seat)]}, so{" "}
                {theyActLast(line) ? "they act after you" : "they act first"}.
              </span>
              <Pick
                label="Stacks"
                value={stack}
                options={[
                  { id: "200", label: "$200 stacks" },
                  { id: "400", label: "$400 stacks" },
                  { id: "1000", label: "$1,000 stacks" },
                ]}
                onChange={setStack}
              />
            </p>
          </>
        }
        after={
          <section className="tl-short tl-everyone">
            <h3>Same line, somebody else</h3>
            <p className="tr-note">
              {last?.did && last.street !== "pre"
                ? "Everyone did the same thing. It doesn't mean the same thing."
                : "What each of them gets this far with."}
            </p>
            <ul aria-busy={others.busy || undefined}>
              {(others.value ?? []).map((o) => (
                <li key={o.type}>
                  <button
                    type="button"
                    aria-pressed={o.type === type}
                    aria-label={`${PLAYERS[o.type].name}: ${combosText(o.combos)}, ${o.parts.map((p) => `${pct(p.share)} ${groupOf(p.id).words}`).join(", ")}`}
                    onClick={() => {
                      setType(o.type);
                      setAt(null);
                    }}
                  >
                    <TypeBadge type={o.type} size="s" />
                    <span className="nm">
                      {o.type === "unknown" ? "New" : PLAYERS[o.type].name}
                    </span>
                    <Mini parts={o.parts} />
                    <b className="fig">{comboText(o.combos)}</b>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        }
      />
    </div>
  );
}

const YOUR_SEAT: Partial<Record<Position, string>> = {
  UTG: "under the gun",
  HJ: "in the hijack",
  BTN: "on the button",
  BB: "in the big blind",
};

const groupOf = (id: GroupId) => GROUPS.find((g) => g.id === id) as (typeof GROUPS)[number];

/** A range as a thin strip, no words. */
function Mini({ parts, width = 1 }: { parts: { id: GroupId; share: number }[]; width?: number }) {
  return (
    <span className="tl-mini tr-spectrum" aria-hidden="true">
      <span className="strip" style={{ width: `${Math.max(1.5, width * 100)}%` }}>
        {parts.length ? (
          parts.map((p) => (
            <span key={p.id} data-tone={groupOf(p.id).tone} style={{ flexGrow: p.share }} />
          ))
        ) : (
          <span className="plain" />
        )}
      </span>
    </span>
  );
}

/** One street of the hand: what they did, and what's left of where they started, to scale. */
function Narrow({
  step,
  of,
  dead,
  on,
  onPick,
}: {
  step: LineStep;
  of: number;
  dead: Card[];
  on: boolean;
  onPick: () => void;
}) {
  const { value: map } = useWork(
    "sort",
    useMemo(() => (step.board.length ? [step.board] : null), [step.board]),
  );
  const laid = useMemo(() => layOut(step.range, map, dead), [step, map, dead]);
  const left = step.combos / of;
  return (
    <button type="button" className="left" aria-pressed={on} onClick={onPick}>
      <Mini parts={laid.parts} width={left} />
      <span className="says">
        <span>
          {step.did === "All in already"
            ? "All in, so it's only the card"
            : step.did || "Before they act"}
        </span>
        <span className="fig">
          <b>{comboText(step.combos)}</b> combos{step.street !== "pre" && `, ${pct(left)}`}
        </span>
      </span>
    </button>
  );
}

// ---- paint one ----

function Paint({ hand, board, cards, deal, mode }: Shared) {
  const [player, setPlayer] = useState<PlayerPick>({ type: "reg", does: "open", seat: "button" });
  const [range, setRange] = useState<RangeLike>(() =>
    rangeOfPlayer({ type: "reg", does: "open", seat: "button" }),
  );
  return (
    <div className="tl tl-two">
      <Shown
        who="That's"
        handoff="the range you painted"
        range={useMemo(() => toRange(range), [range])}
        board={board}
        dead={hand}
        paint={{ range, onChange: setRange }}
        before={
          <>
            {mode}
            {cards}
            {deal}
          </>
        }
        after={
          <section className="tl-short">
            <h3>Start from somebody</h3>
            <PlayerRange
              value={player}
              onChange={(p) => {
                setPlayer(p);
                setRange(rangeOfPlayer(p));
              }}
            />
          </section>
        }
      />
    </div>
  );
}

// ---- the range itself ----

/** The sentence, the controls, the grid, and the range laid out on its board. */
function Shown({
  who,
  handoff,
  range,
  board,
  dead,
  before,
  after,
  paint,
  busy = false,
  error,
}: {
  who: string;
  /** What to call it over in the equity tool. */
  handoff: string;
  range: LineStep["range"] | null;
  board: Card[];
  dead: Card[];
  before: ReactNode;
  after?: ReactNode;
  paint?: { range: RangeLike; onChange: (r: RangeLike) => void };
  busy?: boolean;
  error?: string | null;
}) {
  const sort = useWork(
    "sort",
    useMemo(() => (board.length ? [board] : null), [board]),
  );
  const map = board.length ? sort.value : null;
  const seen = useMemo(() => [...board, ...dead], [board, dead]);
  const laid = useMemo<Laid | null>(
    () => (range ? layOut(range, sort.busy ? null : map, seen) : null),
    [range, map, sort.busy, seen],
  );
  const [part, setPart] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  usePopup(picked !== null, () => setPicked(null));
  const only = laid?.parts.some((p) => p.id === part) ? (part as GroupId) : null;

  // After a few streets even the likeliest hand is a long shot, so colour goes by the likeliest one
  // left. A painted range is as bright as you painted it.
  const top = useMemo(
    () => (paint || !laid ? 1 : Math.max(0.01, ...[...laid.cells.values()].map((c) => c.weight))),
    [paint, laid],
  );
  const look = (name: string): CellLook => {
    const cell = laid?.cells.get(name);
    // Painted, and every combo of it is in somebody's hand or on the board.
    if (!cell) return paint && laid ? { tone: "gone", says: "none left" } : {};
    if (!board.length || !cell.most) return { tone: "on", weight: full(cell.weight / top) };
    const weight = (only ? (cell.by.get(only) ?? 0) : cell.weight) / top;
    // Once in a blue moon isn't worth a colour; tap it and it's still there.
    if (weight < 0.03) return {};
    const group = groupOf(only ?? cell.most);
    return { tone: group.tone, weight: full(weight), says: group.label.toLowerCase() };
  };
  const cell = picked ? laid?.cells.get(picked) : undefined;
  const alive =
    picked && range ? liveCombos(range, seen).filter((c) => sameHand(c.cards, picked)) : [];
  const says = error
    ? error
    : !laid
      ? "Working it out…"
      : laid.combos < 0.05
        ? "Nothing in it yet. Paint some hands."
        : sayLaid(who, laid);
  const strip = laid && laid.parts.length > 0 && (
    <Strip
      picked={only}
      onPick={setPart}
      parts={laid.parts.map((p) => ({
        id: p.id,
        label: p.label,
        tone: p.tone,
        share: p.share,
        value: pct(p.share),
        more: [combosText(p.combos), p.more].filter(Boolean).join(", "),
      }))}
    />
  );
  return (
    <>
      <Say text={says} busy={busy || sort.busy} />
      <div>{before}</div>
      <section className="tl-theirs">
        {!paint && strip}
        {paint ? (
          <Painter range={paint.range} onChange={paint.onChange} look={look} />
        ) : (
          <div className="tr-range">
            <Grid
              label="Hands they can have"
              selected={picked}
              onPick={(n) => setPicked(picked === n ? null : n)}
              look={look}
            />
          </div>
        )}
        {paint && strip}
        {!paint && (
          <p className="tr-cell-says" aria-live="polite">
            {picked ? (
              <>
                <b className="fig">{picked}</b>
                {cell
                  ? cell.most
                    ? [...cell.by]
                        .sort((a, b) => b[1] - a[1])
                        .map(([g, w]) => `${comboText(w * cellCombos(picked))} ${groupOf(g).words}`)
                        .join(", ")
                    : combosText(cell.weight * cellCombos(picked))
                  : "not in here any more"}
                {alive.length > 0 && alive.length <= 6 && (
                  <small className="live">
                    {alive.map((c) => (
                      <Cards key={c.cards.join("")} cards={c.cards} />
                    ))}
                  </small>
                )}
              </>
            ) : (
              <small>
                {only
                  ? "Lit: just that part. Tap it again for all of them."
                  : "Tap a hand to look at it, or a part to light it up."}
              </small>
            )}
          </p>
        )}
        {range && laid && laid.combos >= 0.05 && (
          <Link
            className="tr-link"
            to="/training/tools/equity"
            state={{ range, board, hand: dead, who: handoff }}
          >
            Put a hand up against this
          </Link>
        )}
      </section>
      {after}
    </>
  );
}

/** Nearly always there is there. */
const full = (weight: number) => (weight > 0.8 ? 1 : weight);

const sameHand = ([a, b]: readonly [string, string], name: string) =>
  `${a[0]}${b[0]}` === name.slice(0, 2) &&
  (name.length === 2 || (a[1] === b[1]) === name.endsWith("s"));
