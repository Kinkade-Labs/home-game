/**
 * The table itself (1C, on 2G's layout): the rim, the pot and the board in the middle, the seats
 * round it with their stacks, card backs, badges and bets, the dealer button, and your seat at the
 * bottom with your cards in your hands. Who's still in sits in a faint blue pool with clear card
 * backs; a folded seat goes grey; the acting seat has the amber spotlight and the ring clock.
 *
 * Seven-card stud (3A) has no board: each seat's cards lie in a row in front of it (down cards as
 * backs, up cards face up), the middle says the street, and your seven split into Down (only you)
 * and Up (everyone). 2-7 triple draw (4A) has the round's track in the middle, five backs at each
 * seat and what each player drew this round beside them, and your five to tap and throw.
 *
 * Only what the view carries: other players' cards appear only once shown (`seat.shown`) or dealt
 * face up (`seat.faceUp`). The moving parts (labels, chips, flips) are the director's
 * (director.ts), over this.
 */

import { type Card, GAME_TYPES, type SeatInHand, type TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { Av } from "../avatars";
import { ordinal } from "../home/format";
import { tableAmount } from "../money";
import { CardFace, cardName, rankText, suitSymbol } from "./cards";
import { Count } from "./count";
import { drawRounds, gameKind, streetBet, studStreets } from "./game-kind";
import { type Result, strength } from "./hands";
import { discCenter, type Place, type StudPlace } from "./layout";
import { firstName } from "./log-view";
import { finishOf } from "./sit-and-go";
import { TUNE } from "./tune";
import { VoiceBadge } from "./voice-badge";

type ViewSeat = NonNullable<TableView["seats"][number]>;

const at = (p: Place["seat"], bet?: Place["bet"]) =>
  ({
    "--x": `${p[0]}%`,
    "--y": `${p[1]}%`,
    "--rail-y": `${p[1]}cqh`,
    "--bet-x": bet && `${bet[0] - p[0]}cqw`,
    "--bet-y": bet && `${bet[1] - p[1]}cqh`,
  }) as CSSProperties;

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
    <span className={className ? `pc ${className}` : "pc"} data-s={card[1]} data-c={card}>
      {rankText(card)}
      <i>{s}</i>
      <span className="big">{s}</span>
      <span className="bk" aria-hidden="true" />
    </span>
  );
}

const cardClass = (card: Card, marked: boolean, up: Card[], mark = "out") =>
  ["pc", marked ? mark : "", up.includes(card) ? "up" : ""].filter(Boolean).join(" ");

/** An eye with a line through it: your down cards, which only you see (3A). */
const EYE_OFF = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-2.7 3.6M6.6 6.6A13.6 13.6 0 0 0 2 12c1 2.5 5 7 10 7a9.5 9.5 0 0 0 5.4-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);

/**
 * A stud seat's row (3A): down cards as a small stack of backs, then the up cards overlapping as
 * they grow; once shown, every card in the order dealt, the ones that were down with an amber
 * foot. Over it, who acts first and why.
 */
function StudRow({ h, why, winning }: { h: SeatInHand; why: string | null; winning: Card[] }) {
  const shown = h.shown;
  const down = shown ? 0 : Math.max(0, h.cardCount - h.faceUp.length);
  const cardsUp = shown ?? h.faceUp;
  return (
    <span
      className="ups"
      role="img"
      aria-label={`Up: ${h.faceUp.map(cardName).join(", ") || "none"}`}
    >
      {why ? <span className="why">{why}</span> : null}
      <span className="dn">
        {Array.from({ length: down }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: card backs are interchangeable.
          <i key={i} />
        ))}
      </span>
      <span className="uc">
        {cardsUp.map((c) => (
          <Flippable
            key={c}
            card={c}
            className={`mini${shown && !h.faceUp.includes(c) ? " was" : ""}${winning.includes(c) ? " winning" : ""}`}
          />
        ))}
      </span>
    </span>
  );
}

