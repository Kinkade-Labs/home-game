/**
 * The table itself (1C, on 2G's layout): the rim, the pot and the board in the middle, the seats
 * round it with their stacks, card backs, badges and bets, the dealer button, and your seat at the
 * bottom with your cards in your hands. Who's still in sits in a faint blue pool with clear card
 * backs; a folded seat goes grey; the acting seat has the amber spotlight and the ring clock.
 *
 * Only what the view carries: other players' cards appear only once shown (`seat.shown`). The
 * moving parts (labels, chips, flips) are the director's (director.ts), over this.
 */
import { type Card, GAME_TYPES, type SeatInHand, type TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { type CSSProperties, useRef } from "react";
import { Av } from "../avatars";
import { dollars } from "../money";
import { CardFace, cardName, rankText, suitSymbol } from "./cards";
import { Count } from "./count";
import type { Place } from "./layout";
import { firstName } from "./log-view";
import { TUNE } from "./tune";

type ViewSeat = NonNullable<TableView["seats"][number]>;

const at = (p: readonly [number, number]) =>
  ({ "--x": `${p[0]}%`, "--y": `${p[1]}%` }) as CSSProperties;

/** A card as a button's content (the draw): the face without its own `.pc` box. */
function CardInner({ card }: { card: Card }) {
  const s = suitSymbol(card);
  return (
    <>
      {rankText(card)}
      <i>{s}</i>
      <span className="big">{s}</span>
      <span className="bk" aria-hidden="true" />
    </>
  );
}

/** A face-up card that can be turned over: its back (`.bk`) shows while the director flips it. */
function Flippable({ card, className }: { card: Card; className?: string }) {
  const s = suitSymbol(card);
  return (
    <span className={className ? `pc ${className}` : "pc"} data-s={card[1]}>
      {rankText(card)}
      <i>{s}</i>
      <span className="big">{s}</span>
      <span className="bk" aria-hidden="true" />
    </span>
  );
}

const cardClass = (card: Card, marked: boolean, up: Card[]) =>
  ["pc", marked ? "out" : "", up.includes(card) ? "up" : ""].filter(Boolean).join(" ");

function Board({
  cards,
  slots,
  run,
  shared,
}: {
  cards: Card[];
  slots: number;
  run?: string;
  /** The cards both runs share: drawn quieter on the second run's board. */
  shared?: number;
}) {
  const empties = Math.max(0, slots - cards.length);
  return (
    <div
      className="board"
      data-run={run}
      role="img"
      aria-label={`${run ? `${run}: ` : "Board: "}${cards.map(cardName).join(", ") || "no cards yet"}`}
    >
      {cards.map((c, i) => (
        <CardFace key={c} card={c} className={shared && i < shared ? "dup" : undefined} />
      ))}
      {Array.from({ length: empties }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: empty slots are interchangeable.
        <span key={i} className="pc slot" aria-hidden="true" />
      ))}
    </div>
  );
}

const TROPHY = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
    <path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />
  </svg>
);

/** A nit button: a small sewing button (a disc with two holes). */
const NIT_BUTTON = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="nit-ic">
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="9.6" cy="12" r="1.3" className="hole" />
    <circle cx="14.4" cy="12" r="1.3" className="hole" />
  </svg>
);

/**
 * Hands won this game (a trophy and a number), and the streak from 2 in a row; beside the trophy,
 * the nit buttons they've taken (hidden at 0). A player who hasn't won a hand yet shows none of it
 * (a table of trophies with 0 on them at the start says nothing).
 */
export function Badges({ won, streak, nit = 0 }: { won: number; streak: number; nit?: number }) {
  if (!won && !nit) return null;
  return (
    <>
      <span className="wins">
        <span className="won" role="img" aria-label={`${won} hands won`}>
          {TROPHY}
          {won}
        </span>
        {nit ? (
          <span className="nitb" role="img" aria-label={`${nit} nit button${nit === 1 ? "" : "s"}`}>
            {NIT_BUTTON}
            {nit}
          </span>
        ) : null}
      </span>
      <span
        className={streak >= 2 ? "streak" : "streak none"}
        role="img"
        aria-label={streak >= 2 ? `${streak} in a row` : undefined}
        aria-hidden={streak >= 2 ? undefined : true}
      >
        🔥{streak}
      </span>
    </>
  );
}

