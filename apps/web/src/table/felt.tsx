/**
 * The table itself (2G's `.room`): the rim, the pot and the board in the middle, the seats round
 * it with their stacks, card backs, bets and the dealer button, and your seat at the bottom with
 * your cards in your hands. Only what the view carries: other players' cards appear only once
 * shown (`seat.shown`).
 */
import type { Card, SeatInHand, TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import type { CSSProperties } from "react";
import { Av } from "../avatars";
import { dollars } from "../money";
import { CardFace, cardName } from "./cards";
import { seconds, useLeft } from "./clock";
import type { Place } from "./layout";
import { firstName } from "./log-view";

type ViewSeat = NonNullable<TableView["seats"][number]>;

const at = (p: readonly [number, number]) =>
  ({ "--x": `${p[0]}%`, "--y": `${p[1]}%` }) as CSSProperties;

/** The acting player's draining amber arc (2G: Sam's ring)… */
function SeatRing({
  deadline,
  offset,
  total,
}: {
  deadline: number | null;
  offset: number;
  total: number;
}) {
  const left = useLeft(deadline, offset);
  if (left === null) return null;
  return (
    <span
      className="ring"
      aria-hidden="true"
      style={{ "--p": Math.min(1, left / (total * 1000)) } as CSSProperties}
    />
  );
}

/** …and the seconds left under their stack. */
function SeatSeconds({ deadline, offset }: { deadline: number | null; offset: number }) {
  const left = useLeft(deadline, offset);
  if (left === null) return null;
  return <span className="clock">{seconds(left)}s</span>;
}

function YourTurn({
  deadline,
  offset,
  total,
}: {
  deadline: number | null;
  offset: number;
  total: number;
}) {
  const left = useLeft(deadline, offset);
  const ms = left ?? 0;
  return (
    <div className="turn" id="turn">
      <span>Your turn</span>
      <span className="bar">
        <i style={{ transform: `scaleX(${Math.min(1, ms / (total * 1000))})` }} />
      </span>
      <span className="fig">{seconds(ms)}s</span>
    </div>
  );
}

function Board({ cards, slots }: { cards: Card[]; slots: number }) {
  const empties = Math.max(0, slots - cards.length);
  return (
    <div
      className="board"
      role="img"
      aria-label={`Board: ${cards.map(cardName).join(", ") || "no cards yet"}`}
    >
      {cards.map((c) => (
        <CardFace key={c} card={c} />
      ))}
      {Array.from({ length: empties }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: empty slots are interchangeable.
        <span key={i} className="pc slot" aria-hidden="true" />
      ))}
    </div>
  );
}

export interface FeltProps {
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
  places: Place[];
  offset: number;
  /** The best hand name each shown player made, from the log's show events. */
  handNames: Record<string, string>;
  onSeat: (player: string) => void;
  onEmpty: (seat: number) => void;
  onMine: () => void;
}

