/**
 * The player menu (2G: name and stack, reactions, Profile, Mute their reactions): a popover by
 * the seat on desktop, a sheet on the phone. And this build's small dialogs in the same shape:
 * your own seat (sit out, rebuy, stand up), sitting down with a buy-in, rebuying, and the dealer's
 * choice pick.
 */
import {
  estimateMinutes,
  FRIENDS,
  type Friend,
  menuName,
  type PlayerStats,
  prizesFor,
  type Reaction,
  SEAT_STATUSES,
  type StackPoint,
  type TableView,
  type TournamentView,
} from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Av } from "../avatars";
import { duration } from "../home/format";
import { chipText, dollars, signed, tableAmount, toCents, tone } from "../money";
import { seconds, useLeft } from "./clock";
import { FriendFace } from "./friends";
import { GameStats, StackChart } from "./game-stats";
import {
  ChevronIcon,
  ChipsIcon,
  CloseIcon,
  MicIcon,
  MicOffIcon,
  MuteIcon,
  PauseIcon,
  ProfileIcon,
  StandIcon,
} from "./icons";
import { standing } from "./ledger";
import { firstName } from "./log-view";
import { REACTION_EMOJI, REACTION_LABEL, REACTION_ORDER } from "./reactions";
import { finishOf } from "./sit-and-go";

function MenuHead({
  avatar,
  name,
  stack,
  onClose,
}: {
  avatar: string;
  name: string;
  stack: number | null;
  onClose: () => void;
}) {
  return (
    <div className="pm-h">
      <Av name={avatar} />
      <div>
        <b>{name}</b>
        {stack !== null ? <span className="fig">{tableAmount(stack)}</span> : null}
      </div>
      <button
        type="button"
        className="ib x"
        aria-label="Close"
        style={{ border: 0 }}
        onClick={onClose}
      >
        <CloseIcon />
      </button>
    </div>
  );
}

export function PlayerMenu({
  who,
  player,
  stack,
  stats,
  muted,
  anchor,
  phone,
  onThrow,
  onMute,
  voiceMuted,
  onVoiceMute,
  onClose,
}: {
  who: string;
  player: PublicPlayer | undefined;
  stack: number | null;
  /** How they're playing this game. */
  stats: PlayerStats | undefined;
  muted: boolean;
  /** The seat it opened from: the popover sits beside it on desktop (2G's placeMenu). */
  anchor: HTMLElement | null;
  phone: boolean;
  onThrow: (kind: Reaction) => void;
  onMute: () => void;
  /** Muted by you in voice; null when you or they aren't in it. */
  voiceMuted: boolean | null;
  onVoiceMute: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const pm = ref.current;
    if (!pm) return;
    if (phone || !anchor) {
      pm.style.left = "";
      pm.style.top = "";
      return;
    }
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const right = r.right + 12;
      // On the right of the table there's no room beside the seat: open to its left instead.
      const left = right + 300 > innerWidth - 8 ? Math.max(8, r.left - 12 - 300) : right;
      pm.style.left = `${left}px`;
      pm.style.top = `${Math.max(76, Math.min(r.top, innerHeight - pm.offsetHeight - 8))}px`;
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [anchor, phone]);
  const name = player?.displayName || who;
  return (
    <div className="pop" id="pm" role="dialog" aria-label={name} ref={ref}>
      <div className="grab" />
      <MenuHead avatar={player?.avatar ?? "shark"} name={name} stack={stack} onClose={onClose} />
      <GameStats stats={stats} />
      <Friends label="Send a friend over" onPick={onThrow} />
      <div className="reacts">
        {REACTION_ORDER.map((k) => (
          <button type="button" key={k} data-throw={k} onClick={() => onThrow(k)}>
            <span>{REACTION_EMOJI[k]}</span>
            {REACTION_LABEL[k]}
          </button>
        ))}
      </div>
      <div className="pm-rows">
        {who.startsWith("bot:") ? null : (
          // Bots at a practice table aren't accounts: no profile.
          <Link className="row" to="/group">
            <ProfileIcon />
            <span className="grow">Profile</span>
            <ChevronIcon />
          </Link>
        )}
        {voiceMuted !== null && (
          <label className="row">
            <MicOffIcon />
            <span className="grow">
              Mute their voice<small className="muted"> just for you</small>
            </span>
            <button
              type="button"
              className="sw"
              role="switch"
              aria-checked={voiceMuted}
              onClick={onVoiceMute}
            />
          </label>
        )}
        <label className="row">
          <MuteIcon />
          <span className="grow">Mute their reactions</span>
          <button
            type="button"
            className="sw"
            role="switch"
            aria-checked={muted}
            onClick={onMute}
          />
        </label>
      </div>
    </div>
  );
}

/** A dialog in the popover's shape: centred on desktop, a sheet on the phone. */
export function Dialog({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="pop dlg open" role="dialog" aria-label={label}>
      <div className="grab" />
      {children}
    </div>
  );
}

