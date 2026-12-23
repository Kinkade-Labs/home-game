/**
 * ¡Destino! at the table (5A): for this one hand the oval and the bet control give way to lanes,
 * one per player in, their cards in a row: turned ones face up (their best five lifted with a
 * marigold edge, the rest dimmed), the rest face down. A marigold "Leads" ribbon marks the leader;
 * whoever is flipping is lit amber; out players grey. Your next card is the button when it's your
 * flip, and so is the big one in the dock.
 *
 * Before it: the offer, a title card over the stage ("¡Destino!", the stake, everyone deciding,
 * the pot counting up, the clock, and Rat Jack rolling in with his maracas) with I'm in / Pass in the dock. After it: the winner's card.
 * Papel picado hangs under the header for the whole hand. The fiesta's motion and sound (the
 * burst, confetti, the stings) are the director's (director.ts, the Destino moments).
 *
 * Everything shown is in the view: the cards anyone has turned over, how many they have left,
 * the leader and each player's best five (`hand.flip`). Nobody's unturned cards, yours included:
 * that's the game.
 */

import {
  type Card,
  DESTINO_OFFER_SECONDS,
  dollarsText,
  FLIP_SECONDS,
  type SeatInHand,
  type TableView,
} from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Av } from "../avatars";
import { tableAmount } from "../money";
import { cardName, rankText, suitSymbol } from "./cards";
import { seconds, useLeft } from "./clock";
import { firstName } from "./log-view";
import { FiestaJack } from "./rat-jack";
import { play } from "./sound";
import { TUNE } from "./tune";
import { VoiceBadge } from "./voice-badge";

/** The fiesta's colours (5A): magenta, turquoise, marigold, lime, orange, violet. */
const FLAG_COLOURS = [
  "--f-magenta",
  "--f-turq",
  "--f-mari",
  "--f-lime",
  "--f-orange",
  "--f-violet",
];

/** One papel picado flag: tissue paper cut with holes, in one of three patterns. */
function Flag({ i, sag }: { i: number; sag: number }) {
  const id = `pp${i}`;
  let bottom = "";
  for (let x = 40; x > 0; x -= 5) bottom += `L${x - 2.5} 46 L${x - 5} 42 `;
  const holes: React.ReactNode[] = [];
  for (let y = 9; y <= 37; y += 6) {
    holes.push(<circle key={`a${y}`} cx="4" cy={y} r="1.1" />);
    holes.push(<circle key={`b${y}`} cx="36" cy={y} r="1.1" />);
  }
  const v = i % 3;
  if (v === 0) {
    for (let a = 0; a < 6; a++) {
      const r = (a * Math.PI) / 3;
      holes.push(
        <circle key={`p${a}`} cx={20 + 7 * Math.cos(r)} cy={23 + 7 * Math.sin(r)} r="3" />,
      );
    }
    holes.push(<circle key="c" cx="20" cy="23" r="2.4" />);
  } else if (v === 1) {
    for (const [x, y] of [
      [20, 14],
      [13, 23],
      [27, 23],
      [20, 32],
    ] as const) {
      holes.push(<path key={`d${x}${y}`} d={`M${x} ${y - 4.5}l4 4.5-4 4.5-4-4.5z`} />);
    }
  } else {
    holes.push(<circle key="c" cx="20" cy="23" r="5" />);
    for (let a = 0; a < 8; a++) {
      const r = (a * Math.PI) / 4;
      holes.push(
        <circle key={`r${a}`} cx={20 + 10 * Math.cos(r)} cy={23 + 10 * Math.sin(r)} r="1.7" />,
      );
    }
  }
  return (
    <div
      className="flag sway"
      style={{ "--sag": `${sag}px`, animationDelay: `${-i * 0.37}s` } as CSSProperties}
    >
      <svg viewBox="0 0 40 48" aria-hidden="true">
        <defs>
          <mask id={id}>
            <path d={`M0 0H40V42 ${bottom}Z`} fill="#fff" />
            <g fill="#000">
              {holes}
              <path d="M8 40h24" stroke="#000" strokeWidth="1.2" strokeDasharray="2 2" />
            </g>
          </mask>
        </defs>
        <rect
          width="40"
          height="48"
          fill={`var(${FLAG_COLOURS[i % FLAG_COLOURS.length]})`}
          mask={`url(#${id})`}
          opacity=".94"
        />
        <rect width="40" height="4" fill="rgba(0,0,0,.22)" />
      </svg>
    </div>
  );
}

