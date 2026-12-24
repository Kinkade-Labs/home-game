/**
 * "What could they have had?": a finished hand, a street at a time, with everything that kind of
 * player would have played this way on the grid. Each thing they did takes hands away, and you
 * watch them go. What they really had comes last.
 */
import type { Card } from "@home-game/dealer";
import type { ArenaHoldKind, ArenaRange, ArenaRangeStreet } from "@home-game/protocol";
import { PLAYERS } from "@home-game/training/players";
import { useEffect, useMemo, useState } from "react";
import { get } from "../../api";
import { Av } from "../../avatars";
import { errorText } from "../../home/ui";
import { Icon } from "../icons";
import { handName, liveCombos, readHand } from "../kit/poker";
import { cellCombos } from "../marks";
import { usePopup } from "../popups";
import { type CellLook, Grid } from "../range-grid";
import { Cards } from "../text";
import { percent, plural } from "../words";
import type { ArenaView } from "./hook";
import { actText, foldedOn, type HandStory, resultText, STREET_NAMES, worthAsking } from "./story";
import type { AtTable } from "./table";
import { coverOf, pickLabel, type Read } from "./think";
import { aType, cap } from "./words";

const cache = new Map<string, Promise<ArenaRange>>();
function rangeOf(table: string, hand: number, player: string): Promise<ArenaRange> {
  const key = `${table}:${hand}:${player}`;
  let found = cache.get(key);
  if (!found) {
    found = get<ArenaRange>(
      `/api/practice/${table}/hands/${hand}/range?player=${encodeURIComponent(player)}`,
    );
    found.catch(() => cache.delete(key));
    cache.set(key, found);
  }
  return found;
}

export function HandPanel({ at, view }: { at: AtTable; view: Extract<ArenaView, { t: "hand" }> }) {
  const done = useMemo(() => at.hands.filter((h) => h.done), [at.hands]);
  // Opened with no hand named, it stays on the one it opened on, even as more are dealt.
  const [number, setNumber] = useState(
    () =>
      view.hand ??
      [...done].reverse().find((h) => worthAsking(h, at.you).length > 0)?.number ??
      done.at(-1)?.number,
  );
  const i = done.findIndex((h) => h.number === number);
  const hand = done[i];
  const people = hand ? worthAsking(hand, at.you) : [];
  const [who, setWho] = useState(view.player);
  const player = who && people.includes(who) ? who : people[0];
  if (!hand)
    return (
      <div className="ar-body">
        <p className="tr-lead">Play a hand first. Then come and see what they could have had.</p>
      </div>
    );
  const to = (n: number) => {
    const next = done[n];
    if (next) setNumber(next.number);
  };
  const hole = at.data.mine[hand.number]?.find((e) => e.type === "hole");
  const mine = hole?.type === "hole" ? hole.cards : [];
  return (
    <>
      <div className="ar-body">
        <div className="ar-hand">
          <button
            type="button"
            className="tr-ib"
            aria-label="The hand before"
            disabled={i <= 0}
            onClick={() => to(i - 1)}
          >
            <Icon name="back" />
          </button>
          <p>
            <b>
              Hand {hand.number}
              {mine.length > 0 && (
                <>
                  {" "}
                  <small>you had</small> <Cards cards={mine} />
                </>
              )}
            </b>
            <small>{resultText(hand, at.you, at.nameOf)}</small>
          </p>
          <button
            type="button"
            className="tr-ib"
            aria-label="The hand after"
            disabled={i >= done.length - 1}
            onClick={() => to(i + 1)}
          >
            <Icon name="next" />
          </button>
        </div>
        {people.length > 1 && (
          <div className="ar-people" role="radiogroup" aria-label="Whose hand">
            {people.map((p) => (
              // biome-ignore lint/a11y/useSemanticElements: styled as a chip.
              <button
                type="button"
                role="radio"
                key={p}
                aria-checked={p === player}
                onClick={() => setWho(p)}
              >
                <Av name={at.faceOf(p)} size="s" />
                {at.nameOf(p)}
              </button>
            ))}
          </div>
        )}
        {!player && (
          <p className="tr-lead">
            Everybody folded, so there's nothing to read. That's most of poker.
          </p>
        )}
      </div>
      {player && (
        <Reading key={`${hand.number}:${player}`} at={at} hand={hand} player={player} mine={mine} />
      )}
    </>
  );
}

const TONE: Record<ArenaHoldKind, NonNullable<CellLook["tone"]>> = {
  value: "value",
  medium: "medium",
  draw: "draw",
  air: "air",
};
const KIND_WORDS: Record<ArenaHoldKind, string> = {
  value: "a strong hand",
  medium: "a pair",
  draw: "a draw",
  air: "nothing much",
};
/** Less than this much of a hand is left and it's gone, for the eye. */
const THERE = 0.03;