function Row({
  icon,
  children,
  onClick,
  disabled,
}: {
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button type="button" className="row" onClick={onClick} disabled={disabled}>
      {icon}
      <span className="grow">{children}</span>
    </button>
  );
}

/** The friends you can send to a seat, in a row of their own. */
function Friends({ label, onPick }: { label: string; onPick: (friend: Friend) => void }) {
  return (
    <fieldset className="reacts friends">
      <legend>{label}</legend>
      {FRIENDS.map((k) => (
        <button type="button" key={k} data-throw={k} onClick={() => onPick(k)}>
          <FriendFace friend={k} />
          {REACTION_LABEL[k]}
        </button>
      ))}
    </fieldset>
  );
}

/** Your own game so far: your figures, and your stack hand by hand. Only you see it. */
export function StackDialog({
  stats,
  points,
  now,
  onClose,
}: {
  stats: PlayerStats | undefined;
  points: StackPoint[];
  now: number;
  onClose: () => void;
}) {
  return (
    <Dialog label="Your game so far">
      <div className="k-h">
        <h2>Your game so far</h2>
        <button
          type="button"
          className="ib"
          aria-label="Close"
          style={{ border: 0 }}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      <GameStats stats={stats} />
      <StackChart points={points} now={now} />
    </Dialog>
  );
}

export function MyMenu({
  view,
  you,
  player,
  stats,
  onCommand,
  onRebuy,
  onStack,
  onVoice,
  onClose,
}: {
  view: TableView;
  you: string;
  player: PublicPlayer | undefined;
  /** How you're playing this game. */
  stats: PlayerStats | undefined;
  onCommand: (cmd: import("@home-game/protocol").ClientCommand) => void;
  onRebuy: () => void;
  onStack: () => void;
  /** Opens voice. Null at a practice table: there's none. */
  onVoice: (() => void) | null;
  onClose: () => void;
}) {
  const seat = view.seats.find((s) => s?.player === you);
  if (!seat) return null;
  const t = view.tournament;
  const out = finishOf(view, you);
  const money = standing(view, you);
  const waiting = !seat.canSelfRebuy && view.rebuyRequests.some((r) => r.player === you);
  return (
    <Dialog label="Your seat">
      <MenuHead
        avatar={player?.avatar ?? "shark"}
        name="You"
        stack={seat.stack}
        onClose={onClose}
      />
      <GameStats stats={stats} />
      {t ? null : (
        <section className="game-stats" aria-label="Your money this game">
          <dl className="money">
            <div>
              <dt>Buy-ins</dt>
              <dd>{dollars(money.boughtIn)}</dd>
            </div>
            <div>
              <dt>Profit / loss</dt>
              <dd className={tone(money.net)}>{signed(money.net)}</dd>
            </div>
          </dl>
        </section>
      )}
      <fieldset className="reacts seat-status">
        <legend>Seat status</legend>
        {SEAT_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={seat.status === status}
            onClick={() => onCommand({ type: "seat-status", status })}
          >
            <span>{status}</span>
          </button>
        ))}
        <button type="button" onClick={() => onCommand({ type: "seat-status", status: null })}>
          Clear
        </button>
      </fieldset>
      <Friends label="Celebrate" onPick={(kind) => onCommand({ type: "react", to: you, kind })} />
      {seat.timeBank !== undefined ? (
        <p className="fine bank">
          Time bank: <b className="fig">{Math.round(seat.timeBank / 1000)}s</b> left. It starts by
          itself when your time runs out with a bet to answer.
        </p>
      ) : null}
      <div className="pm-rows">
        <Row icon={<ChipsIcon />} onClick={onStack}>
          Your game so far
          <small className="muted"> your stack, hand by hand</small>
        </Row>
        {onVoice && (
          <Row icon={<MicIcon />} onClick={onVoice}>
            Voice
          </Row>
        )}
        {out ? null : seat.sittingOut ? (
          <Row icon={<PauseIcon />} onClick={() => onCommand({ type: "sit-in" })}>
            I'm back
          </Row>
        ) : (
          <Row icon={<PauseIcon />} onClick={() => onCommand({ type: "sit-out" })}>
            Sit out
            <small className="muted">
              {t ? " the table checks or folds for you" : " from the next hand"}
            </small>
          </Row>
        )}
        {t ? null : (
          <Row
            icon={<ChipsIcon />}
            disabled={
              waiting || seat.rebuyQueued || seat.rebuy?.max === 0 || view.status !== "open"
            }
            onClick={onRebuy}
          >
            {seat.rebuyQueued
              ? "Rebuy ready for the next deal"
              : waiting
                ? "Rebuy waiting for the host"
                : seat.rebuy?.max === 0
                  ? "You have the most you can"
                  : "Rebuy"}
          </Row>
        )}
        {t && view.started && !out ? null : (
          <Row icon={<StandIcon />} onClick={() => onCommand({ type: "stand" })}>
            Stand up
            <small className="muted">
              {!t
                ? ` with ${tableAmount(seat.stack)}`
                : out
                  ? " and watch"
                  : ` and get your ${dollars(t.entry)} entry back`}
            </small>
          </Row>
        )}
      </div>
    </Dialog>
  );
}

