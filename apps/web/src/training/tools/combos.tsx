/** Counting combos: how many ways they can have it, and what the cards you can see take away. */
import type { Card } from "@home-game/dealer";
import {
  countCombos,
  HAND_NAMES,
  liveCombos,
  type RangeLike,
  rangeCells,
} from "@home-game/training/poker";
import { useMemo, useState } from "react";
import type { ToolProps } from "../blocks";
import { Icon } from "../icons";
import { cellCombos } from "../marks";
import { Cards, InlineCard } from "../text";
import { combosText, comboText } from "./groups";
import { CardsIn, cardsIn, readCards, Say, Segments, slots } from "./parts";
import { Notation, Painter } from "./range-input";

/** Things worth counting; the sets are whatever's on the board. */
function examplesOn(board: Card[]): { id: string; label: string }[] {
  const ranks = [...new Set(board.map((c) => c[0]))];
  return [
    { id: "AK", label: "A-K" },
    { id: "QQ+", label: "Queens or better" },
    ...(ranks.length
      ? [{ id: ranks.map((r) => `${r}${r}`).join(", "), label: "Any set here" }]
      : []),
    { id: "A2s+", label: "Suited aces" },
  ];
}

const n = comboText;

/** The preset's dead cards, put where they'd be: two are a hand, three or more a board, five both. */
export function placeDead(dead: Card[]): { hand: Card[]; board: Card[] } {
  if (dead.length === 3 || dead.length === 4) return { hand: [], board: dead };
  return { hand: dead.slice(0, 2), board: dead.slice(2, 7) };
}

export default function Combos({ preset }: ToolProps) {
  const start = useMemo(() => placeDead(readCards(preset.dead ?? "As Qs Kh 8d 3c")), [preset.dead]);
  const [hand, setHand] = useState(() => slots(start.hand, 2));
  const [board, setBoard] = useState(() => slots(start.board, 5));
  const [range, setRange] = useState<RangeLike>(String(preset.range ?? "AA, KK, 88, 33, AK"));
  const [open, setOpen] = useState<string | null>(null);
  const [grid, setGrid] = useState(false);
  const dead = useMemo(() => [...cardsIn(hand), ...cardsIn(board)], [hand, board]);

  const count = useMemo(() => {
    const cells = rangeCells(range);
    // Biggest first, the way the grid reads.
    const names = HAND_NAMES.filter((name) => (cells[name] ?? 0) > 0);
    const live = new Map<string, { combos: ReturnType<typeof liveCombos>; sum: number }>();
    for (const name of names) live.set(name, { combos: [], sum: 0 });
    for (const c of liveCombos(range, dead)) {
      const [a, b] = c.cards;
      const name = a[0] === b[0] ? `${a[0]}${b[0]}` : `${a[0]}${b[0]}${a[1] === b[1] ? "s" : "o"}`;
      const at = live.get(name);
      if (at) {
        at.combos.push(c);
        at.sum += c.weight;
      }
    }
    // Suited and offsuit together read as one hand: "AK, 16".
    const rows: {
      name: string;
      full: number;
      left: number;
      combos: ReturnType<typeof liveCombos>;
    }[] = [];
    for (const name of names) {
      const base = name.slice(0, 2);
      const both = name.length === 3 && names.includes(`${base}s`) && names.includes(`${base}o`);
      if (both && name.endsWith("o")) continue;
      const parts = both ? [`${base}s`, `${base}o`] : [name];
      rows.push({
        name: both ? base : name,
        full: parts.reduce((s, p) => s + (cells[p] ?? 0) * cellCombos(p), 0),
        left: parts.reduce((s, p) => s + (live.get(p)?.sum ?? 0), 0),
        combos: parts.flatMap((p) => live.get(p)?.combos ?? []),
      });
    }
    const all = countCombos(range);
    const left = countCombos(range, dead);
    const blocks = dead
      .map((card) => ({ card, takes: all - countCombos(range, [card]) }))
      .filter((b) => b.takes > 0)
      .sort((a, b) => b.takes - a.takes);
    return { rows, all, left, blocks };
  }, [range, dead]);

  const { rows, all, left, blocks } = count;
  const examples = useMemo(() => examplesOn(cardsIn(board)), [board]);
  const says = !all
    ? "Name a hand or two and count them."
    : !dead.length
      ? `**${combosText(all)}**. Tap in the cards you can see and watch it drop.`
      : left === all
        ? `**${combosText(left)}**, and none of the cards you can see change that.`
        : `**${combosText(left)}** left. It would be ${n(all)} from a full deck, so the cards you can see took ${n(all - left)}.`;

  return (
    <div className="tl tl-two">
      <Say text={says} />
      <div>
        <CardsIn
          groups={[
            { id: "hand", label: "You", slots: hand, onChange: setHand },
            { id: "board", label: "Board", slots: board, onChange: setBoard, board: true },
          ]}
        />
        <section className="tl-short">
          <h3>What you're counting</h3>
          <Segments
            quiet
            label="Examples"
            value={typeof range === "string" ? range : null}
            options={examples}
            onChange={setRange}
          />
          {grid ? (
            <Painter range={range} onChange={setRange} label="Pick the hands to count" />
          ) : (
            <Notation range={range} onChange={setRange} />
          )}
          <button
            type="button"
            className="tr-quiet tl-start"
            aria-expanded={grid}
            onClick={() => setGrid(!grid)}
          >
            {grid ? "Put the grid away" : "Pick them on the grid"}
          </button>
        </section>
      </div>
      <section className="tl-theirs">
        <ul className="tl-count" aria-label="Hand by hand">
          {rows.slice(0, 40).map((r) => (
            <li key={r.name}>
              <button
                type="button"
                aria-expanded={open === r.name}
                disabled={!r.combos.length}
                onClick={() => setOpen(open === r.name ? null : r.name)}
              >
                <b>{r.name}</b>
                <span className="bar" aria-hidden="true">
                  <i style={{ width: `${(r.full / 16) * 100}%` }} />
                  <i data-on style={{ width: `${(r.left / 16) * 100}%` }} />
                </span>
                <span className="fig">
                  {r.left !== r.full && <s>{n(r.full)}</s>} <b>{n(r.left)}</b>
                </span>
                {r.combos.length > 0 ? <Icon name={open === r.name ? "up" : "down"} /> : <span />}
              </button>
              {open === r.name && (
                <p>
                  {r.combos.map((c) => (
                    <Cards key={c.cards.join("")} cards={c.cards} />
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>
        {rows.length > 40 && <p className="tr-note">And {rows.length - 40} more hands.</p>}
        <p className="tr-note">
          From a full deck: 6 for a pair, 16 for two different cards (4 suited, 12 not).
        </p>
        {blocks.length > 0 && (
          <section className="tl-short">
            <h3>What blocks what</h3>
            <ul className="tl-blocks">
              {blocks.map((b) => (
                <li key={b.card}>
                  <InlineCard card={b.card} />
                  <span>takes out</span>
                  <b className="fig">{n(b.takes)}</b>
                </li>
              ))}
            </ul>
            <p className="tr-note">
              Each on its own. Two cards can block the same combo, so they don't always add up.
            </p>
          </section>
        )}
      </section>
    </div>
  );
}
