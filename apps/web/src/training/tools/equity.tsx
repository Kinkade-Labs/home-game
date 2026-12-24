/** Your hand against everything they could have: how often you win, and which part of it you beat. */
import type { Card } from "@home-game/dealer";
import type { RangeLike } from "@home-game/training/poker";
import { useMemo, useState } from "react";
import type { ToolProps } from "../blocks";
import { cellCombos } from "../marks";
import { usePopup } from "../popups";
import { type CellLook, Grid } from "../range-grid";
import { comboText, GROUPS } from "./groups";
import type { EquityAnswer } from "./jobs";
import {
  Bar,
  boardIn,
  CardsIn,
  cardsIn,
  Fold,
  randomCards,
  readCards,
  Say,
  Segments,
  Strip,
  slots,
} from "./parts";
import { Painter, type PlayerPick, PlayerRange, rangeOfPlayer, sayPlayer } from "./range-input";
import { useWork } from "./work";

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function EquityTool({
  preset,
  handed,
}: ToolProps & { handed?: { range: RangeLike; who: string } }) {
  const [hand, setHand] = useState(() => slots(readCards(preset.hand ?? "As Kd"), 2));
  const [board, setBoard] = useState(() => slots(readCards(preset.board), 5));
  const given = handed?.range ?? (preset.range ? String(preset.range) : null);
  const [how, setHow] = useState<"player" | "paint">(given ? "paint" : "player");
  const [player, setPlayer] = useState<PlayerPick>({
    type: "station",
    does: "callLate",
    seat: "button",
  });
  const [painted, setPainted] = useState<RangeLike | null>(given);
  const range = how === "player" ? rangeOfPlayer(player) : (painted ?? rangeOfPlayer(player));
  const mine = useMemo(() => cardsIn(hand), [hand]);
  const out = useMemo(() => boardIn(board), [board]);
  const {
    value: a,
    busy,
    error,
  } = useWork(
    "equity",
    useMemo(() => (mine.length === 2 ? [mine, range, out] : null), [mine, range, out]),
  );
  const [picked, setPicked] = useState<string | null>(null);
  usePopup(picked !== null && how === "player", () => setPicked(null));

  // By the likeliest hand there is: a range handed over from a long hand is faint all through.
  const top = useMemo(
    () =>
      Math.max(0.01, ...Object.entries(a?.cells ?? {}).map(([n, c]) => c.weight / cellCombos(n))),
    [a],
  );
  const look = (name: string, weight: number): CellLook => {
    const cell = a?.cells[name];
    if (!cell)
      return a && !busy ? { tone: "gone", weight, says: "none left" } : { tone: "on", weight };
    const tone = cell.equity >= 0.6 ? "medium" : cell.equity > 0.4 ? "accent" : "value";
    return {
      tone,
      weight: Math.min(1, cell.weight / cellCombos(name) / top),
      says: `you win ${pct(cell.equity)}`,
    };
  };
  const says = !a
    ? mine.length < 2
      ? "Tap your two cards in."
      : error
        ? /no hands left/.test(error)
          ? "Nothing's left in that range. Give them a hand or two."
          : error
        : "Working it out…"
    : `${a.tie < 0.02 ? `You win **${pct(a.equity)}** of the time` : `Your share is **${pct(a.equity)}**, ties and all,`} against ${how === "player" ? "that range" : handed && painted === handed.range ? handed.who : "this range"}. ${standing(a)}`;
  const cell = picked ? a?.cells[picked] : undefined;
  const legend = a && [
    { tone: "medium", says: "You're well ahead", n: a.ahead },
    { tone: "accent", says: "Close, 40 to 60%", n: a.even },
    { tone: "value", says: "You're well behind", n: a.behind },
  ];
  return (
    <div className="tl tl-two" aria-busy={busy || undefined}>
      <Say text={says} busy={busy} />
      <div>
        <CardsIn
          groups={[
            { id: "hand", label: "You", slots: hand, onChange: setHand },
            { id: "board", label: "Board", slots: board, onChange: setBoard, board: true },
          ]}
        />
        <p className="tl-deal">
          <button
            type="button"
            className="tr-quiet"
            onClick={() => setBoard(slots(randomCards(3, mine as Card[]), 5))}
          >
            Deal a flop
          </button>
          <button
            type="button"
            className="tr-quiet"
            disabled={!cardsIn(board).length}
            onClick={() => setBoard(slots([], 5))}
          >
            Clear the board
          </button>
        </p>
        <section className="tl-short">
          <h3>What they have</h3>
          <Segments
            label="Where the range comes from"
            value={how}
            options={[
              { id: "player", label: "Pick a player" },
              { id: "paint", label: "Paint it" },
            ]}
            onChange={(h) => {
              if (h === "paint" && painted === null) setPainted(rangeOfPlayer(player));
              setHow(h);
            }}
          />
          {how === "player" && <PlayerRange value={player} onChange={setPlayer} />}
        </section>
        {a && (
          <Bar
            parts={[
              { label: "Win", amount: a.win, value: pct(a.win), lit: true },
              { label: "Tie", amount: a.tie >= 0.005 ? a.tie : 0, value: pct(a.tie) },
              { label: "Lose", amount: 1 - a.win - a.tie, value: pct(1 - a.win - a.tie) },
            ]}
          />
        )}
      </div>
      <section className="tl-theirs">
        <Fold title="Hand by hand">
          {how === "player" ? (
            <div className="tr-range">
              <Grid
                label={`${sayPlayer(player)}: how you do against each hand`}
                selected={picked}
                onPick={(n) => setPicked(picked === n ? null : n)}
                look={(n) => {
                  const known = a?.cells[n];
                  return known ? look(n, 1) : {};
                }}
              />
            </div>
          ) : (
            <Painter range={range} onChange={setPainted} look={look} label="Paint their range" />
          )}
          {how === "player" && (
            <p className="tr-cell-says" aria-live="polite">
              {picked ? (
                <>
                  <b className="fig">{picked}</b>
                  {cell ? (
                    <>
                      you win {pct(cell.equity)}
                      <small>
                        {comboText(cell.weight)} {cell.weight === 1 ? "combo" : "combos"}
                      </small>
                    </>
                  ) : (
                    "not in here"
                  )}
                </>
              ) : (
                <small>Tap a hand to see how you do against it.</small>
              )}
            </p>
          )}
          {legend && (
            <ul className="tr-legend tl-key">
              {legend.map((l) => (
                <li key={l.tone}>
                  <span>
                    <i data-tone={l.tone} />
                    <span>{l.says}</span>
                    <b className="fig">{comboText(l.n)}</b>
                    <small className="fig">{pct(l.n / a.combos)}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {a && !a.exact && (
            <p className="tr-note">
              Dealt out {(50_000).toLocaleString("en-US")} times, so it's good to about half a
              point.
            </p>
          )}
        </Fold>
      </section>
      <div>
        {a && a.parts.length > 0 && (
          <section className="tl-short">
            <h3>Part by part</h3>
            <Strip
              parts={GROUPS.flatMap((g) => {
                const p = a.parts.find((x) => x.id === g.id);
                if (!p || p.combos < 0.05) return [];
                return [
                  {
                    id: g.id,
                    label: g.label,
                    tone: g.tone,
                    share: p.combos,
                    value: pct(p.yours),
                    more: `${comboText(p.combos)} of their ${comboText(a.combos)} combos`,
                  },
                ];
              })}
            />
            <p className="tr-note">On the right: how often you win against that part.</p>
          </section>
        )}
      </div>
    </div>
  );
}

/** How much of it you beat and how much beats you, leaving out whichever there's none of. */
export function standing({
  ahead,
  behind,
  combos,
}: Pick<EquityAnswer, "ahead" | "behind" | "combos">) {
  const [up, down] = [share(ahead, combos), share(behind, combos)];
  if (ahead / combos < 0.005 && behind / combos < 0.005) return "It's close with all of it.";
  if (behind / combos < 0.005) return `You're well ahead of ${up}, and behind none.`;
  if (ahead / combos < 0.005) return `You're well behind ${down}, and ahead of none.`;
  return `You're well ahead of ${up} and well behind ${down}.`;
}

/** "about a third of it". */
export function share(n: number, of: number): string {
  const s = of ? n / of : 0;
  if (s < 0.005) return "none of it";
  if (s > 0.995) return "all of it";
  if (s < 0.05) return "a sliver of it";
  const words: [number, string][] = [
    [0.1, "a tenth of it"],
    [0.2, "a fifth of it"],
    [0.25, "a quarter of it"],
    [1 / 3, "a third of it"],
    [0.5, "half of it"],
    [2 / 3, "two-thirds of it"],
    [0.75, "three-quarters of it"],
    [0.9, "nine-tenths of it"],
    [1, "nearly all of it"],
  ];
  const [near] = words.sort((a, b) => Math.abs(a[0] - s) - Math.abs(b[0] - s));
  return near?.[1] ?? pct(s);
}