/** Entering a sit and go: what it costs, what you get, and what it pays. */
export function EnterDialog({
  t,
  seat,
  onSubmit,
  onClose,
}: {
  t: TournamentView;
  seat: number;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const title = `Enter in seat ${seat + 1}`;
  const count = t.entrants + 1;
  const time = estimateMinutes(t, Math.max(2, count));
  return (
    <Dialog label={title}>
      <div className="k-h">
        <h2>{title}</h2>
        <button
          type="button"
          className="ib"
          aria-label="Cancel"
          style={{ border: 0 }}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      <p className="k-hint">
        {chipText(t.startingStack)} chips, blinds up every {t.levelMinutes} min. No rebuys.
      </p>
      {count > 1 ? (
        <p className="k-hint">
          With {count} in: about {duration(time.about * 60_000)}, pays{" "}
          {prizesFor(t, count)
            .map((p) => dollars(p))
            .join(" / ")}
        </p>
      ) : null}
      <button type="button" className="btn primary k-set" onClick={onSubmit}>
        Enter for <b>{dollars(t.entry)}</b>
      </button>
    </Dialog>
  );
}

/** An amount of dollars, typed: sitting down and rebuying. */
export function AmountDialog({
  title,
  verb,
  min,
  max,
  note,
  start = max,
  most,
  onSubmit,
  onClose,
}: {
  title: string;
  verb: string;
  min: number;
  max: number;
  note?: string;
  /** The amount it starts on. */
  start?: number;
  /** What the most would do, on a button that fills it in: "Match the biggest stack". */
  most?: string;
  onSubmit: (cents: number) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState(String(start / 100));
  // This buys chips at once: a double tap mustn't buy them twice.
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!sent) return;
    const t = setTimeout(() => setSent(false), 2000);
    return () => clearTimeout(t);
  }, [sent]);
  const cents = toCents(text);
  const ok = cents !== null && cents >= min && cents <= max;
  const hint =
    cents !== null && cents > max
      ? `At most ${tableAmount(max)}`
      : cents !== null && cents < min
        ? `At least ${tableAmount(min)}`
        : `Between ${tableAmount(min)} and ${tableAmount(max)}`;
  return (
    <Dialog label={title}>
      <div className="k-h">
        <h2>{title}</h2>
        <button
          type="button"
          className="ib"
          aria-label="Cancel"
          style={{ border: 0 }}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok || cents === null || sent) return;
          setSent(true);
          onSubmit(cents);
        }}
      >
        <label className="amtfield buyin">
          <span>$</span>
          <input
            inputMode="decimal"
            autoComplete="off"
            aria-label="Amount"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <div className={ok || cents === null ? "k-hint" : "k-hint err"}>{note ?? hint}</div>
        {most && cents !== max ? (
          <button type="button" className="btn k-most" onClick={() => setText(String(max / 100))}>
            {most} <b className="fig">{tableAmount(max)}</b>
          </button>
        ) : null}
        <button type="submit" className="btn primary k-set" disabled={!ok || sent}>
          {verb} <b>{ok && cents !== null ? tableAmount(cents) : ""}</b>
        </button>
      </form>
    </Dialog>
  );
}

export function PickDialog({
  view,
  offset,
  onPick,
  onClose,
}: {
  view: TableView;
  offset: number;
  onPick: (game: string) => void;
  /** Puts it aside to see the table; the bar under your seat brings it back. */
  onClose: () => void;
}) {
  // It comes up where "Show all" just was: a tap on its way there mustn't pick a game.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(t);
  }, []);
  const left = useLeft(view.deadline, offset);
  const list = view.settings.game.mode === "dealers-choice" ? view.settings.game.gameTypes : [];
  return (
    <Dialog label="Pick the game">
      <div className="k-h">
        <h2>Your pick: the game for your orbit</h2>
        {left !== null ? <span className="fig clock-on">{seconds(left)}s</span> : null}
        <button
          type="button"
          className="ib"
          aria-label="Close for now"
          style={{ border: 0 }}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      <div className="pm-rows">
        {list.map((g) => (
          <button
            type="button"
            className="row"
            key={g}
            onClick={() => {
              if (ready) onPick(g);
            }}
          >
            <span className="grow">
              {menuName(g)}
              {(view.lastPick ?? view.game) === g ? (
                <small className="muted"> · last orbit</small>
              ) : null}
            </span>
            <ChevronIcon />
          </button>
        ))}
      </div>
    </Dialog>
  );
}

export function pickerLine(view: TableView, players: Record<string, PublicPlayer>) {
  return view.picker ? `${firstName(players, view.picker)} is picking the game` : null;
}