export function Felt({
  view,
  you,
  players,
  places,
  offset,
  handNames,
  onSeat,
  onEmpty,
  onMine,
}: FeltProps) {
  const hand = view.hand;
  const live = hand && hand.phase !== "done" ? hand : null;
  const inHand = new Map<string, SeatInHand>((hand?.seats ?? []).map((s) => [s.id, s]));
  const mySeat = view.seats.find((s) => s?.player === you) ?? null;
  const total = view.settings.turnSeconds;
  const smallBlind =
    hand && !hand.modifiers.includes("bomb-pot")
      ? (hand.seats.length === 2 ? hand.seats[0] : hand.seats[1])?.id
      : undefined;
  const button =
    hand?.button ?? (view.buttonSeat !== null ? view.seats[view.buttonSeat]?.player : undefined);
  const buttonSeat = view.seats.findIndex((s) => s?.player === button);
  // Five places on a board (every game with a board in this build is a Hold'em).
  const slots = 5;

  const seatEl = (s: ViewSeat) => {
    const place = places[s.seat];
    if (!place) return null;
    const h = inHand.get(s.player);
    const folded = !!h?.folded;
    const out = s.sittingOut || (!!live && !h);
    const acting = live?.toAct === s.player;
    const name = firstName(players, s.player);
    const p = players[s.player];
    const tag = s.sittingOut
      ? s.away
        ? "Away"
        : "Out"
      : h?.allIn
        ? "All in"
        : s.player === smallBlind
          ? "SB"
          : s.away
            ? "Away"
            : null;
    const backs =
      h && !h.folded && !h.shown && h.cardCount > 0 && live ? Math.min(h.cardCount, 4) : 0;
    const cls = [
      "seat",
      folded || out ? "folded" : "",
      acting ? "acting" : "",
      place.seat[0] > 50 ? "east" : "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <button
        type="button"
        className={cls}
        key={s.player}
        data-p={s.player}
        style={at(place.seat)}
        onClick={() => onSeat(s.player)}
        aria-label={`${name}, ${dollars(s.stack)}`}
      >
        <span className="aw">
          <Av name={p?.avatar ?? "shark"} />
          {acting ? <SeatRing deadline={view.deadline} offset={offset} total={total} /> : null}
          {backs ? (
            <span className="backs">
              {Array.from({ length: backs }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: card backs are interchangeable.
                <i key={i} />
              ))}
            </span>
          ) : null}
          {h?.shown ? (
            <span
              className="shown"
              role="img"
              aria-label={`Shows ${h.shown.map(cardName).join(", ")}`}
            >
              {h.shown.map((c) => (
                <CardFace key={c} card={c} />
              ))}
            </span>
          ) : null}
        </span>
        <span className="nm">
          {name}
          {tag ? <em>{tag}</em> : null}
        </span>
        <span className="stk">{dollars(s.stack)}</span>
        {acting ? (
          <SeatSeconds deadline={view.deadline} offset={offset} />
        ) : h?.shown && handNames[s.player] ? (
          <span className="hn">{handNames[s.player]}</span>
        ) : null}
      </button>
    );
  };

  const empties =
    mySeat === null && view.status === "open"
      ? view.seats.flatMap((s, i) => (s === null ? [i] : []))
      : [];

  const myHand = you ? inHand.get(you) : undefined;
  const myCards = hand?.you?.cards ?? [];
  const myTurn = !!live && live.toAct === you && !!you;

  return (
    <div className="room" id="room">
      <div className="rim" aria-hidden="true" />

      <div className="center">
        <div className="pot">
          Pot <span className="fig">{dollars(hand?.potTotal ?? 0)}</span>
        </div>
        {(hand?.boards.length ? hand.boards : [[]]).map((b, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: boards are in order and never move.
          <Board key={i} cards={b} slots={slots} />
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

      {live
        ? live.seats.map((h) => {
            if (h.committed <= 0) return null;
            const s = view.seats.find((x) => x?.player === h.id);
            const place = s ? places[s.seat] : undefined;
            if (!place) return null;
            return (
              <span className="bet" key={`b-${h.id}`} style={at(place.bet)}>
                {dollars(h.committed)}
              </span>
            );
          })
        : null}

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
        <div className="me" id="me">
          {myCards.length ? (
            <div
              className={myHand?.folded ? "hole folded" : "hole"}
              role="img"
              aria-label={`Your cards${myHand?.folded ? ", folded" : ""}: ${myCards.map(cardName).join(", ")}`}
            >
              {myCards.map((c) => (
                <CardFace key={c} card={c} />
              ))}
            </div>
          ) : null}
          <button type="button" className="plate" onClick={onMine} aria-label="Your seat">
            <Av name={players[you]?.avatar ?? "shark"} />
            <b>You</b>
            <span className="fig">{dollars(mySeat.stack)}</span>
            {mySeat.sittingOut ? (
              <em>{mySeat.stack === 0 ? "Out of chips" : "Sitting out"}</em>
            ) : null}
          </button>
          {myTurn ? <YourTurn deadline={view.deadline} offset={offset} total={total} /> : null}
        </div>
      ) : null}
    </div>
  );
}