/** Papel picado strung under the header while Destino is on (in place of the side-games strip). */
export function Picado({ phone }: { phone: boolean }) {
  const n = phone ? 10 : 26;
  return (
    <div className="picado" id="picado" aria-hidden="true">
      <svg className="string" viewBox="0 0 390 14" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q195 16 390 3" fill="none" stroke="rgba(239,228,204,.45)" strokeWidth="1" />
      </svg>
      <div className="flags">
        {Array.from({ length: n }, (_, i) => {
          const u = (2 * i) / (n - 1) - 1;
          // biome-ignore lint/suspicious/noArrayIndexKey: the flags are fixed decoration.
          return <Flag key={i} i={i} sag={(phone ? 8 : 9) * (1 - u * u)} />;
        })}
      </div>
    </div>
  );
}

/** A card in a lane: face up (with its back for the director's flip), or face down. */
function LaneCard({ card, cls }: { card: Card | null; cls: string }) {
  if (!card) return <span className={`pc back ${cls}`.trim()} />;
  const s = suitSymbol(card);
  return (
    <span className={`pc ${cls}`.trim()} data-s={card[1]} role="img" aria-label={cardName(card)}>
      {rankText(card)}
      <i>{s}</i>
      <span className="big">{s}</span>
      <span className="bk" aria-hidden="true" />
    </span>
  );
}

/** A hand's name as 5A says it: "Ace high" for the dealer's "High card, ace". */
export function handWords(name: string): string {
  const high = /^High card, (\w+)$/.exec(name);
  return high?.[1] ? `${high[1].charAt(0).toUpperCase()}${high[1].slice(1)} high` : name;
}

/** The game is ¡Destino! now: its offer is up, or its hand is in play or just over. */
export function destinoOn(view: TableView): boolean {
  return !!view.sitOut?.optIn || view.hand?.game === "destino";
}

/** The players in flip order, round from the button's left, with you last (at the bottom). */
function laneOrder(seats: SeatInHand[], you: string | null): SeatInHand[] {
  // `seats` start at the button; the flip goes round from its left.
  const round = [...seats.slice(1), ...seats.slice(0, 1)];
  const at = you ? round.findIndex((s) => s.id === you) : -1;
  return at < 0 ? round : [...round.slice(at + 1), ...round.slice(0, at + 1)];
}