function Reading({
  at,
  hand,
  player,
  mine,
}: {
  at: AtTable;
  hand: HandStory;
  player: string;
  /** Your cards: they weren't in anybody else's hand. */
  mine: readonly Card[];
}) {
  const bot = at.bots.get(player);
  const name = at.nameOf(player);
  const known = !!bot?.type;
  const [range, setRange] = useState<ArenaRange | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  usePopup(picked !== null, () => setPicked(null));
  const [tries, setTries] = useState(0);
  const { table } = at;
  useEffect(() => {
    void tries;
    if (!known) return;
    let on = true;
    rangeOf(table, hand.number, player).then(
      (r) => on && setRange(r),
      (e) => on && setError(errorText(e)),
    );
    return () => {
      on = false;
    };
  }, [known, table, hand.number, player, tries]);

  const last = (range?.streets.length ?? 1) - 1;
  const go = (n: number) => {
    setStep(Math.max(0, Math.min(last, n)));
    setPicked(null);
  };

  if (!known)
    return (
      <div className="ar-body">
        <div className="ar-locked">
          <p className="tr-lead">
            A range starts with who's holding it. Say what you think {name} is, and this opens up.
          </p>
          <button
            type="button"
            className="tr-btn primary"
            onClick={() => at.onView({ t: "player", player })}
          >
            Work out {name}
          </button>
        </div>
      </div>
    );
  if (error)
    return (
      <div className="ar-body">
        <p className="ar-error" role="alert">
          {error}
        </p>
        <button
          type="button"
          className="tr-btn"
          onClick={() => {
            setError(null);
            setTries((n) => n + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  if (!range) return <p className="tr-wait">Counting hands…</p>;

  // Each street's hands are weighed against its own likeliest one, so an act that says nothing can
  // leave the count a little higher. Nobody gains hands: it stays where it was.
  const left: number[] = [];
  for (const s of range.streets) left.push(Math.min(s.combos, left.at(-1) ?? s.combos));
  const count = left[step] as number;
  const were = left[step - 1];
  const now = range.streets[step] as ArenaRangeStreet;
  const before = range.streets[step - 1];
  const story = hand.streets.find((s) => s.street === now.street);
  const shown = hand.shown[player];
  const had = step === last && shown?.length === 2 ? shown : null;
  const cell = had ? handName(had) : null;
  const read = at.reads.find(
    (r) => r.hand === hand.number && r.player === player && r.street === now.street,
  );
  const next = range.streets[step + 1];

  return (
    <>
      <div className="ar-body ar-reading">
        <div className="ar-streets" role="tablist" aria-label="Street by street">
          {range.streets.map((s, n) => (
            <button
              type="button"
              role="tab"
              key={s.street}
              aria-selected={n === step}
              data-past={n < step || undefined}
              onClick={() => go(n)}
            >
              <span>{STREET_NAMES[s.street]}</span>
              <b className="fig">{n <= step ? left[n] : "?"}</b>
              <i style={{ width: `${n <= step ? shareLeft(left[n], left[0]) : 0}%` }} />
            </button>
          ))}
        </div>
        <p className="ar-did">
          {now.board.length > 0 && <Cards cards={now.board} />}
          <span>
            <Line story={story} player={player} at={at} />
          </span>
        </p>
        {had && cell && (
          <section className="ar-had">
            <h3>
              {cap(name)} had <Cards cards={had} />
            </h3>
            <p>{hadText(had, now, likely(cell, now, mine))}</p>
          </section>
        )}
        <figure>
          <Grid
            label={`${name}'s hands ${STREET_NAMES[now.street].toLowerCase()}`}
            selected={picked ?? cell}
            onPick={(n) => setPicked(picked === n ? null : n)}
            look={(n) => lookOf(n, mine, now, before)}
          />
          <figcaption className="tr-cell-says" aria-live="polite">
            {picked ? (
              <CellSays name={picked} mine={mine} now={now} before={before} />
            ) : (
              <small>
                {were === undefined
                  ? `${plural(count, "hand")}, the way ${aType(PLAYERS[range.type].name)} plays them.`
                  : count > were * 0.95
                    ? `Still about ${plural(count, "hand")}. That told you next to nothing.`
                    : `${plural(count, "hand")} left of ${were}. Hatched ones just went.`}
              </small>
            )}
          </figcaption>
        </figure>

        {now.holds.length > 0 && <Holds holds={now.holds} />}
        {read && <YourRead read={read} now={now} />}
        <p className="tr-foot-note">
          {step === last && !had
            ? foldedOn(hand, player)
              ? `${cap(name)} folded, so this is what they let go of, and you'll never know which. `
              : `${cap(name)} never showed. This is as close as anybody gets. `
            : ""}
          Counted from what they did and what you held, never from their cards.
        </p>
      </div>
      <footer className="ar-foot">
        <button
          type="button"
          className="tr-btn"
          aria-label="Back a street"
          disabled={step === 0}
          onClick={() => go(step - 1)}
        >
          <Icon name="back" />
        </button>
        {next ? (
          <button type="button" className="tr-btn primary" onClick={() => go(step + 1)}>
            On to the {STREET_NAMES[next.street].toLowerCase()}
          </button>
        ) : (
          <button type="button" className="tr-btn primary" onClick={at.onClose}>
            Back to the game
          </button>
        )}
      </footer>
    </>
  );
}

const shareLeft = (now = 0, first = 1) =>
  Math.max(3, Math.min(100, (100 * now) / Math.max(1, first)));

function lookOf(
  name: string,
  mine: readonly Card[],
  now: ArenaRangeStreet,
  before?: ArenaRangeStreet,
): CellLook {
  const w = likely(name, now, mine);
  if (w >= THERE) {
    const kind = now.kinds[name];
    return {
      tone: kind ? TONE[kind] : "accent",
      weight: w > 0.97 ? 1 : w,
      says: kind ? KIND_WORDS[kind] : "in",
    };
  }
  return before && likely(name, before, mine) >= THERE ? { tone: "gone", says: "gone" } : {};
}

/** Everybody still interested on a street, in order, with the one we're reading picked out. */
function Line({
  story,
  player,
  at,
}: {
  story: HandStory["streets"][number] | undefined;
  player: string;
  at: AtTable;
}) {
  const acts = (story?.acts ?? []).filter(
    (a) => a.player === player || !(story?.street === "pre" && a.did === "fold"),
  );
  if (!acts.length) return <>All the money was in already.</>;
  return acts.map((a, i) => {
    const text = `${cap(at.nameOf(a.player))} ${actText(a, a.player === at.you)}`;
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: a hand that's over never changes.
      <span key={i} data-them={a.player === player || undefined}>
        {text}
        {i < acts.length - 1 ? ", " : "."}
      </span>
    );
  });
}

function Holds({ holds }: { holds: ArenaRangeStreet["holds"] }) {
  const most = Math.max(...holds.map((h) => h.share));
  return (
    <ul className="ar-holds">
      {holds
        .filter((h) => h.share >= 0.005)
        .map((h) => (
          <li key={h.label}>
            <span>{cap(h.label)}</span>
            <span className="bar" aria-hidden="true">
              <i data-tone={TONE[h.kind]} style={{ width: `${(100 * h.share) / most}%` }} />
            </span>
            <b className="fig">{h.share < 0.01 ? "<1%" : percent(h.share)}</b>
          </li>
        ))}
    </ul>
  );
}

function YourRead({ read, now }: { read: Read; now: ArenaRangeStreet }) {
  const cover = coverOf(now);
  const share = read.picks.reduce((sum, id) => sum + (cover[id] ?? 0), 0);
  const said = read.picks.map((id) => pickLabel(read.street, id).toLowerCase()).join("; ");
  return (
    <section className="tr-noticed ar-read">
      <h3>What you said at the time</h3>
      <p>
        {cap(said)}. That's <b>{percent(share)}</b> of what's on the grid.
      </p>
    </section>
  );
}

function CellSays({
  name,
  mine,
  now,
  before,
}: {
  name: string;
  mine: readonly Card[];
  now: ArenaRangeStreet;
  before?: ArenaRangeStreet;
}) {
  const w = likely(name, now, mine);
  const live = liveCombos(name, [...now.board, ...mine]);
  const first = live[0];
  const made = now.board.length >= 3 && first ? readHand(first.cards, now.board).made.label : null;
  return (
    <>
      <b className="fig">{name}</b>
      {w >= THERE
        ? often(w)
        : before && likely(name, before, mine) >= THERE
          ? "gone now"
          : live.length
            ? "not in here"
            : "can't be: you can see the cards"}
      {made && <small>{made}</small>}
    </>
  );
}
/**
 * How often they'd have it: what's in a cell is a share of all its combos, but the ones you and
 * the board hold were never theirs to have.
 */
function likely(name: string, range: ArenaRangeStreet, mine: readonly Card[]): number {
  const share = range.cells[name] ?? 0;
  if (share === 0) return 0;
  const left = liveCombos(name, [...range.board, ...mine]).length;
  return left ? Math.min(1, (share * cellCombos(name)) / left) : 0;
}
const often = (w: number) =>
  w > 0.6
    ? "nearly always here"
    : w > 0.25
      ? "often here"
      : w > 0.1
        ? "sometimes here"
        : "seldom here";

function hadText(cards: readonly Card[], now: ArenaRangeStreet, w: number): string {
  const made = now.board.length >= 3 ? `${cap(readHand(cards, now.board).made.label)}. ` : "";
  if (w >= 0.25) return `${made}Right in the middle of what we'd expect.`;
  if (w >= THERE) return `${made}It's in there, at the thin end.`;
  return `${made}Not on the grid. People surprise you; that's why it's a range and not an answer.`;
}