export interface FeltProps {
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
  places: Place[];
  /** Whose turn the table shows (the director moves it on at the turn's moment). */
  acting: string | null;
  /** Whole seconds left on the acting player's clock. */
  sec: number | null;
  /** The note in your turn row while you type an amount ("min raise $90"). */
  note: { text: string; err: boolean } | null;
  /** What the pot shows. */
  pot: number;
  onSeat: (player: string) => void;
  onEmpty: (seat: number) => void;
  onMine: () => void;
  /** Your draw: the cards you've marked to throw away, and tapping one to mark it. */
  marked?: Card[];
  onCard?: (card: Card) => void;
  /** Players sitting this hand out (a lineup hand they said no to). */
  skipping?: string[];
}

export function Felt({
  view,
  you,
  players,
  places,
  acting,
  sec,
  note,
  pot,
  onSeat,
  onEmpty,
  onMine,
  marked = [],
  onCard,
  skipping = [],
}: FeltProps) {
  const hand = view.hand;
  const live = hand && hand.phase !== "done" ? hand : null;
  const done = hand?.phase === "done";
  const inHand = new Map<string, SeatInHand>((hand?.seats ?? []).map((s) => [s.id, s]));
  const mySeat = view.seats.find((s) => s?.player === you) ?? null;
  const stats = view.stats ?? {};
  // Nit buttons taken, by player (the nit game's count).
  const nits = view.sideCounts?.nit ?? {};
  const hurry = sec !== null && sec <= TUNE.clock.hurry;
  // The hand's own game: a bomb pot can be another game than the table's.
  const gameType = hand ? GAME_TYPES[hand.game] : undefined;
  const smallBlind =
    hand && gameType?.forced === "blinds" && !hand.modifiers.includes("bomb-pot")
      ? (hand.seats.length === 2 ? hand.seats[0] : hand.seats[1])?.id
      : undefined;
  const button =
    hand?.button ?? (view.buttonSeat !== null ? view.seats[view.buttonSeat]?.player : undefined);
  const buttonSeat = view.seats.findIndex((s) => s?.player === button);
  // Five places on a board (every game with a board in this build is a Hold'em).
  const slots = 5;
  const twice = hand?.runs === 2;
  // Before the flop (the blinds' round): straddles are still labelled.
  const preflop = !!live && live.boards.every((b) => b.length === 0);
  const boards = hand?.boards.length ? hand.boards : [[]];
  // With two runs, the cards both share are the ones the second board started with.
  const shared = twice ? countShared(boards[0] ?? [], boards[1] ?? []) : 0;

  const seatEl = (s: ViewSeat) => {
    const place = places[s.seat];
    if (!place) return null;
    const h = inHand.get(s.player);
    const folded = !!h?.folded;
    const out = s.sittingOut || (!!live && !h);
    const isActing = acting === s.player;
    const name = firstName(players, s.player);
    const p = players[s.player];
    const tag = s.sittingOut
      ? s.away
        ? "Away"
        : "Out"
      : live && !h && skipping.includes(s.player)
        ? "Sits out"
        : h?.allIn
          ? "All in"
          : isActing && live?.phase === "draw"
            ? "drawing…"
            : s.player === smallBlind
              ? "SB"
              : s.away
                ? "Away"
                : null;
    // Face-down cards: two small backs, with a count when there are more than two.
    const down = h && !h.folded && !h.shown && live ? h.cardCount - h.faceUp.length : 0;
    // Face up for everyone: cards they kept (Celestial), and the replacement they're deciding on.
    const pending = isActing && live?.pendingFaceUp ? live.pendingFaceUp : null;
    const up = h && !h.folded && !h.shown && live ? h.faceUp : [];
    // Still in, but the pot went elsewhere.
    const lost = done && !!h && !h.folded && !(hand?.won[s.player] ?? 0);
    const st = stats[s.player];
    const cls = [
      "seat",
      folded || out ? "folded" : "",
      isActing ? "acting" : "",
      isActing && hurry ? "hurry" : "",
      h?.shown ? "showing" : "",
      lost ? "lost" : "",
      place.seat[0] > 50 ? "east" : "",
      place.seat[0] < 15 ? "edge-w" : place.seat[0] > 85 ? "edge-e" : "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <button
        type="button"
        className={cls}
        key={s.player}
        data-p={s.player}
        data-n={down + up.length}
        style={at(place.seat)}
        onClick={() => onSeat(s.player)}
        aria-label={`${name}, ${dollars(s.stack)}`}
      >
        <span className="aw">
          <Av name={p?.avatar ?? "shark"} />
          <span className="ring" aria-hidden="true" />
          {down > 0 ? (
            <span className="backs" title={`${down} cards`}>
              <i />
              {down > 1 ? <i /> : null}
              {down > 2 ? <b>{down}</b> : null}
            </span>
          ) : null}
          {up.length || pending ? (
            <span
              className="faceup"
              role="img"
              aria-label={`Face up: ${[...up, ...(pending ? [pending] : [])].map(cardName).join(", ")}`}
            >
              {up.map((c) => (
                <CardFace key={c} card={c} />
              ))}
              {pending ? <CardFace key={pending} card={pending} className="pending" /> : null}
            </span>
          ) : null}
          {h?.shown ? (
            <span
              className={`shown n${h.shown.length}`}
              role="img"
              aria-label={`Shows ${h.shown.map(cardName).join(", ")}`}
            >
              {h.shown.map((c) => (
                <Flippable key={c} card={c} className="mini" />
              ))}
            </span>
          ) : null}
          {st || nits[s.player] ? (
            <Badges won={st?.handsWon ?? 0} streak={st?.streak ?? 0} nit={nits[s.player]} />
          ) : null}
        </span>
        <span className="nm">
          {name}
          {tag ? <em>{tag}</em> : null}
        </span>
        <Count className="stk" id={`stack:${s.player}`} value={s.stack} />
        <span className="clock">{isActing && sec !== null ? `${sec}s` : ""}</span>
      </button>
    );
  };

  const empties =
    mySeat === null && view.status === "open"
      ? view.seats.flatMap((s, i) => (s === null ? [i] : []))
      : [];

  const myHand = you ? inHand.get(you) : undefined;
  const myCards = hand?.you?.cards ?? [];
  // Your cards everyone can see (kept face up in Celestial).
  const myUp = myHand?.faceUp ?? [];
  const myTurn = acting !== null && acting === you;
  const actingPlace =
    acting && acting !== you
      ? places[view.seats.find((s) => s?.player === acting)?.seat ?? -1]
      : undefined;
  const mine = you ? stats[you] : undefined;
  // The spotlight stays where it was while it's off, so it fades there and glides from there.
  const spotAt = useRef<Place["seat"] | null>(null);
  if (actingPlace) spotAt.current = actingPlace.seat;

  return (
    <div className="room" id="room">
      <div className="rim" aria-hidden="true" />
      {/* A pool of amber light under whoever's acting; it glides to the next seat. */}
      <div
        className={actingPlace ? "spot on" : "spot"}
        aria-hidden="true"
        style={spotAt.current ? at(spotAt.current) : undefined}
      />

      <div
        className={["center", boards.length > 1 ? "two" : "", twice ? "twice" : ""]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="pot">
          Pot <Count className="fig" id="pot" value={pot} />
        </div>
        {boards.map((b, i) => (
          <Board
            // biome-ignore lint/suspicious/noArrayIndexKey: boards are in order and never move.
            key={i}
            cards={b}
            slots={slots}
            run={
              twice ? (i === 0 ? "Run 1" : "Run 2 · half the pot · first run counts") : undefined
            }
            shared={twice && i === 1 ? shared : undefined}
          />
        ))}
      </div>

      {view.seats.map((s) => (s && s.player !== you ? seatEl(s) : null))}

      {empties.map((i) => {
        const place = places[i];
        if (!place) return null;
        return (
          <button
            type="button"
            className="seat empty"
            key={`empty-${i}`}
            style={at(place.seat)}
            onClick={() => onEmpty(i)}
            aria-label={`Sit down in seat ${i + 1}`}
          >
            <span className="aw">
              <span className="av" />
            </span>
            <span className="nm">Sit here</span>
            <span className="stk">&nbsp;</span>
          </button>
        );
      })}

      {/* Every bet in front of a seat: a chip and a pale pill (always there, hidden at none). A
          straddle, until its straddler acts again, is labelled. */}
      {(hand?.seats ?? []).map((h) => {
        const s = view.seats.find((x) => x?.player === h.id);
        const place = s ? places[s.seat] : undefined;
        if (!place) return null;
        const v = live ? h.committed : 0;
        const straddle =
          v > 0 && preflop && hand?.straddles.some((st) => st.player === h.id && st.amount === v);
        return (
          <span
            className={v > 0 ? (straddle ? "bet straddle" : "bet") : "bet off"}
            key={`b-${h.id}`}
            data-p={h.id}
            style={at(place.bet)}
          >
            {v > 0 ? <b>{dollars(v)}</b> : null}
            {straddle ? <i className="tagged">Straddle</i> : null}
          </span>
        );
      })}

      {buttonSeat >= 0 && places[buttonSeat] ? (
        <span
          className="dbtn"
          title={`Dealer: ${button ? firstName(players, button) : ""}`}
          style={at((places[buttonSeat] as Place).dealer)}
        >
          D
        </span>
      ) : null}

      {mySeat && you ? (
        <div
          className={[
            "me",
            myHand?.folded ? "folded" : "",
            !myCards.length || !myHand ? "nocards" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          id="me"
        >
          {myCards.length && onCard ? (
            // Drawing: tap a card to mark it to throw away (it lifts and dims).
            <div className={`hole n${myCards.length} picking`}>
              {myCards.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={cardClass(c, marked.includes(c), myUp)}
                  data-s={c[1]}
                  aria-pressed={marked.includes(c)}
                  aria-label={`${cardName(c)}${marked.includes(c) ? ", throwing away" : ""}`}
                  onClick={() => onCard(c)}
                >
                  <CardInner card={c} />
                </button>
              ))}
            </div>
          ) : myCards.length ? (
            <div
              className={`hole n${myCards.length}${myHand?.folded ? " folded" : ""}`}
              role="img"
              aria-label={`Your cards${myHand?.folded ? ", folded" : ""}: ${myCards.map(cardName).join(", ")}`}
            >
              {myCards.map((c) => (
                <Flippable key={c} card={c} className={myUp.includes(c) ? "up" : undefined} />
              ))}
            </div>
          ) : null}
          <button
            type="button"
            className={myTurn && hurry ? "plate hurry" : "plate"}
            onClick={onMine}
            aria-label="Your seat"
          >
            <span className={myTurn ? `aw-me acting${hurry ? " hurry" : ""}` : "aw-me"}>
              <Av name={players[you]?.avatar ?? "shark"} />
              <span className="ring" aria-hidden="true" />
            </span>
            <b>You</b>
            <Count className="fig" id={`stack:${you}`} value={mySeat.stack} />
            {mine || nits[you] ? (
              <Badges won={mine?.handsWon ?? 0} streak={mine?.streak ?? 0} nit={nits[you]} />
            ) : null}
            {mySeat.sittingOut ? (
              <em>{mySeat.stack === 0 ? "Out of chips" : "Sitting out"}</em>
            ) : live && !myHand && skipping.includes(you) ? (
              <em>Sitting this one out</em>
            ) : null}
          </button>
          <div
            className={[
              "turn",
              sec !== null && sec <= TUNE.clock.warn ? "warn" : "",
              hurry ? "hurry" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            id="turn"
            aria-hidden={!myTurn}
          >
            <span>
              <span id="turn-lbl">Your turn</span>
              {note?.text ? (
                <span id="turn-note" className={note.err ? "err" : undefined}>
                  {" · "}
                  {note.text}
                </span>
              ) : null}
            </span>
            <span className="bar">
              <i id="tbar" />
            </span>
            <span className="fig sec">{myTurn && sec !== null ? `${sec}s` : ""}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** How many cards at the front of two boards are the same (the cards both runs share). */
function countShared(a: Card[], b: Card[]): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n;
}