/** Stud's middle (3A): the streets as pills (done, now, to come) and the bet they bring. */
function Streets({ streets, now, stakes }: { streets: string[]; now: number; stakes: string }) {
  return (
    <>
      <div
        className={now < 0 ? "street empty" : "street"}
        id="street"
        role="img"
        aria-label={now >= 0 ? (streets[now] ?? "") : "Before the deal"}
      >
        {streets.map((st, i) => (
          <span key={st} className={i < now ? "done" : i === now ? "now" : undefined}>
            {st.split(" ")[0]}
          </span>
        ))}
      </div>
      <div className="stakes" id="stakes">
        {stakes}
      </div>
    </>
  );
}

/**
 * A draw game's middle (4A): the round in words ("Draw 1 of 3", "After draw 1 · $2 bets") and a
 * track of its rounds, a dot for each betting round and a numbered tile for each draw.
 */
function Rounds({
  rounds,
  now,
  label,
}: {
  rounds: { street: string; draw: number | null }[];
  now: number;
  label: React.ReactNode;
}) {
  return (
    <div className="rounds" id="rounds">
      <span className="rl" id="rl">
        {label}
      </span>
      <ol className="steps" id="steps" aria-hidden="true">
        {rounds.map((r, i) => (
          <li
            key={r.street}
            className={[r.draw ? "d" : "", i < now ? "past" : "", i === now ? "now" : ""]
              .filter(Boolean)
              .join(" ")}
          >
            {r.draw ?? ""}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Board({
  winning,
  cards,
  slots,
  run,
  shared,
  rabbit = [],
  onRabbit,
}: {
  rabbit?: Card[];
  onRabbit?: () => void;
  cards: Card[];
  slots: number;
  winning: Card[];
  run?: string;
  /** The cards both runs share: drawn quieter on the second run's board. */
  shared?: number;
}) {
  const empties = Math.max(0, slots - cards.length - rabbit.length);
  return (
    <section
      className="board"
      data-run={run}
      aria-label={`${run ? `${run}: ` : "Board: "}${cards.map(cardName).join(", ") || "no cards yet"}${rabbit.length ? `, Rabbit: ${rabbit.map(cardName).join(", ")}` : ""}`}
    >
      {cards.map((c, i) => (
        <CardFace
          key={c}
          card={c}
          className={winning.includes(c) ? "winning" : shared && i < shared ? "dup" : undefined}
        />
      ))}
      {rabbit.map((c) => (
        <CardFace key={c} card={c} className="rabbit-card" />
      ))}
      {Array.from({ length: empties }, (_, i) => {
        const position = cards.length + i + 1;
        return onRabbit ? (
          <button
            key={position}
            type="button"
            className="pc rabbit-back"
            aria-label={`Rabbit hunt: reveal remaining cards, ${run ?? "board"} position ${position}`}
            aria-keyshortcuts="R"
            title="Rabbit hunt (R)"
            onClick={onRabbit}
          >
            ?{i === 0 ? <kbd>R</kbd> : null}
          </button>
        ) : (
          <span key={position} className="pc slot" aria-hidden="true" />
        );
      })}
    </section>
  );
}

const TROPHY = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
    <path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />
  </svg>
);

/** A nit button: a small sewing button (a disc with two holes). */
export const NIT_BUTTON = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="nit-ic">
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="9.6" cy="12" r="1.3" className="nit-hole" />
    <circle cx="14.4" cy="12" r="1.3" className="nit-hole" />
  </svg>
);

export function NitBadge({ count }: { count: number | undefined }) {
  if (count === undefined) return null;
  return (
    <span
      className="nitb"
      data-empty={count === 0 || undefined}
      role="img"
      aria-label={`${count} nit button${count === 1 ? "" : "s"}`}
    >
      {NIT_BUTTON}
      {count}
    </span>
  );
}

/** The bounty resets on payout, independently of the lifetime streak. */
function Badges({ won, streak, bounty }: { won: number; streak: number; bounty?: number }) {
  return (
    <>
      {won > 0 && (
        <span className="wins" role="img" aria-label={`${won} hands won`}>
          {TROPHY}
          {won}
        </span>
      )}
      {bounty ? (
        <span className="streak bounty" role="img" aria-label={`Bounty: ${bounty} in a row`}>
          🎯{bounty}
        </span>
      ) : streak >= 2 ? (
        <span className="streak" role="img" aria-label={`${streak} in a row`}>
          🔥{streak}
        </span>
      ) : null}
    </>
  );
}

function Awards({
  awards,
  you,
  players,
}: Pick<FeltProps, "you" | "players"> & { awards: Result[] }) {
  const first = awards[0];
  if (!first) return null;
  const hands = [...new Set(awards.map((a) => a.name).filter(Boolean))];
  return (
    <div className="awards" role="status">
      {first.label && <small>{first.label}</small>}
      <div className="payouts">
        {awards.map((a) => (
          <span key={a.player}>
            <b>{a.player === you ? "You" : firstName(players, a.player)}</b>{" "}
            {awards.length === 1 && (a.player === you ? "win " : "wins ")}
            <strong className="fig">{tableAmount(a.amount)}</strong>
          </span>
        ))}
      </div>
      {hands.length > 0 && <div>{hands.join(" · ")}</div>}
    </div>
  );
}

export interface FeltProps {
  awards?: Result[];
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
  onRabbit?: () => void;
  /** Your draw: the cards you've marked to throw away, and tapping one to mark it. */
  marked?: Card[];
  onCard?: (card: Card) => void;
  /** Players sitting this hand out (a lineup hand they said no to). */
  skipping?: string[];
  /** What your turn row says ("Your draw"); "Your turn" when unset. */
  turnLabel?: string;
}

export function Felt({
  awards = [],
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
  onRabbit,
  marked = [],
  onCard,
  skipping = [],
  turnLabel = "Your turn",
}: FeltProps) {
  const hand = view.hand;
  const live = hand && hand.phase !== "done" ? hand : null;
  const done = hand?.phase === "done";
  const pending = live ? live.seats.reduce((sum, s) => sum + s.committed, 0) : 0;
  const inHand = new Map<string, SeatInHand>((hand?.seats ?? []).map((s) => [s.id, s]));
  const mySeat = view.seats.find((s) => s?.player === you) ?? null;
  const stats = view.stats ?? {};
  // Nit buttons taken, by player (the nit game's count).
  const nits = view.sideCounts?.nit ?? {};
  const hurry = sec !== null && sec <= TUNE.clock.hurry;
  // The hand's own game: a bomb pot can be another game than the table's.
  const gameType = hand ? GAME_TYPES[hand.game] : undefined;
  const kind = gameKind(hand?.game ?? view.game);
  const stud = kind === "stud";
  const draw = kind === "draw";
  const table = GAME_TYPES[hand?.game ?? view.game];
  // Stud: who acts first this street, and why (3A's tag over their row).
  const opener = live?.phase === "bet" ? live.opener : null;
  const whyOf = (p: string) =>
    opener?.player === p
      ? opener.reason === "bring-in"
        ? "Low card · brings in"
        : `${opener.showing} · acts first`
      : null;
  const smallBlind =
    hand && gameType?.forced === "blinds" && !hand.modifiers.includes("bomb-pot")
      ? (hand.seats.length === 2 ? hand.seats[0] : hand.seats[1])?.id
      : undefined;
  const button =
    hand?.button ?? (view.buttonSeat !== null ? view.seats[view.buttonSeat]?.player : undefined);
  const discRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const disc = discRef.current;
    const seat = disc?.parentElement;
    const room = seat?.parentElement;
    if (!disc || !seat || !room || !disc.offsetWidth) return;
    const obstacles = [
      ...room.querySelectorAll<HTMLElement>(
        ".seat, .me, .seat-hand, .badges, .center, .bet:not(.off), .hole, .tagged, .strength, #turn",
      ),
    ].filter((el) => el !== seat && el.offsetWidth);
    const place = () => {
      const box = seat.getBoundingClientRect();
      const scale = room.getBoundingClientRect().width / room.offsetWidth || 1;
      const [x, y] = discCenter(
        seat.querySelector(".plate")?.getBoundingClientRect() ?? box,
        room.getBoundingClientRect(),
        obstacles.map((el) => {
          const rect = el.getBoundingClientRect();
          // Reserve the lane between our bet and the board for moving chips.
          if (el.matches(".me .bet"))
            return {
              left: rect.left - 20,
              right: rect.right + 20,
              top: rect.top - 36,
              bottom: rect.bottom,
            };
          // Leave space for the fan to lift, including the spring at showdown.
          if (el.matches(".hole, .seat-hand:has(.shown)")) {
            return {
              left: rect.left - 6,
              right: rect.right + 6,
              top: rect.top - rect.height * 0.22,
              bottom: rect.bottom + 4,
            };
          }
          return rect;
        }),
        disc.offsetWidth * scale,
      );
      disc.style.left = `${(x - box.left) / scale}px`;
      disc.style.top = `${(y - box.top) / scale}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    for (const el of [room.parentElement ?? room, room, seat, ...obstacles]) observer.observe(el);
    return () => observer.disconnect();
  });
  const disc = (player: string, side: Place["dealer"]) =>
    !stud && button === player ? (
      <span
        ref={discRef}
        className="dbtn"
        data-edge={side}
        title={`Dealer: ${firstName(players, player)}`}
      >
        D
      </span>
    ) : null;
  const winningFor = (player: string) =>
    awards.filter((a) => a.player === player).flatMap((a) => a.cards);
  // Five places on each community board.
  const slots = 5;
  const twice = hand?.runs === 2;
  // Before the flop (the blinds' round): straddles are still labelled.
  const preflop = !!live && live.boards.every((b) => b.length === 0);
  const boards = hand?.boards.length ? hand.boards : [[]];
  // With two runs, the cards both share are the ones the second board started with.
  const shared = twice ? countShared(boards[0] ?? [], boards[1] ?? []) : 0;

  const facing =
    acting === you && live?.options?.kind === "bet" && live.options.toCall > 0
      ? live.wager
      : undefined;
  const verb = {
    blind: "posted BB",
    straddle: "straddled",
    "bring-in": "brought in",
    bet: "bet",
    raise: "raised to",
  };
  // Keep the bet anchored to the seat, even when the avatar or table changes size.
  const bet = (h: SeatInHand) => {
    const v = live ? h.committed : 0;
    const straddle =
      v > 0 && preflop && hand?.straddles.some((st) => st.player === h.id && st.amount === v);
    return (
      <span
        className={v > 0 ? (straddle ? "bet straddle" : "bet") : "bet off"}
        data-facing={facing?.player === h.id || undefined}
        key={`b-${h.id}`}
        data-p={h.id}
      >
        {v > 0 ? <b>{tableAmount(v)}</b> : null}
        {straddle ? <i className="tagged">Straddle</i> : null}
      </span>
    );
  };

  const seatEl = (s: ViewSeat) => {
    const place = places[s.seat];
    if (!place) return null;
    const h = inHand.get(s.player);
    const folded = !!h?.folded;
    const out = s.sittingOut || (!!live && !h);
    const isActing = acting === s.player;
    const name = firstName(players, s.player);
    const p = players[s.player];
    const finish = finishOf(view, s.player);
    const tag = finish
      ? ordinal(finish.place)
      : s.sittingOut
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
    // Face-down cards: two small backs, with a count when there are more than two (a draw game:
    // all five, fanned).
    const down = h && !h.folded && !h.shown && live ? h.cardCount - h.faceUp.length : 0;
    // Watchers use the ordinary oval, so give their stud rows an inward direction too.
    const side = stud
      ? ((place as StudPlace).side ?? (place.seat[0] < 50 ? "r" : place.seat[0] > 50 ? "l" : "b"))
      : undefined;
    // Face up for everyone: cards they kept (Celestial), and the replacement they're deciding on.
    const pending = isActing && live?.pendingFaceUp ? live.pendingFaceUp : null;
    const up = h && !h.folded && !h.shown && live ? h.faceUp : [];
    // Still in, but the pot went elsewhere.
    const lost = done && !!h && !h.folded && !(hand?.won[s.player] ?? 0);
    const st = stats[s.player];
    const winning = winningFor(s.player);
    const cls = [
      "seat",
      folded || out ? "folded" : "",
      isActing ? "acting" : "",
      isActing && hurry ? "hurry" : "",
      h?.shown ? "showing" : "",
      lost ? "lost" : "",
    ]
      .filter(Boolean)
      .join(" ");
    // What they drew this draw round, kept at the seat like a bet pill (4A).
    const drew = draw && h && !h.folded && live && h.drew !== null ? h.drew : null;
    return (
      <button
        type="button"
        className={cls}
        key={s.player}
        data-p={s.player}
        data-n={down + up.length}
        data-side={side}
        data-edge={place.dealer}
        data-rail={place.rail}
        style={at(place.seat, place.bet)}
        onClick={() => onSeat(s.player)}
        aria-label={`${name}, ${tableAmount(s.stack)}${s.status ? `, ${s.status}` : ""}${!stud && button === s.player ? ", dealer" : ""}${h?.shown ? `, shows ${h.shown.map(cardName).join(", ")}` : ""}`}
      >
        <span className="aw">
          <Av name={p?.avatar ?? "shark"} />
          {s.status && <span className="status-emoji">{s.status}</span>}
          <VoiceBadge player={s.player} />
          <span className="ring" aria-hidden="true" />
          <span className="seat-hand">
            {stud ? null : draw && down > 0 ? (
              <span className="backs" title={`${down} cards`}>
                {Array.from({ length: Math.min(5, down) }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: card backs are interchangeable.
                  <i key={i} />
                ))}
              </span>
            ) : down > 0 ? (
              <span className="backs" title={`${down} cards`}>
                <i />
                {down > 1 ? <i /> : null}
                {down > 2 ? <b>{down}</b> : null}
              </span>
            ) : null}
            {drew !== null ? (
              <span className={drew ? "drew" : "drew pat"}>
                {drew ? (
                  <>
                    Drew <b>{drew}</b>
                  </>
                ) : (
                  "Pat"
                )}
              </span>
            ) : null}
            {!stud && (up.length || pending) ? (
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
            {h?.shown && !stud ? (
              <span
                className={`shown n${h.shown.length}`}
                role="img"
                aria-label={`Shows ${h.shown.map(cardName).join(", ")}`}
              >
                {h.shown.map((c) => (
                  <Flippable
                    key={c}
                    card={c}
                    className={winning.includes(c) ? "mini winning" : "mini"}
                  />
                ))}
              </span>
            ) : null}
          </span>
          <span className="badges">
            {st || view.sideCounts?.bounty?.[s.player] ? (
              <Badges
                won={st?.handsWon ?? 0}
                streak={st?.streak ?? 0}
                bounty={view.sideCounts?.bounty?.[s.player]}
              />
            ) : null}
          </span>
        </span>
        {disc(s.player, place.dealer)}
        {h ? bet(h) : null}
        <span className="nm">
          {name}
          {tag ? <em>{tag}</em> : null}
        </span>
        <span className="seat-stack">
          <Count className="stk" id={`stack:${s.player}`} value={s.stack} />
          <NitBadge count={nits[s.player]} />
        </span>
        <span className="clock">
          {isActing && sec !== null ? `${view.banking === s.player ? "Bank " : ""}${sec}s` : ""}
        </span>
        {stud && h && hand ? <StudRow winning={winning} h={h} why={whyOf(s.player)} /> : null}
      </button>
    );
  };

  const empties =
    mySeat === null && view.status === "open" && !(view.tournament && view.started)
      ? view.seats.flatMap((s, i) => (s === null ? [i] : []))
      : [];

  const myHand = you ? inHand.get(you) : undefined;
  const myFinish = finishOf(view, you);
  // A draw game: your five sorted low to high, as they settle after each draw (4A).
  const myCards = draw ? lowToHigh(hand?.you?.cards ?? []) : (hand?.you?.cards ?? []);
  const myWinning = you ? winningFor(you) : [];
  const banner = hand && !myHand?.folded ? strength(hand) : "";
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
    <div
      className={stud ? "room" : "room oval"}
      id="room"
      data-award={awards.some((a) => a.cards.length === 5) || undefined}
      data-count={places.filter(Boolean).length}
    >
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
        <Awards awards={awards} players={players} you={you} />
        <div className="pot">
          Pot <Count className="fig" id="pot" value={pot} />
          {/* The running total, bets not yet swept in included (Hunter, Dec 20). */}
          {live && pending > 0 ? (
            <span className="pot-total" data-testid="pot-total">
              Total <Count id="pot-total" value={pot + pending} />
            </span>
          ) : null}
          {hand?.rabbit ? <span className="rabbit">Rabbit</span> : null}
        </div>
        {stud ? (
          <Streets
            streets={studStreets(table)}
            now={live || done ? studStreets(table).indexOf(hand?.street ?? "") : -1}
            stakes={done ? "" : studStakes(view, table?.id ?? "", live ? live.street : null)}
          />
        ) : null}
        {draw ? (
          <Rounds
            rounds={drawRounds(table)}
            now={
              done
                ? drawRounds(table).length
                : live
                  ? drawRounds(table).findIndex((r) => r.street === live.street)
                  : -1
            }
            label={roundLabel(view, table?.id ?? "")}
          />
        ) : null}
        {(stud || draw) && !boards.some((b) => b.length)
          ? null
          : boards.map((b, i) => (
              <Board
                // biome-ignore lint/suspicious/noArrayIndexKey: boards are in order and never move.
                key={i}
                cards={b}
                rabbit={hand?.rabbit?.[i]}
                onRabbit={hand?.canRabbit ? onRabbit : undefined}
                winning={awards.filter((a) => a.board === i).flatMap((a) => a.cards)}
                slots={slots}
                run={
                  twice
                    ? i === 0
                      ? "Run 1"
                      : "Run 2 · half the pot · first run counts"
                    : undefined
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
          {disc(you, "above")}
          {myHand && bet(myHand)}
          {stud && myCards.length ? (
            <StudHole
              winning={myWinning}
              cards={myCards}
              up={myUp}
              folded={!!myHand?.folded}
              shown={!!myHand?.shown}
              why={you ? whyOf(you) : null}
            />
          ) : myCards.length && onCard ? (
            // Drawing: tap a card to mark it to throw away (it lifts and dims; in 4A, "Throw").
            <div className={`hole n${myCards.length} picking`}>
              {myCards.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={cardClass(c, marked.includes(c), myUp, draw ? "mk" : "out")}
                  data-s={c[1]}
                  data-c={c}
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
                <Flippable
                  key={c}
                  card={c}
                  className={
                    myWinning.includes(c) ? "winning" : myUp.includes(c) ? "up" : undefined
                  }
                />
              ))}
            </div>
          ) : null}
          <button
            type="button"
            className={myTurn && hurry ? "plate hurry" : "plate"}
            onClick={onMine}
            aria-label={button === you && !stud ? "Your seat, dealer" : "Your seat"}
          >
            <span className={myTurn ? `aw-me acting${hurry ? " hurry" : ""}` : "aw-me"}>
              <Av name={players[you]?.avatar ?? "shark"} />
              {mySeat.status && <span className="status-emoji">{mySeat.status}</span>}
              <VoiceBadge player={you} />
              <span className="ring" aria-hidden="true" />
            </span>
            <b>You</b>
            <Count className="fig" id={`stack:${you}`} value={mySeat.stack} />
            <NitBadge count={nits[you]} />
            {mine || view.sideCounts?.bounty?.[you] ? (
              <Badges
                won={mine?.handsWon ?? 0}
                streak={mine?.streak ?? 0}
                bounty={view.sideCounts?.bounty?.[you]}
              />
            ) : null}
            {mySeat.sittingOut ? (
              <em>
                {myFinish
                  ? `Out in ${ordinal(myFinish.place)}`
                  : mySeat.stack === 0
                    ? "Out of chips"
                    : "Sitting out"}
              </em>
            ) : live && !myHand && skipping.includes(you) ? (
              <em>Sitting this one out</em>
            ) : null}
          </button>
          {banner && <span className="strength">{banner}</span>}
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
              <span id="turn-lbl">
                {facing && live?.options?.kind === "bet" && !note?.text ? (
                  <>
                    <strong>{firstName(players, facing.player)}</strong> {verb[facing.kind]}{" "}
                    {tableAmount(live.currentBet)} · {tableAmount(live.options.toCall)} to call
                  </>
                ) : (
                  turnLabel
                )}
              </span>
              {note?.text ? (
                <span id="turn-note" className={note.err ? "err" : undefined}>
                  {"\u00a0· "}
                  {note.text}
                </span>
              ) : null}
            </span>
            <span className="bar">
              <i id="tbar" />
            </span>
            <span className="fig sec">
              {myTurn && sec !== null ? `${view.banking === you ? "Time bank " : ""}${sec}s` : ""}
            </span>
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

/**
 * Your seven in stud (3A): Down · only you (face up to you, fanned like cards held) apart from Up
 * · everyone sees (laid flat). At showdown Down becomes Shown; when you act first, the Up caption
 * says why.
 */
function StudHole({
  winning,
  cards,
  up,
  folded,
  shown,
  why,
}: {
  cards: Card[];
  up: Card[];
  winning: Card[];
  folded: boolean;
  shown: boolean;
  why: string | null;
}) {
  const down = cards.filter((c) => !up.includes(c));
  return (
    <div
      className={`hole stud${folded ? " folded" : ""}`}
      id="hole"
      role="img"
      aria-label={`Your cards${folded ? ", folded" : ""}: down ${down.map(cardName).join(", ")}; up ${up.map(cardName).join(", ") || "none"}`}
    >
      <div className="grp down" id="h-down">
        <span className="cap">
          {shown ? null : EYE_OFF}
          <span>{shown ? "Shown" : "Down · only you"}</span>
        </span>
        <div className="cards">
          {down.map((c) => (
            <Flippable key={c} card={c} className={winning.includes(c) ? "winning" : undefined} />
          ))}
        </div>
      </div>
      <div className="grp up" id="h-up">
        <span className={why ? "cap lead" : "cap"}>
          <span>
            {why
              ? `Up · ${why.replace(" · acts first", " · you act first")}`
              : "Up · everyone sees"}
          </span>
        </span>
        <div className="cards">
          {up.map((c) => (
            <Flippable key={c} card={c} className={winning.includes(c) ? "winning" : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Stud's line under the streets: the ante before the cards, then the street's bet size. */
function studStakes(view: TableView, game: string, street: string | null): string {
  const s = view.stakesByGame?.[game];
  if (!s) return "";
  if (street === null) return `Ante ${tableAmount(s.ante)}`;
  if (GAME_TYPES[game]?.betting === "pot-limit")
    return `Pot-limit · ${tableAmount(s.smallBet)} minimum`;
  const size = streetBet(GAME_TYPES[game], street);
  return size === "big"
    ? `Big bet ${tableAmount(s.bigBet)}`
    : `Small bet ${tableAmount(s.smallBet)}`;
}

/** A draw game's round in words (4A): "Before the first draw · $2 bets", "Draw 1 of 3". */
function roundLabel(view: TableView, game: string): React.ReactNode {
  const hand = view.hand;
  const rounds = drawRounds(GAME_TYPES[game]);
  const draws = rounds.filter((r) => r.draw).length;
  if (!hand) return "Five cards each, three draws";
  if (hand.phase === "done") return "Showdown";
  const round = rounds.find((r) => r.street === hand.street);
  if (!round) return hand.street;
  if (round.draw) {
    return (
      <b>
        Draw {round.draw} of {draws}
      </b>
    );
  }
  const s = view.stakesByGame?.[game];
  if (GAME_TYPES[game]?.betting === "pot-limit") return `${hand.street} · Pot-limit`;
  const size = streetBet(GAME_TYPES[game], hand.street) === "big" ? s?.bigBet : s?.smallBet;
  return (
    <>
      {hand.street}
      {size ? (
        <>
          {" · "}
          <span className="fig">{tableAmount(size)}</span> bets
        </>
      ) : null}
    </>
  );
}

/** Cards from deuce up to ace (a draw game's hand, 4A). */
function lowToHigh(cards: Card[]): Card[] {
  const order = "23456789TJQKA";
  return [...cards].sort((a, b) => order.indexOf(a[0] as string) - order.indexOf(b[0] as string));
}