export function DestinoStage({
  view,
  you,
  players,
  offset,
  acting,
  onFlip,
}: {
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
  offset: number;
  /** Whose flip the table shows (the director moves it on at its moment). */
  acting: string | null;
  onFlip: () => void;
}) {
  const hand = view.hand?.game === "destino" ? view.hand : null;
  const offer = view.sitOut?.optIn ? view.sitOut : null;
  const flip = hand?.flip ?? null;
  const done = hand?.phase === "done";
  const name = (p: string) => (p === you ? "You" : firstName(players, p));
  const stake = offer?.next.stake ?? 0;
  const lanes = hand ? laneOrder(hand.seats, you) : [];

  return (
    <>
      <div className="glow" aria-hidden="true" />
      {hand && !offer ? (
        <>
          <div className="dline">
            <span>Pot</span>
            <span className="potv fig" id="potv">
              {tableAmount(hand.potTotal || Object.values(hand.won).reduce((a, b) => a + b, 0))}
            </span>
            <span className="wta">
              {flip?.leader && !done ? (
                <>
                  To beat: <b>{handWords(flip.hand)}</b>
                </>
              ) : (
                "Winner takes all"
              )}
            </span>
          </div>
          <section className="lanes" id="lanes" aria-label="Everyone's cards">
            {lanes.map((s) => {
              const status = view.seats.find((seat) => seat?.player === s.id)?.status;
              const leading = flip?.leader === s.id;
              const out = !!flip?.out.includes(s.id);
              const turn = !done && acting === s.id;
              const best = flip?.best[s.id];
              const mine = s.id === you;
              const tag = leading
                ? done
                  ? "Wins"
                  : "Leads"
                : out
                  ? "Out"
                  : turn
                    ? mine
                      ? "Your flip"
                      : "Flipping"
                    : "";
              return (
                <div
                  key={s.id}
                  className={[
                    "lane",
                    mine ? "you" : "",
                    leading ? "leading" : "",
                    out ? "out" : "",
                    turn ? "turn" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  data-p={s.id}
                >
                  <div className="lh">
                    <span className="aw">
                      <Av name={players[s.id]?.avatar ?? "shark"} />
                      {status && <span className="status-emoji">{status}</span>}
                      <VoiceBadge player={s.id} />
                      <span className="ring" aria-hidden="true" />
                    </span>
                    <span className="nm">
                      {mine ? (players[s.id]?.displayName ?? "You") : name(s.id)}
                    </span>
                    <span className="hn">{best ? handWords(best.name) : ""}</span>
                    <span className="tag">{tag}</span>
                  </div>
                  <div className="cards">
                    {Array.from({ length: s.cardCount }, (_, i) => {
                      const card = s.faceUp[i] ?? null;
                      const cls = card
                        ? best?.cards.includes(card)
                          ? "best"
                          : best
                            ? "dim"
                            : ""
                        : "";
                      const next = mine && turn && i === s.faceUp.length;
                      return next ? (
                        <button
                          // biome-ignore lint/suspicious/noArrayIndexKey: a lane's places are fixed.
                          key={i}
                          type="button"
                          className="pc back next"
                          aria-label="Turn over your next card"
                          onClick={onFlip}
                        />
                      ) : (
                        <LaneCard key={card ?? `b${i}`} card={card} cls={cls} />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        </>
      ) : null}
      {offer ? (
        <Offer
          view={view}
          offer={offer}
          you={you}
          players={players}
          offset={offset}
          stake={stake}
        />
      ) : null}
      {hand && done && !offer ? <Winner view={view} you={you} players={players} /> : null}
    </>
  );
}

/** The offer (5A): a title card over the stage while everyone decides. */
function Offer({
  view,
  offer,
  you,
  players,
  offset,
  stake,
}: {
  view: TableView;
  offer: NonNullable<TableView["sitOut"]>;
  you: string | null;
  players: Record<string, PublicPlayer>;
  offset: number;
  stake: number;
}) {
  const inCount = offer.asked.filter((p) => offer.answers[p] === false).length;
  const host = view.host === you ? "You" : firstName(players, view.host);
  const cards = Math.min(10, Math.floor(52 / Math.max(2, inCount)));
  return (
    <section className="offer" aria-label="¡Destino! offer">
      <FiestaJack />
      <div className="title-card">
        <h2 className="dest">¡Destino!</h2>
        <div className="stake fig">
          {tableAmount(stake)}
          <span>· winner takes all</span>
        </div>
      </div>
      <p className="by">
        {host} set it up. Everyone in puts in {tableAmount(stake)}; {inCount >= 2 ? cards : "ten"}{" "}
        cards each, flipped one at a time, and the best hand left standing takes the pot.
      </p>
      <div className="deciders">
        {offer.asked.map((p) => {
          const a = offer.answers[p];
          return (
            <div key={p} className="dc" data-s={a === false ? "in" : a === true ? "out" : "wait"}>
              <span className="aw">
                <Av name={players[p]?.avatar ?? "shark"} />
                <span className="mk" aria-hidden="true" />
              </span>
              <span>{p === you ? "You" : firstName(players, p)}</span>
            </div>
          );
        })}
      </div>
      <div className="opot">
        Pot <b className="fig">{tableAmount(inCount * stake)}</b>
      </div>
      <Drain
        deadline={offer.deadline}
        offset={offset}
        total={DESTINO_OFFER_SECONDS * 1000}
        className="clockbar ocl"
      />
    </section>
  );
}

/** A bar draining to a server-time deadline. */
function Drain({
  deadline,
  offset,
  total,
  className,
  id,
  hurry,
}: {
  deadline: number;
  offset: number;
  total: number;
  className: string;
  id?: string;
  hurry?: boolean;
}) {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof el.animate !== "function") return;
    const left = Math.max(0, deadline - (Date.now() + offset));
    const a = el.animate(
      [{ transform: `scaleX(${Math.min(1, left / total)})` }, { transform: "scaleX(0)" }],
      { duration: left, fill: "forwards" },
    );
    return () => a.cancel();
  }, [deadline, offset, total]);
  return (
    <div className={hurry ? `${className} hurry` : className}>
      <i ref={bar} id={id} style={{ transformOrigin: "left" }} />
    </div>
  );
}

/** The winner's card (5A), over the lanes once the hand is over. */
function Winner({
  view,
  you,
  players,
}: {
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
}) {
  const hand = view.hand;
  const [winner, amount] = Object.entries(hand?.won ?? {}).sort((a, b) => b[1] - a[1])[0] ?? [];
  if (!hand || !winner) return null;
  return (
    <section className="winner" aria-live="polite">
      <h2 className="dest sm">¡Destino!</h2>
      <div className="wn">
        <Av name={players[winner]?.avatar ?? "shark"} />
        {winner === you ? "You win" : `${firstName(players, winner)} wins`}
      </div>
      <div className="wamt fig">{tableAmount(amount ?? 0)}</div>
      <div className="wh">{handWords(hand.flip?.best[winner]?.name ?? "")}</div>
    </section>
  );
}

/**
 * The dock while Destino is on (5A): the offer's I'm in / Pass, then who's flipping and what they
 * need, or on your flip the big button and its clock.
 */
export function DestinoDock({
  view,
  you,
  players,
  offset,
  acting,
  sec,
  onAnswer,
  onFlip,
}: {
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
  offset: number;
  acting: string | null;
  /** Seconds left on the flip clock of whoever's flipping. */
  sec: number | null;
  /** `inn`: opting in (true) or passing (false). */
  onAnswer: (inn: boolean) => void;
  onFlip: () => void;
}) {
  const offer = view.sitOut?.optIn ? view.sitOut : null;
  const hand = view.hand?.game === "destino" ? view.hand : null;
  const flip = hand?.flip ?? null;
  const name = (p: string) => (p === you ? "You" : firstName(players, p));
  const asked = !!offer && !!you && offer.asked.includes(you);
  const answer = offer && you ? offer.answers[you] : undefined;
  const [mine, setMine] = useState<boolean | null>(null);
  const key = offer ? `${offer.hand}:${offer.deadline}` : "";
  useEffect(() => {
    void key;
    setMine(null);
  }, [key]);
  const isIn = mine ?? answer === false;
  const passed = mine === false || (mine === null && answer === true);
  const left = useLeft(offer?.deadline ?? null, offset);
  const stake = offer?.next.stake ?? 0;
  const myTurn = !!hand && hand.phase === "flip" && acting === you && hand.toAct === you;
  const me = hand?.seats.find((s) => s.id === you);
  const leader = flip?.leader ?? null;
  const hurry = sec !== null && sec <= TUNE.destino.hurry;
  const need = !flip?.leader
    ? ""
    : flip.leader === you
      ? "your own hand"
      : `${name(flip.leader)}'s ${handWords(flip.hand).charAt(0).toLowerCase()}${handWords(flip.hand).slice(1)}`;

  return (
    <>
      <div
        className={offer && asked ? "dbar on" : "dbar"}
        id="bar-offer"
        role="dialog"
        aria-label={`¡Destino! ${tableAmount(stake)}`}
        inert={!(offer && asked) || undefined}
      >
        <div className="who">
          <span>
            Are you in? <b>{tableAmount(stake)}</b>, winner takes all
          </span>
          <span className="secs fig">{left !== null ? `${seconds(left)}s` : ""}</span>
        </div>
        <div className="two">
          <button
            type="button"
            className="btn pass"
            aria-pressed={passed}
            onClick={() => {
              play("ui");
              setMine(false);
              onAnswer(false);
            }}
          >
            Pass
          </button>
          <button
            type="button"
            className="btn in"
            aria-pressed={isIn}
            onClick={() => {
              play("ui");
              setMine(true);
              onAnswer(true);
            }}
          >
            <span>{isIn ? "You're in" : "I'm in"}</span> <b>{tableAmount(stake)}</b>
          </button>
        </div>
      </div>
      <div className={!offer || !asked ? (myTurn ? "dbar" : "dbar on") : "dbar"} id="bar-wait">
        <div className="who">
          {offer ? (
            <span>
              {asked ? "" : you ? "Not enough chips to cover the stake · " : ""}¡Destino! for{" "}
              <b>{dollarsText(stake)}</b> · deciding
            </span>
          ) : hand && acting && hand.phase === "flip" && acting !== you ? (
            <>
              <Av name={players[acting]?.avatar ?? "shark"} />
              <span>
                <b>{name(acting)}</b> is flipping ·{" "}
                {(hand.seats.find((s) => s.id === acting)?.cardCount ?? 0) -
                  (hand.seats.find((s) => s.id === acting)?.faceUp.length ?? 0)}{" "}
                left
              </span>
            </>
          ) : hand && leader ? (
            <>
              <Av name={players[leader]?.avatar ?? "shark"} />
              <span>
                <b>{name(leader)}</b>{" "}
                {hand.phase === "done"
                  ? leader === you
                    ? "win"
                    : "wins"
                  : leader === you
                    ? "lead"
                    : "leads"}{" "}
                · {flip?.hand}
              </span>
            </>
          ) : (
            <span>Dealing · everyone flips five, then the sweat</span>
          )}
        </div>
        <div className="need">
          {hand && hand.phase === "flip" && acting && leader ? (
            <span>
              To take the lead, beat <b>{handWords(flip?.hand ?? "")}</b> (
              {leader === you ? "yours" : name(leader)})
            </span>
          ) : hand && hand.phase === "flip" && leader ? (
            <span>Going round from the left of the leader</span>
          ) : null}
        </div>
      </div>
      <div className={myTurn ? "dbar on" : "dbar"} id="bar-you" inert={!myTurn || undefined}>
        <div className="who">
          <b>Your flip</b>
          <span>{need ? `· beat ${need}` : ""}</span>
          <span className={hurry ? "secs fig hurry" : "secs fig"}>
            {sec !== null ? `${sec}s` : ""}
          </span>
        </div>
        {myTurn && view.deadline !== null ? (
          <Drain
            deadline={view.deadline}
            offset={offset}
            total={FLIP_SECONDS * 1000}
            className="clockbar"
            id="ybar"
            hurry={hurry}
          />
        ) : (
          <div className="clockbar" />
        )}
        <button type="button" className="btn primary flipbtn" onClick={onFlip} disabled={!myTurn}>
          <span>Flip your next card</span>
          <small>{me ? `${me.cardCount - me.faceUp.length} left` : ""}</small>
        </button>
      </div>
    </>
  );
}
