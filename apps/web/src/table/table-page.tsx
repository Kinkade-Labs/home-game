/**
 * A game's table, at its permanent link /g/:id: 1C (the agreed feel and finish) on 2G's layout, on
 * the table's live socket. Phone first: the title row with chat / log / settings, the side-game
 * strip (on phones the details live in Game info), the table and the dock: the bet control, which
 * springs up on your turn, over the bar that says who's acting. On desktop the table fills the
 * screen, the bet control a bar under your seat, and chat, the log, settings and the game's info a
 * right panel the table shrinks to make room for. Chat can also float. The panel stays open while you play: tapping a
 * player, throwing a reaction or acting opens their own small menus over it.
 *
 * The game decides the table's shape: the oval with a board (Hold'em, PLO, Celestial), seven-card
 * stud's columns of seats with their up cards (3A), triple draw's round track and draw counts
 * (4A), each with the limit control in place of the slider; and for one hand of ¡Destino! the
 * lanes, the offer and the fiesta (5A).
 *
 * Everything shown comes from the table's view (your own cards, nobody else's until shown), its
 * log, and your own private record of cards. Each update's moments (sound and motion) are worked
 * out from the update itself (moments.ts) and played by the director (director.ts).
 */
import type { Action, Card, LogEvent, TableView } from "@home-game/dealer";
import {
  FLIP_SECONDS,
  GAME_TYPES,
  isFriend,
  SIDE_GAMES,
  stackHistory,
  statsOf,
} from "@home-game/dealer";
import {
  type ClientCommand,
  type ClientMessage,
  DEFAULT_PLAYER_SETTINGS,
  type LogEntry,
  type Me,
  type PlayerSettings,
} from "@home-game/protocol";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams } from "react-router-dom";
import { put } from "../api";
import { useMe } from "../me";
import { chipText, dollars, playFor, stakes, tableAmount } from "../money";
import "../styles/table-2g.css";
import "../styles/table-games.css";
import "../styles/hand-feed.css";
import "../styles/table-rooms.css";
import { NoteButton } from "../home/feedback";
import { ordinal, gameTitle as titleOf } from "../home/format";
import { useArena } from "../training/arena/hook";
import { SitOutBar, StraddleBar } from "./asks";
import {
  type Ahead,
  aheadAction,
  effectiveBigBlind,
  type QuickSize,
  quickSizes,
  type Spot,
  spotFrom,
} from "./bet";
import { BetControl } from "./bet-control";
import { BountyAlert, bountyAlert } from "./bounty";
import { Bubbles } from "./bubbles";
import { CountPlans, PlansContext } from "./count";
import { DestinoDock, DestinoStage, destinoOn, Picado } from "./destino";
import { bumpEl, Director } from "./director";
import { toggleMark } from "./draw";
import { DrawBar } from "./draw-bar";
import { Felt, NIT_BUTTON } from "./felt";
import { drawRounds, gameKind, lowName } from "./game-kind";
import { HandFeed } from "./hand-feed";
import { results } from "./hands";
import {
  BackIcon,
  ChatIcon,
  ChevronIcon,
  CloseIcon,
  FeedbackIcon,
  InfoIcon,
  LineupIcon,
  LogIcon,
  SettingsIcon,
} from "./icons";
import { fitTable, type Place, placesFor, studPlacesFor } from "./layout";
import { LimitControl, type LimitOptions } from "./limit-control";
import { LineupSheet, NextStrip } from "./lineup";
import { commandFor, ideaText, nextText, showOf, stakesLine, withoutRepeat } from "./lineup-model";
import { firstName, roundResult, shownNames } from "./log-view";
import { AmountDialog, EnterDialog, MyMenu, PickDialog, PlayerMenu, StackDialog } from "./menus";
import { type Notice, NoticeBanner, noticeFor, type Payout, PayoutBanner } from "./payout";
import { ArenaBanner, PracticeBanner } from "./practice-banner";
import { FRIEND_CHEER, REACTION_EMOJI, REACTION_LABEL } from "./reactions";
import { RebuyCard } from "./rebuy-card";
import { ReplayModal } from "./replay-modal";
import { RoundVoteBar } from "./round";
import { RunTwiceBar } from "./run-twice";
import { ChatSheet, InfoSheet, LogSheet, SettingsSheet } from "./sheets";
import { SideGamesDialog } from "./side-games";
import { BlindClock } from "./sit-and-go";
import { buzz, configureSound, play, setAway, unlockOnFirstTap } from "./sound";
import { TUNE } from "./tune";
import { useTurnClock } from "./turn-clock";
import { type ReplayFeed, type TableData, useTable } from "./use-table";
import { useVoice, VoiceSeats } from "./voice";
import { VoiceBar } from "./voice-bar";
import { VoiceControl, VoicePanel } from "./voice-panel";
import { WaitBar } from "./wait-bar";

type Panel = "sizes" | "chat" | "log" | "settings" | "info" | "lineup" | "arena";
type Dlg =
  | { t: "sit"; seat: number }
  | { t: "rebuy" }
  | { t: "mine" }
  | { t: "stack" }
  | { t: "pick" }
  | { t: "voice" }
  | { t: "side" };
/** What's open over the table: a player's menu or a small dialog (the panel stays as it is). */
type Overlay =
  | { kind: "player"; who: string; anchor: HTMLElement | null }
  | { kind: "dlg"; dlg: Dlg };

/** What the pot shows: the chips collected so far, until it's pushed at the end of the hand. */
const potOf = (v: TableView) => (v.hand && v.hand.phase !== "done" ? v.hand.pot : 0);

/** The bet control drawn (hidden) before your first turn, so the dock keeps its height. */
const RESTING: { spot: Spot; sizes: QuickSize[]; key: string } = {
  spot: {
    committed: 0,
    toCall: 0,
    call: 0,
    min: 200,
    max: 1000,
    allInTo: 1000,
    canRaise: true,
    opening: true,
    unit: 100,
    potLimit: false,
  },
  sizes: [
    { id: "min", label: "Min", amount: 200 },
    { id: "1/2", label: "½ pot", amount: 300 },
    { id: "2/3", label: "⅔ pot", amount: 400 },
    { id: "pot", label: "Pot", amount: 600 },
  ],
  key: "resting",
};

function usePhone() {
  const query = "(max-width:760px)";
  const [phone, setPhone] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => setPhone(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return phone;
}

/**
 * Who's sitting this hand out: each player's last answer to "Sit this one out?", and anyone the
 * game had no room for (stud deals seven: the button sits out first).
 */
function skippingHand(log: LogEntry[], hand: number | null): string[] {
  if (hand === null) return [];
  const out = new Map<string, boolean>();
  for (const { event: e } of log) {
    if (e.type === "sit-this-out" && e.hand === hand) out.set(e.player, e.out);
    if (e.type === "deal-limit" && e.hand === hand) for (const p of e.players) out.set(p, true);
  }
  return [...out].flatMap(([p, o]) => (o ? [p] : []));
}

/**
 * What you face in a limit round, from the log (3A): "Marcus bets $4", "Chris brings in $1",
 * "Dev completes to $2"; "Checked to you" when nobody has bet this street.
 */
function facing(
  log: LogEntry[],
  hand: number,
  name: (p: string) => string,
): { who: string | null; text: string } {
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i]?.event;
    if (!e) continue;
    if (e.type === "street" || e.type === "hand-start") break;
    if (e.type === "post" && e.blind === "bring-in") {
      return { who: e.player, text: `brings in ${tableAmount(e.amount)}` };
    }
    if (e.type === "bet" || e.type === "raise") {
      // A bet right after a bring-in completes it.
      let completes = false;
      for (let j = i - 1; j >= 0; j--) {
        const b = log[j]?.event;
        if (!b || b.type === "street" || b.type === "hand-start") break;
        if (b.type === "post" && b.blind === "bring-in") completes = e.type === "bet";
        if (b.type === "bet" || b.type === "raise") break;
      }
      return {
        who: e.player,
        text: `${completes ? "completes to" : e.type === "bet" ? "bets" : "raises to"} ${tableAmount(e.to)}`,
      };
    }
  }
  void hand;
  void name;
  return { who: null, text: "" };
}

/**
 * The stakes in the title: the blinds ("$1/$2"); a limit game's bets ("$2/$4 limit", 3A);
 * ¡Destino!'s stake ("$20 each", 5A).
 */
function titleStakes(view: TableView, game: string, destino: boolean): string {
  if (destino) {
    const each = view.sitOut?.next.stake ?? anteOf(view);
    return each ? `${tableAmount(each)} each` : "";
  }
  const s = view.stakesByGame?.[game];
  if (GAME_TYPES[game]?.betting === "fixed-limit" && s) {
    return `${tableAmount(s.smallBet)}/${tableAmount(s.bigBet)} limit`;
  }
  return stakes(view.settings.stakes, tableAmount);
}

/** What everyone put in a hand with no betting (¡Destino!'s stake): the pot over the players. */
function anteOf(view: TableView): number | undefined {
  const h = view.hand;
  if (!h?.seats.length) return undefined;
  const pot = h.phase === "done" ? Object.values(h.won).reduce((a, b) => a + b, 0) : h.potTotal;
  return Math.round(pot / h.seats.length);
}

/** Who picked this orbit's game (dealer's choice): the log's last pick. */
function orbitBy(log: LogEntry[]): string | null {
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i]?.event;
    if (e?.type === "game-pick") return e.player;
  }
  return null;
}

/** The next repeating bomb pot, when it isn't already in the lineup: hands until it plays. */
function bombIn(view: TableView): number | null {
  const soon = view.lineup.repeating
    .filter((r) => !r.queued)
    .map((r) => r.playsAt - (view.handNumber + 1));
  return soon.length ? Math.max(0, Math.min(...soon)) : null;
}

function SideChip({
  game,
  compact = false,
}: {
  game: TableView["strip"][number];
  compact?: boolean;
}) {
  const name = SIDE_GAMES[game.id]?.name ?? game.id;
  const nit = game.id === "nit";
  const value = game.text.startsWith(`${name} `) ? game.text.slice(name.length).trim() : game.text;
  const bounty = compact && game.id === "bounty";
  return (
    <span
      className="side-chip"
      data-id={game.id}
      data-close={(nit && /^[12] left$/.test(value)) || undefined}
    >
      {nit ? NIT_BUTTON : game.icon !== name && game.icon}
      {!bounty && <span>{compact && game.id === "sb-bounty" ? "SB" : name}</span>}{" "}
      <b>{bounty ? value.split(" · ")[0] : value}</b>
    </span>
  );
}

/** What's on over the table. Tapping it (`onOpen`) opens the side games popup. */
function Strip({
  view,
  alert,
  waiting,
  onOpen,
}: {
  view: TableView;
  alert: ReturnType<typeof bountyAlert>;
  /** Ideas waiting for you, the host. */
  waiting: number;
  onOpen: (() => void) | null;
}) {
  const items = view.strip
    .filter((game) => !alert || game.id !== "bounty")
    .map((game) => <SideChip key={game.id} game={game} />);
  if (alert) items.unshift(<BountyAlert key="bounty" alert={alert} />);
  // A repeating bomb pot on its way (once it's due it's in the lineup, and the Next strip says so).
  const bomb = bombIn(view);
  if (bomb !== null) {
    items.push(
      <span className="side-chip" key="bomb">
        💣 <span>Bomb pot {bomb === 0 ? "" : "in"}</span>{" "}
        <b>{bomb === 0 ? "next hand" : `${bomb + 1} hands`}</b>
      </span>,
    );
  }
  if (!items.length && !onOpen) return null;
  const body = (
    <>
      <span className="strip-lbl">
        {view.strip.length ? "Active side games" : "Side games: none on"}
        {waiting ? <span className="req">{waiting}</span> : null}
        {onOpen ? <ChevronIcon /> : null}
      </span>
      {items}
    </>
  );
  return onOpen ? (
    <button type="button" className="strip" aria-label="Side games" onClick={onOpen}>
      {body}
    </button>
  ) : (
    <section className="strip" aria-label="Side games">
      {body}
    </section>
  );
}

/** While a nit round is on, for as long as it's on. */
function NitBanner({ view, onOpen }: { view: TableView; onOpen: (() => void) | null }) {
  const nit = view.strip.find((g) => g.id === "nit");
  if (!nit) return null;
  return (
    <button
      type="button"
      className="nit-banner"
      disabled={!onOpen}
      onClick={() => onOpen?.()}
      data-close={/^[12] left$/.test(nit.text) || undefined}
    >
      {NIT_BUTTON}
      <b>Nit game is on</b>
      <span>· {nit.text}</span>
    </button>
  );
}

function TableSpace({ phone, children }: { phone: boolean; children: React.ReactNode }) {
  const space = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = space.current;
    if (!el) return;
    const resizeTable = () => {
      if (!el.clientWidth || !el.clientHeight) return;
      const size = fitTable(el.clientWidth, el.clientHeight, phone);
      el.style.setProperty("--table-width", `${size.width}px`);
      el.style.setProperty("--table-height", `${size.height}px`);
      el.style.setProperty("--table-scale", String(size.scale));
    };
    resizeTable();
    const observer = new ResizeObserver(resizeTable);
    observer.observe(el);
    return () => observer.disconnect();
  }, [phone]);
  return (
    <div className="table-space" ref={space}>
      {children}
    </div>
  );
}

/** `practice`: a practice table (/practice/:id): bots and demos, on its own socket. */
/**
 * The hand replayer's table: a hand fed in step by step, with its own controls in place of the
 * table's, and nothing to open or send.
 */
export interface ReplayTable extends ReplayFeed {
  gameId: string;
  /** The step controls, where the table's own bar goes. */
  bar: React.ReactNode;
  onClose: () => void;
}

export function TablePage({
  practice = false,
  replay,
  gameId: givenId,
  away = false,
  onVoiceOn,
}: {
  practice?: boolean;
  replay?: ReplayTable;
  /** The game, when it isn't the address's: the page outlives its address while you're in voice. */
  gameId?: string;
  /** In voice, and looking at another page: this one's out of sight, with the voice bar in its place. */
  away?: boolean;
  /** Whether you're in voice here, joining included. */
  onVoiceOn?: (gameId: string, on: boolean) => void;
}) {
  const params = useParams();
  const id = replay?.gameId ?? givenId ?? params.id ?? "";
  const navigate = useNavigate();
  const { me, setMe } = useMe();
  const phone = usePhone();
  const rootRef = useRef<HTMLDivElement>(null);
  const feedbackDialog = useRef<HTMLDialogElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const bubbles = useRef<Bubbles | null>(null);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  useEffect(() => {
    if (!payouts.length) return;
    const timeout = setTimeout(() => setPayouts([]), 2800);
    return () => clearTimeout(timeout);
  }, [payouts]);
  // Told after any payout has had its turn, so the two never cover each other.
  const [notice, setNotice] = useState<Notice | null>(null);
  const paying = payouts.length > 0;
  useEffect(() => {
    if (!notice || paying) return;
    const timeout = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(timeout);
  }, [notice, paying]);
  const [awardStep, setAward] = useState<string | null>(null);
  const director = useRef<Director | null>(null);
  const plans = useMemo(() => new CountPlans(), []);
  const [panelState, setPanel] = useState<Panel | null>(null);
  // The hand being watched again over the table (the hand replayer), if any.
  const [watching, setWatching] = useState<number | null>(null);
  const closeWatching = useCallback(() => setWatching(null), []);
  const [overlayState, setOverlay] = useState<Overlay | null>(null);
  // Watching a replay: no sheets or menus open.
  const panel = replay ? null : panelState;
  const overlay = replay ? null : overlayState;
  const [ahead, setAhead] = useState<Ahead>(null);
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  // Whose turn the table shows: the director moves it on when the turn's moment comes.
  const [turn, setTurn] = useState<string | null>(null);
  const [note, setNote] = useState<{ text: string; err: boolean } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const settingsRef = useRef<PlayerSettings | null>(null);
  settingsRef.current = me?.settings ?? null;
  const panelRef = useRef(panel);
  panelRef.current = panel;
  const overlayRef = useRef(overlay);
  overlayRef.current = overlay;
  const phoneRef = useRef(phone);
  phoneRef.current = phone;
  const awayRef = useRef(away);
  awayRef.current = away;
  const youRef = useRef<string | null>(null);
  const offsetRef = useRef(0);

  const say = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  // ---- sound: on the first tap, at your own settings ----
  useEffect(() => unlockOnFirstTap(), []);
  const s0 = me?.settings;
  useEffect(() => {
    if (s0) configureSound({ sound: s0.sound, volume: s0.volume, vibrate: s0.vibrate });
  }, [s0]);

  // ---- each update: its moments worked out before it's drawn, played once it is ----
  const onUpdate = useCallback((prev: TableData | null, next: TableData, fresh: LogEntry[]) => {
    const d = director.current;
    if (d)
      d.prepare(
        prev?.view ?? null,
        next.view,
        fresh.map((e) => e.event as LogEvent),
      );
    else {
      const h = next.view.hand;
      setTurn(h && h.phase !== "done" ? h.toAct : null);
    }
  }, []);

  // ---- what happens live: bubbles at seats, reactions flying ----
  const onLog = useCallback(
    (entries: LogEntry[], data: TableData) => {
      const s = settingsRef.current;
      const you = data.you;
      const name = (p: string) => (p === you ? "you" : firstName(data.players, p));
      setTimeout(() => {
        const b = bubbles.current;
        if (!b) return;
        const news = noticeFor(
          entries.map((x) => x.event),
          data.view,
          (p) => firstName(data.players, p),
        );
        if (news) setNotice(news);
        for (const { event: e } of entries) {
          if (e.type === "reaction") {
            if (s && (!s.reactions || s.muted.includes(e.from))) continue;
            if (isFriend(e.kind)) {
              const own = e.from === e.to;
              if (e.kind === "jack") play("maracas");
              const cheer = FRIEND_CHEER[e.kind];
              const sent =
                e.kind === "sandworm" || e.kind === "chilly"
                  ? `${cheer} — ${name(e.from)}`
                  : `${REACTION_EMOJI[e.kind]} ${REACTION_LABEL[e.kind]}, from ${name(e.from)}`;
              b.friend(e.kind, e.to, own, own ? cheer : sent);
              continue;
            }
            play("rat");
            b.throwAt(REACTION_EMOJI[e.kind], e.from, e.to, name(e.from));
          } else if (e.type === "finish") {
            const prize = e.prize ? ` · ${dollars(e.prize)}` : "";
            b.bubble(e.player, `${e.place === 1 ? "Winner" : ordinal(e.place)}${prize}`, true);
          } else if (e.type === "level") {
            say(`Blinds up: ${chipText(e.smallBlind)}/${chipText(e.bigBlind)}`);
          } else if (e.type === "round-vote") {
            say(roundResult(e));
          } else if (e.type === "host") {
            say(
              e.to === you
                ? "You're the host now"
                : `${firstName(data.players, e.to)} is the host now`,
            );
          } else if (e.type === "lineup-propose-end" && e.player === you && e.by !== you) {
            say(`${firstName(data.players, e.by)} said no to ${e.text}`);
          } else if (e.type === "lineup-propose" && you === data.view.host && e.player !== you) {
            b.bubble(e.player, `Asks for ${e.text}: open Lineup`, true);
          } else if (e.type === "side-game-propose" && you === data.view.host && e.player !== you) {
            const what = SIDE_GAMES[e.game]?.name ?? e.game;
            b.bubble(
              e.player,
              `Asks ${e.config === null ? "to stop" : "for"} ${what}: open Side games`,
              true,
            );
          } else if (e.type === "rebuy-request" && you === data.view.host && e.player !== you) {
            // The card says who and how much (rebuy-card.tsx).
            play("ask");
            buzz("yourTurn");
          }
        }
      }, 60);
    },
    [say],
  );

  const onChat = useCallback((m: { username: string; text: string }, data: TableData) => {
    const mine = m.username === data.you;
    if (!mine && panelRef.current !== "chat") setUnread((n) => n + 1);
    play(mine ? "chatMine" : "chat");
    const s = settingsRef.current;
    if (s && !s.bubbles) return;
    setTimeout(() => bubbles.current?.bubble(m.username, m.text), 30);
  }, []);

  /** Whether this practice table is an arena, for when it ends. */
  const arenaRef = useRef(false);

  // Voice goes over the table's socket, which comes just below.
  // Goes up when an action didn't reach the table (it was refused, or the connection dropped on the
  // way): the control you pressed comes back, to press again.
  const [unsent, setUnsent] = useState(0);
  const socketSend = useRef<(m: ClientMessage) => boolean>(() => false);
  const sendVoice = useCallback((m: ClientMessage) => socketSend.current(m), []);
  const { voice, seats: voiceSeats, onVoice, onSignal } = useVoice(sendVoice, say, rootRef);

  const voiceOn = voice.status !== "off";
  useEffect(() => {
    onVoiceOn?.(id, voiceOn);
    return () => onVoiceOn?.(id, false);
  }, [id, voiceOn, onVoiceOn]);
  useEffect(() => {
    if (!away) return;
    setAway(true);
    return () => setAway(false);
  }, [away]);

  const {
    data,
    connection,
    failures,
    command,
    say: sayChat,
    sendRaw,
  } = useTable(
    id,
    {
      onUpdate,
      onLog,
      onChat,
      onError: say,
      onVoice,
      onSignal,
      onEnded: (gameId) => {
        // Not from whatever else you're looking at: the voice just ends with the game.
        if (awayRef.current) voice.leave();
        else if (arenaRef.current) navigate("/training/arena", { replace: true });
        else navigate(practice ? "/practice" : `/past/${gameId}`, { replace: true });
      },
    },
    practice,
    replay,
  );

  socketSend.current = sendRaw;

  // Before anything below writes an amount.
  if (!away) playFor(data?.view.settings.tournament ? "chips" : "dollars");

  const replaying = !!replay;
  const send = useCallback(
    (cmd: ClientCommand) => {
      if (replaying) return;
      command(cmd).catch((e: Error) => say(e.message));
    },
    [command, say, replaying],
  );

  youRef.current = data?.you ?? null;
  offsetRef.current = data?.offset ?? 0;
  const ready = !!data;
  // The bubbles and the director live on the page's DOM, as 2G's and 1C's scripts do.
  useEffect(() => {
    const root = rootRef.current;
    const fx = fxRef.current;
    if (!root || !fx || !ready) return;
    const b = new Bubbles(
      root,
      fx,
      () => youRef.current,
      () => phoneRef.current,
    );
    bubbles.current = b;
    const d = new Director(root, fx, plans, {
      you: () => youRef.current,
      setTurn,
      setAward,
      onPayout: (game, payments) =>
        setPayouts((now) => [...now.filter((p) => p.game !== game), { game, payments }]),
      potOf,
      handName: shownNames,
      offset: () => offsetRef.current,
    });
    director.current = d;
    const resize = () => b.replaceAll();
    addEventListener("resize", resize);
    // Again once the desktop table has made room for a panel, or back.
    const moved = (e: TransitionEvent) => {
      if ((e.target as HTMLElement).id === "stage") b.replaceAll();
    };
    root.addEventListener("transitionend", moved);
    return () => {
      removeEventListener("resize", resize);
      root.removeEventListener("transitionend", moved);
      d.destroy();
      director.current = null;
      b.destroy();
      bubbles.current = null;
    };
  }, [ready, plans]);

  const view = data?.view ?? null;
  // Once React has drawn an update: its moments play.
  useLayoutEffect(() => {
    void view;
    director.current?.play();
  }, [view]);

  const you = data?.you ?? null;
  const hand = view?.hand ?? null;
  // A hunt is recorded once for the table. Each screen opts in separately, per deal.
  const [revealedRabbit, setRevealedRabbit] = useState<string | null>(null);
  const rabbitKey = JSON.stringify([view?.id, hand?.number, you]);
  const hideRabbit = !!hand?.rabbit && revealedRabbit !== rabbitKey;
  // There's a hunt to be had: nobody's asked yet, or someone has and you haven't looked.
  const canHunt = !!hand && !replay && !view?.picker && (hand.canRabbit || hideRabbit);
  const hunt = useCallback(() => {
    if (!hand || !canHunt) return;
    setRevealedRabbit(rabbitKey);
    if (!hand.rabbit) send({ type: "rabbit", hand: hand.number });
  }, [hand, canHunt, rabbitKey, send]);
  // R hunts. Between hands only, so it's never the R that raises.
  useEffect(() => {
    if (!canHunt) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key.toLowerCase() !== "r" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (awayRef.current || overlayRef.current || t?.isContentEditable) return;
      if (t?.matches?.("input:not([type=range]),textarea,select") || t?.closest?.("dialog[open]"))
        return;
      e.preventDefault();
      hunt();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [canHunt, hunt]);
  const displayLog = useMemo(() => {
    const log = data?.log ?? [];
    if (!hideRabbit) return log;
    const start = log.findLastIndex(({ event }) => event.type === "hand-start");
    return log.filter(({ event }, i) => i < start || event.type !== "rabbit");
  }, [data?.log, hideRabbit]);
  const allAwards = useMemo(() => results(hand, data?.log ?? []), [hand, data?.log]);
  const awards = allAwards.filter((a) => a.step === (awardStep ?? allAwards[0]?.step));
  const live = hand && hand.phase !== "done" ? hand : null;
  const options = live?.options?.kind === "bet" ? live.options : null;
  const drawOptions = live?.options?.kind === "draw" ? live.options : null;
  // Stud's low card: bring it in or complete (the limit control's two buttons).
  const bringIn = live?.options?.kind === "bring-in" ? live.options : null;
  const flipping = live?.options?.kind === "flip";
  const myTurn = !!(options || drawOptions || bringIn || flipping) && live?.toAct === you;
  // The control comes up when the table shows your turn.
  const upNow = myTurn && turn === you;
  // An arena: a practice table of the types you picked, with panels of its own (../training/arena).
  const showArena = useCallback((on: boolean) => setPanel(on ? "arena" : null), []);
  const arena = useArena({
    id,
    data,
    phone,
    upNow,
    connection,
    shown: panel === "arena",
    show: showArena,
    command,
  });
  arenaRef.current = arena !== null;
  const ask = live?.runTwice ?? null;
  // A replay asks nothing: it only shows what happened.
  const asked = !replay && !!ask && !!you && ask.asked.includes(you);
  // Before the cards: may you straddle? And before a hand that isn't the main game: sit it out?
  const straddleOffer =
    !replay && live?.phase === "straddle" && live.straddle?.player === you ? live.straddle : null;
  const sitOut =
    !replay && view?.sitOut && you && view.sitOut.asked.includes(you) ? view.sitOut : null;

  // Your draw: the cards marked to throw away, cleared whenever the draw moves on.
  const [marked, setMarked] = useState<Card[]>([]);
  // How everyone's playing, worked out only while someone's looking.
  const looking =
    overlay?.kind === "player" || (overlay?.kind === "dlg" && overlay.dlg.t === "stack");
  const events = useMemo(
    () => (looking ? (data?.log ?? []).map((e) => e.event) : null),
    [looking, data?.log],
  );
  const stats = useMemo(() => (events ? statsOf(events) : {}), [events]);
  const drawKey = drawOptions ? `${live?.number}:${live?.street}:${drawOptions.pendingFaceUp}` : "";
  useEffect(() => {
    void drawKey;
    setMarked([]);
  }, [drawKey]);
  const mySeat = view?.seats.find((s) => s?.player === you) ?? null;

  const flipClock = live?.phase === "flip";
  const sec = useTurnClock(
    rootRef,
    turn,
    you,
    view?.deadline ?? null,
    data?.offset ?? 0,
    flipClock
      ? FLIP_SECONDS
      : view?.banking && view.banking === turn
        ? (view.seats.find((s) => s?.player === turn)?.timeBank ?? 0) / 1000
        : (view?.turnSeconds ?? view?.settings.turnSeconds ?? 30),
    flipClock ? TUNE.destino.hurry : TUNE.clock.hurry,
  );

  // Re-place the bubbles whenever the table changes shape.
  // biome-ignore lint/correctness/useExhaustiveDependencies: these are what move the seats.
  useEffect(() => {
    bubbles.current?.replaceAll();
    const t = setTimeout(() => bubbles.current?.replaceAll(), 320);
    return () => clearTimeout(t);
  }, [panel, overlay, upNow, view, phone, away]);

  // The unread count bumps as it goes up.
  useEffect(() => {
    if (unread) bumpEl(rootRef.current?.querySelector("#unread") ?? null, 1.35, 240);
  }, [unread]);

  // Your turn's note goes with your turn.
  useEffect(() => {
    if (!upNow) setNote(null);
  }, [upNow]);

  // Dealer's choice: when the pick is yours, ask.
  useEffect(() => {
    if (view?.picker && view.picker === you) setOverlay({ kind: "dlg", dlg: { t: "pick" } });
    else {
      const o = overlayRef.current;
      if (o?.kind === "dlg" && o.dlg.t === "pick") setOverlay(null);
    }
  }, [view?.picker, you]);

  // Act ahead: cleared when the hand or the betting round changes; acts when your turn comes.
  const roundKey = live ? `${live.number}:${live.street}` : "";
  useEffect(() => {
    void roundKey;
    setAhead(null);
  }, [roundKey]);
  useEffect(() => {
    if (!myTurn || !options || !ahead) return;
    const action = aheadAction(ahead, options);
    setAhead(null);
    if (action) send({ type: "act", action });
  }, [myTurn, options, ahead, send]);

  // ---- settings: saved to your profile, and the table changes at once ----
  const changeSettings = useCallback(
    (changes: Partial<PlayerSettings>) => {
      if (!me) return;
      const next: Me = { ...me, settings: { ...me.settings, ...changes } };
      setMe(next);
      put<Me>("/api/me", { settings: next.settings })
        .then((saved) => setMe(saved))
        .catch((e: Error) => {
          setMe(me);
          say(e.message);
        });
    },
    [me, setMe, say],
  );

  const open = (kind: Panel) => {
    play("ui");
    if (kind === "chat") setUnread(0);
    setPanel((p) => (p === kind ? null : kind));
  };
  const closePanel = () => setPanel(null);
  const closeOverlay = () => setOverlay(null);

  // Escape closes what's on top: a menu or dialog first, then the panel (2G).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (awayRef.current) return;
      const t = e.target as HTMLElement | null;
      if (
        e.key === "/" &&
        !phoneRef.current &&
        !overlayRef.current &&
        !e.repeat &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.isComposing &&
        !t?.isContentEditable &&
        !t?.matches?.("input,textarea,select")
      ) {
        e.preventDefault();
        setUnread(0);
        setPanel("chat");
        requestAnimationFrame(() =>
          rootRef.current?.querySelector<HTMLInputElement>("#sayin")?.focus(),
        );
        return;
      }
      if (e.key !== "Escape") return;
      if (t?.id === "amtin" || t?.closest?.("dialog[open]")) return;
      if (overlayRef.current) setOverlay(null);
      else if (panelRef.current) setPanel(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Stud lays out only the players, in two columns (3A); a watcher sees the oval.
  const studTable = gameKind(view?.hand?.game ?? view?.game) === "stud" && !!mySeat;
  const places = useMemo((): Place[] => {
    if (!view) return [];
    if (mySeat) {
      const taken = view.seats.flatMap((s, i) => (s ? [i] : []));
      if (studTable) return studPlacesFor(view.seats.length, taken, mySeat.seat, phone) as Place[];
      return placesFor(view.seats.length, mySeat.seat, phone, taken);
    }
    return placesFor(view.seats.length, 0, phone);
  }, [view, mySeat, phone, studTable]);

  // The bet control stays drawn between your turns (slid away), with the last decision on it.
  const rest = useRef(RESTING);
  const restLimit = useRef<{
    options: LimitOptions;
    round: NonNullable<TableView["hand"]>["limit"];
    key: string;
  } | null>(null);

  useEffect(() => {
    const syncVisibility = () =>
      rootRef.current?.toggleAttribute("data-hidden", document.hidden || away);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, [away]);

  const settings = me?.settings;
  const look = {
    "data-felt": settings?.felt ?? "midnight",
    "data-back": settings?.cardBack ?? "midnight",
    "data-suits": settings?.fourColour ? "four" : "two",
    "data-room": settings?.room ?? DEFAULT_PLAYER_SETTINGS.room,
  };

  if (!data || !view || !settings) {
    return (
      <div className="room" data-state="table" data-turn="none" {...look} ref={rootRef}>
        <div className="app">
          <header className="top">
            <Link
              className="ib back"
              to={practice ? "/practice" : "/"}
              aria-label={practice ? "Back to Practice" : "Back to Home"}
            >
              <BackIcon />
            </Link>
            <div className="title">
              <span className="nm">Loading the table…</span>
              <span className="sub">
                {connection === "reconnecting"
                  ? failures > 3
                    ? "Can’t reach this game. Still trying…"
                    : "Reconnecting…"
                  : "Connecting…"}
              </span>
            </div>
          </header>
        </div>
        <div className="fx" ref={fxRef} />
      </div>
    );
  }

  const bigBlind = view.settings.stakes.bigBlind;
  // The hand's own game (a bomb pot can be another game than the table's).
  const gameId = hand?.game ?? view.game;
  const game = GAME_TYPES[gameId];
  const kind = gameKind(gameId);
  const destino = destinoOn(view);
  const limit = game?.betting === "fixed-limit";
  const short = game?.short ?? (gameId ? gameId.toUpperCase() : "");
  const bomb = !!live?.modifiers.includes("bomb-pot");
  const drawStep = live
    ? game?.steps.find((st) => st.kind === "draw" && st.street === live.street)
    : undefined;
  const faceUpRule = drawStep?.kind === "draw" ? drawStep.faceUpSingle : undefined;
  const dealersChoice = view.settings.game.mode === "dealers-choice";
  const orbit = dealersChoice ? orbitBy(data.log) : null;
  const myHandSeat = hand?.seats.find((s) => s.id === you);
  const spot =
    options && myHandSeat
      ? spotFrom(
          options,
          myHandSeat.committed,
          view.settings.stakes.smallBlind,
          game?.betting === "pot-limit",
        )
      : null;
  const preflop = !!live && live.boards.every((b) => b.length === 0);
  const sizes =
    spot && live
      ? quickSizes(spot, preflop ? settings.preflopSizes : settings.postflopSizes, {
          preflop,
          // With a straddle out, 2.5× and 3× count from the largest straddle.
          bigBlind: effectiveBigBlind(bigBlind, live.straddles),
          potTotal: live.potTotal,
        })
      : [];
  if (spot && live) {
    rest.current = {
      spot,
      sizes,
      key: `${live.number}:${live.street}:${live.currentBet}:${myHandSeat?.committed}:${options?.toCall}`,
    };
  }
  const bar = rest.current;
  const host = you === view.host;
  // ¡Destino!'s papel picado hangs where the side-game strip goes.
  const tournament = view.tournament ?? null;
  // Side games: the host changes them, and anyone seated may look and ask.
  const sideOpens = !tournament && !replaying && !destino && !arena && (host || !!mySeat);
  const openSide = sideOpens ? () => setOverlay({ kind: "dlg", dlg: { t: "side" } }) : null;
  const sideWaiting = host ? (view.sideGameIdeas?.length ?? 0) : 0;
  const hasStrip =
    !!tournament || destinoOn(view) || view.strip.length > 0 || bombIn(view) !== null || sideOpens;
  const nameOf = (p: string) => (p === you ? "you" : firstName(data.players, p));
  const lineup = showOf(view, nameOf);
  const hasNext = lineup.rows.length > 0;
  // The rows above the table: the practice banner, the Next strip, the side-game strip.
  const topRows = phone ? 0 : (data.practice ? 1 : 0) + (hasNext ? 1 : 0) + (hasStrip ? 1 : 0);
  const sitting = view.buyIn ?? view.settings.buyIn;
  const room = mySeat?.rebuy ?? view.settings.buyIn;
  const requests = (host ? view.rebuyRequests.length : 0) + (phone ? sideWaiting : 0);
  // The lineup: the host's to change, and anyone seated may look and ask.
  const lineupOpens = !tournament && !replaying && !arena && (host || !!mySeat);
  const ideas = (view.proposals ?? []).map((p) => ({
    id: p.id,
    who: p.player === you ? "You" : firstName(data.players, p.player),
    mine: p.player === you,
    ...ideaText(p),
  }));
  // A vote you've still to answer, kept out of the way of your turn and of the short questions.
  const vote =
    view.roundVote &&
    mySeat &&
    you &&
    !mySeat.leaving &&
    !(you in view.roundVote.answers) &&
    !replaying &&
    !upNow &&
    !asked &&
    !straddleOffer &&
    !sitOut &&
    !destino
      ? view.roundVote
      : null;

  const tapSeat = (player: string, el: HTMLElement | null) =>
    arena && player !== you
      ? arena.open({ t: "player", player })
      : setOverlay({ kind: "player", who: player, anchor: el });

  const onAct = (action: Action) => {
    command({ type: "act", action }).catch((e: Error) => {
      say(e.message);
      setUnsent((n) => n + 1);
    });
  };

  const dlg = overlay?.kind === "dlg" ? overlay.dlg : null;
  const straddling = live?.phase === "straddle";
  const dataTurn = asked
    ? "rit"
    : turn === null
      ? "none"
      : turn === you && !straddling && !replaying
        ? "you"
        : "other";
  const dataAsk = straddleOffer
    ? "straddle"
    : sitOut && !destino
      ? "sit"
      : vote
        ? "round"
        : undefined;
  // ¡Destino!: the offer, the hand, or its winner (5A's phases).
  const destinoPhase = !destino
    ? undefined
    : view.sitOut?.optIn
      ? "offer"
      : hand?.phase === "done"
        ? "won"
        : "hand";
  // A draw game's turn row: "Your draw · keeping 7-4-2" (4A).
  const drawRound = drawRounds(game).find((r) => r.street === live?.street);
  const myCards = hand?.you?.cards ?? [];
  const drawNote =
    kind === "draw" && drawOptions && myTurn
      ? {
          text:
            marked.length === myCards.length
              ? "throwing all five"
              : marked.length
                ? `keeping ${lowName(myCards.filter((c) => !marked.includes(c)))}`
                : lowName(myCards),
          err: false,
        }
      : null;
  // The limit control's options: your betting options or your bring-in, kept between turns.
  const limitOptions: LimitOptions | null = bringIn ?? (limit ? options : null);
  if (limitOptions && live) {
    restLimit.current = {
      options: limitOptions,
      round: live.limit,
      key: `${live.number}:${live.street}:${live.currentBet}:${live.toAct}`,
    };
  }
  const face = live ? facing(data.log, live.number, nameOf) : { who: null, text: "" };
  const limitWhat =
    kind === "draw" && live && !face.who ? (
      <b>{live.street}</b>
    ) : face.who ? (
      <>
        <b>{face.who === you ? "You" : firstName(data.players, face.who)}</b> {face.text}
      </>
    ) : live?.opener?.player === you && live.opener.reason === "bring-in" ? (
      <>
        Low card · <b>you bring it in</b>
      </>
    ) : live?.opener?.player === you ? (
      <>
        You act first · <b>{live.opener.showing.toLowerCase()} showing</b>
      </>
    ) : (
      "Checked to you"
    );

  const needed = you !== null && (turn === you || view.picker === you || asked || !!straddleOffer);
  const doing =
    connection === "reconnecting"
      ? "Reconnecting…"
      : needed
        ? view.picker === you
          ? "Your pick"
          : `Your turn${sec === null ? "" : ` · ${sec}s`}`
        : turn
          ? `${firstName(data.players, turn)} to act`
          : titleOf(view.name, view.settings);

  const bountyName = (id: string) => firstName(data.players, id);
  const alert = bountyAlert(view, bountyName);
  const tableDetails = (
    <>
      {arena
        ? !phone && <ArenaBanner score={arena.score} />
        : data.practice && <PracticeBanner info={data.practice} phone={phone} />}
      <NextStrip show={lineup} canOpen={lineupOpens} onOpen={() => open("lineup")} />
      {tournament && <BlindClock t={tournament} offset={data.offset} />}
      {!destino && <Strip view={view} alert={alert} waiting={sideWaiting} onOpen={openSide} />}
    </>
  );
  const status =
    connection === "reconnecting"
      ? "Reconnecting…"
      : view.paused
        ? live
          ? "Pausing after this hand"
          : "Paused"
        : null;
  const gameTitle = destino ? "¡Destino!" : bomb ? `${short} bomb pot` : short;
  const stakesTitle = titleStakes(view, gameId, destino);
  // On the phone the nit game has its own pill (NitBanner): the chip is for another, if there is one.
  const nitOn = view.strip.some((game) => game.id === "nit");
  const others = view.strip.filter((game) => game.id !== "nit");
  const featured = others[0];
  const phoneTitle =
    status ??
    ((view.strip.length || tournament || openSide) && !destino ? (
      <>
        {gameTitle} <small>{stakesTitle}</small>
      </>
    ) : (
      `${gameTitle} ${stakesTitle}`.trim()
    ));

  const feed = (
    <HandFeed
      key={view.handNumber}
      log={displayLog}
      names={{ you, players: data.players }}
      liveHand={live?.number ?? null}
      youToAct={myTurn}
      phone={phone}
    />
  );

  const feedbackButton = (
    <button
      type="button"
      className={phone ? "ib feedback-shortcut" : "feedback-corner"}
      aria-label="Report feedback"
      aria-haspopup="dialog"
      title="Report feedback"
      onClick={() => feedbackDialog.current?.showModal()}
    >
      <FeedbackIcon />
      {!phone && "Feedback"}
    </button>
  );

  const chatButton = (
    <button
      type="button"
      className="ib"
      aria-label={unread ? `Chat, ${unread} unread` : "Chat"}
      aria-keyshortcuts={phone ? undefined : "/"}
      title={phone ? "Chat" : "Chat (/)"}
      aria-pressed={panel === "chat"}
      onClick={() => open("chat")}
    >
      <ChatIcon />
      {unread ? (
        <span className="badge" id="unread">
          {unread}
        </span>
      ) : null}
    </button>
  );

  // Who's in, joining and leaving are in the panel it opens.
  const openVoice = () => setOverlay({ kind: "dlg", dlg: { t: "voice" } });
  const voiceButton = practice ? null : (
    <VoiceControl voice={voice} phone={phone} open={dlg?.t === "voice"} onOpen={openVoice} />
  );

  return (
    <PlansContext.Provider value={plans}>
      <VoiceSeats.Provider value={voiceSeats}>
        {away &&
          createPortal(
            <VoiceBar
              voice={voice}
              to={`/g/${encodeURIComponent(id)}`}
              doing={doing}
              urgent={needed}
              toast={toast}
            />,
            document.body,
          )}
        <div
          className="room"
          data-state={overlay?.kind ?? "table"}
          data-away={away || undefined}
          data-panel={panel === "sizes" ? "settings" : (panel ?? undefined)}
          data-turn={dataTurn}
          data-ask={dataAsk}
          data-game={destino ? "destino" : kind === "board" ? undefined : kind}
          data-destino={destino ? "on" : undefined}
          data-phase={destinoPhase}
          {...look}
          ref={rootRef}
        >
          <div className="app">
            <header className="top">
              {replay ? (
                <button
                  type="button"
                  className="ib back"
                  aria-label="Close the replay"
                  onClick={replay.onClose}
                >
                  <CloseIcon />
                </button>
              ) : (
                <Link
                  className="ib back"
                  to={arena ? "/training/arena" : practice ? "/practice" : "/"}
                  aria-label={
                    arena
                      ? "Your session, and the way out"
                      : practice
                        ? "Back to Practice"
                        : "Back to Home"
                  }
                  onClick={(e) => {
                    // An arena adds the session up before you go.
                    if (!arena || e.metaKey || e.ctrlKey) return;
                    e.preventDefault();
                    arena.open({ t: "session" });
                  }}
                >
                  <BackIcon />
                </Link>
              )}
              <button
                type="button"
                className="title"
                aria-label="Game info"
                aria-pressed={panel === "info"}
                onClick={() => open("info")}
              >
                <span className="nm">
                  <span className="gn">
                    {phone ? phoneTitle : titleOf(view.name, view.settings)}
                  </span>{" "}
                  <InfoIcon />
                  {phone && tournament ? (
                    <span className="compact-games">
                      <BlindClock t={tournament} offset={data.offset} compact />
                    </span>
                  ) : phone && hasNext ? (
                    <span className="info-dot" />
                  ) : null}
                  {!phone && practice ? <span className="tag">Practice</span> : null}
                  {requests ? <span className="req">{requests}</span> : null}
                </span>
                {!phone && (
                  <span className="sub">
                    {status ?? (
                      <>
                        {[
                          gameTitle,
                          stakesTitle,
                          view.handNumber ? `hand ${view.handNumber}` : "not started",
                          destino ? "winner takes all" : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                        {dealersChoice ? (
                          <>
                            {" · "}
                            <span className="long">dealer’s choice, </span>
                            {view.picker
                              ? `${view.picker === you ? "your" : `${firstName(data.players, view.picker)}’s`} pick`
                              : orbit
                                ? `${orbit === you ? "your" : `${firstName(data.players, orbit)}’s`} orbit`
                                : "first pick"}
                          </>
                        ) : null}
                        <span className="long">
                          {" · hosted by "}
                          {host ? "you" : firstName(data.players, view.host)}
                        </span>
                      </>
                    )}
                  </span>
                )}
              </button>
              {phone && !tournament && !destino && (featured || (openSide && !nitOn)) ? (
                <button
                  type="button"
                  className="compact-games"
                  aria-label="Side games"
                  disabled={!openSide}
                  onClick={() => openSide?.()}
                >
                  {alert ? (
                    <BountyAlert alert={alert} compact />
                  ) : featured ? (
                    <SideChip game={featured} compact />
                  ) : (
                    <span className="side-chip none">Side games</span>
                  )}
                  {others.length > 1 ? (
                    <small className="more-games">+{others.length - 1}</small>
                  ) : null}
                </button>
              ) : null}
              {phone && arena?.score}
              {phone && feed}
              <div className="tools" hidden={replaying}>
                {lineupOpens ? (
                  <button
                    type="button"
                    className="ib"
                    aria-label={host && ideas.length ? `Lineup, ${ideas.length} waiting` : "Lineup"}
                    aria-pressed={panel === "lineup"}
                    onClick={() => open("lineup")}
                  >
                    <LineupIcon />
                    {host && ideas.length ? <span className="badge">{ideas.length}</span> : null}
                  </button>
                ) : null}
                {!phone && voiceButton}
                {!phone && chatButton}
                <button
                  type="button"
                  className="ib"
                  aria-label="Hand and game log"
                  title="This hand · Game log"
                  aria-pressed={panel === "log"}
                  onClick={() => open("log")}
                >
                  <LogIcon />
                </button>
                <button
                  type="button"
                  className="ib"
                  aria-label="Your settings"
                  aria-pressed={panel === "settings"}
                  onClick={() => open("settings")}
                >
                  <SettingsIcon />
                </button>
              </div>
            </header>

            <div
              className="main"
              style={
                topRows > 1
                  ? { gridTemplateRows: `${"auto ".repeat(topRows)}minmax(0,1fr)` }
                  : undefined
              }
            >
              {!phone && tableDetails}
              {phone && !destino && <NitBanner view={view} onOpen={openSide} />}
              {host && !replaying && view.status === "open" ? (
                <RebuyCard
                  requests={view.rebuyRequests}
                  name={(p) => (p === you ? "You" : firstName(data.players, p))}
                  players={data.players}
                  onAnswer={(player, yes) =>
                    send({ type: yes ? "approve-rebuy" : "deny-rebuy", player })
                  }
                />
              ) : null}
              {destino && !phone && <Picado phone={phone} />}
              {!phone && feed}
              <main className="stage" id="stage">
                {destino ? (
                  <DestinoStage
                    view={view}
                    you={you}
                    players={data.players}
                    offset={data.offset}
                    acting={turn}
                    onFlip={() => onAct({ type: "flip" })}
                  />
                ) : (
                  <TableSpace phone={phone}>
                    {payouts.length ? (
                      <PayoutBanner payouts={payouts} players={data.players} name={bountyName} />
                    ) : view.picker ? (
                      <div className="payout notice picking" role="status">
                        <strong>
                          {view.picker === you
                            ? "Your pick"
                            : `${firstName(data.players, view.picker)} is picking`}
                        </strong>
                        <span>The next game, for an orbit</span>
                      </div>
                    ) : notice ? (
                      <NoticeBanner key={notice.title} notice={notice} />
                    ) : null}
                    <Felt
                      awards={view.picker ? [] : awards}
                      view={
                        view.picker
                          ? // The last hand's done with: it was on screen for its full time.
                            { ...view, hand: null }
                          : hideRabbit && hand
                            ? { ...view, hand: { ...hand, rabbit: undefined, canRabbit: true } }
                            : view
                      }
                      you={you}
                      players={arena?.players ?? data.players}
                      places={places}
                      acting={turn}
                      // Nobody's waiting at an arena: the clock says so only near its end.
                      sec={arena && sec !== null && sec > 60 ? null : sec}
                      note={upNow ? (drawNote ?? note) : null}
                      pot={potOf(view)}
                      onSeat={(p) => {
                        const el =
                          rootRef.current?.querySelector<HTMLElement>(
                            `.seat[data-p="${CSS.escape(p)}"]`,
                          ) ?? null;
                        tapSeat(p, el);
                      }}
                      onEmpty={(seat) => setOverlay({ kind: "dlg", dlg: { t: "sit", seat } })}
                      onRabbit={hunt}
                      onMine={() => setOverlay({ kind: "dlg", dlg: { t: "mine" } })}
                      marked={marked}
                      skipping={skippingHand(data.log, live?.number ?? null)}
                      onCard={
                        drawOptions && myTurn && !drawOptions.pendingFaceUp
                          ? (c) =>
                              setMarked((m) => {
                                const next = toggleMark(
                                  m,
                                  c,
                                  hand?.you?.cards ?? [],
                                  drawOptions.maxDiscard,
                                );
                                // 4A: a light tick, up when marked, down when not.
                                if (next !== m) play("mark", 0, next.includes(c) ? 1 : 0.8);
                                return next;
                              })
                          : undefined
                      }
                      turnLabel={drawOptions && kind === "draw" ? "Your draw" : undefined}
                    />
                  </TableSpace>
                )}
                {arena?.corner}
                {phone && !replaying && !arena && (
                  <div className="chat-anchor">
                    {voiceButton}
                    {chatButton}
                    {feedbackButton}
                  </div>
                )}
                {!phone && !replaying && feedbackButton}
                <div className="dock">
                  {destino ? (
                    <DestinoDock
                      view={view}
                      you={you}
                      players={data.players}
                      offset={data.offset}
                      acting={turn}
                      sec={sec}
                      onAnswer={(inn) => send({ type: "sit-this-out", out: !inn })}
                      onFlip={() => onAct({ type: "flip" })}
                    />
                  ) : replaying ? null : drawOptions && myTurn && myHandSeat ? (
                    <DrawBar
                      key={drawKey}
                      options={drawOptions}
                      marked={marked}
                      faceUpSingle={!!faceUpRule}
                      afterReject={faceUpRule?.afterReject ?? null}
                      title={
                        kind === "draw" && drawRound?.draw
                          ? `Draw ${drawRound.draw} of ${drawRounds(game).filter((r) => r.draw).length}`
                          : undefined
                      }
                      onClear={() => setMarked([])}
                      onAct={onAct}
                    />
                  ) : mySeat && (limit || bringIn) && restLimit.current ? (
                    <LimitControl
                      key={`${restLimit.current.key}:${unsent}`}
                      options={restLimit.current.options}
                      round={restLimit.current.round}
                      what={limitWhat}
                      primary={kind === "draw" ? "call" : "raise"}
                      active={upNow && !away && !!limitOptions}
                      onAct={onAct}
                    />
                  ) : mySeat ? (
                    // Watching, there's no bet control: the bar is only who's acting.
                    <BetControl
                      key={`${bar.key}:${unsent}`}
                      spot={bar.spot}
                      sizes={bar.sizes}
                      onSettings={() => open("sizes")}
                      step={settings.stepBigBlinds * bigBlind}
                      active={upNow && !away && !!spot}
                      onNote={setNote}
                      onAct={onAct}
                    />
                  ) : null}
                  <SitOutBar
                    ask={
                      sitOut && !destino
                        ? {
                            what: nextText(view, sitOut.next),
                            deadline: sitOut.deadline,
                            out: you ? sitOut.answers[you] === true : false,
                            orbit: sitOut.orbit,
                          }
                        : null
                    }
                    offset={data.offset}
                    onAnswer={(out) => send({ type: "sit-this-out", out })}
                  />
                  <RoundVoteBar
                    view={view}
                    vote={vote}
                    gameName={SIDE_GAMES[view.roundVote?.game ?? ""]?.name ?? ""}
                    who={vote ? firstName(data.players, vote.by) : ""}
                    offset={data.offset}
                    onAnswer={(yes) => send({ type: "round-vote", yes })}
                  />
                  <StraddleBar
                    offer={
                      straddleOffer
                        ? {
                            amount: straddleOffer.amount,
                            level: (live?.straddles.length ?? 0) + 1,
                            deadline: straddleOffer.deadline,
                          }
                        : null
                    }
                    offset={data.offset}
                    onAnswer={(yes) => send({ type: "straddle", yes })}
                  />
                  <RunTwiceBar
                    ask={ask}
                    you={you}
                    players={data.players}
                    offset={data.offset}
                    onAnswer={(yes) => send({ type: "run-twice", yes })}
                  />
                  {replay ? (
                    replay.bar
                  ) : destino ? null : (
                    <WaitBar
                      view={view}
                      you={you}
                      players={arena?.players ?? data.players}
                      offset={data.offset}
                      ahead={ahead}
                      setAhead={setAhead}
                      onShow={(cards) => send({ type: "show", ...(cards ? { cards } : {}) })}
                      onSitIn={() => send({ type: "sit-in" })}
                      onRebuy={() => setOverlay({ kind: "dlg", dlg: { t: "rebuy" } })}
                      onStart={() => send({ type: "start" })}
                      onPick={() => setOverlay({ kind: "dlg", dlg: { t: "pick" } })}
                    />
                  )}
                </div>
              </main>
            </div>
          </div>

          <div className="scrim" id="scrim" onClick={closePanel} aria-hidden="true" />
          <div
            className="scrim over"
            // A stray tap doesn't put your pick away: everyone's waiting on it.
            onClick={() => {
              if (dlg?.t !== "pick") closeOverlay();
            }}
            aria-hidden="true"
          />

          <ChatSheet
            phone={phone}
            open={panel === "chat"}
            chat={data.chat}
            log={displayLog}
            you={you}
            players={data.players}
            onReact={(seq, emoji, on) => {
              if (!sendRaw({ t: "chat-react", seq, emoji, on }))
                say("Reconnecting… try again in a moment.");
            }}
            onSay={(text, replyTo) => {
              const ok = sayChat(text, replyTo);
              if (!ok) say("Reconnecting… try again in a moment.");
              // The sheet stays open, so you can send several in a row (Hunter, Dec 20).
              return ok;
            }}
            onClose={closePanel}
          />
          <LogSheet
            view={view}
            key={panel === "log" ? "open" : "closed"}
            open={panel === "log"}
            log={displayLog}
            mine={data.mine}
            you={you}
            players={data.players}
            liveHand={live ? live.number : null}
            youToAct={myTurn}
            onWatch={practice ? undefined : setWatching}
            onClose={closePanel}
          />
          {watching !== null && <ReplayModal gameId={id} hand={watching} onClose={closeWatching} />}
          <SettingsSheet
            sizesOnly={panel === "sizes"}
            settings={settings}
            bigBlind={bigBlind}
            onChange={changeSettings}
            onClose={closePanel}
          />
          {lineupOpens ? (
            <LineupSheet
              // A new host starts from the list, not halfway through asking.
              key={host ? "host" : "asking"}
              show={lineup}
              host={host}
              hostName={firstName(data.players, view.host)}
              ideas={ideas}
              onIdea={(idea, yes) =>
                send({ type: yes ? "approve-proposal" : "deny-proposal", id: idea })
              }
              onWithdraw={() => send({ type: "withdraw-proposal" })}
              games={Object.values(GAME_TYPES)}
              bombGames={Object.values(GAME_TYPES).filter((g) =>
                g.steps.some((st) => st.kind === "deal-board"),
              )}
              mainChoice={view.lineup.main}
              bigBlind={bigBlind}
              bombAnte={view.settings.bombPot.ante}
              stakesLine={stakesLine(view)}
              onAdd={(spec, replace) => {
                const cmd = commandFor(spec, view, replace);
                send(!host && cmd.type === "lineup-add" ? { ...cmd, type: "propose" } : cmd);
              }}
              onMove={(entry, to) => send({ type: "lineup-move", id: entry, to })}
              onRemove={(entry) => send({ type: "lineup-remove", id: entry })}
              onRemoveRepeat={(index) =>
                send({ type: "settings", settings: withoutRepeat(view, Number(index)) })
              }
              onMain={(game, ante) =>
                send({ type: "main-game", game, ...(ante === undefined ? {} : { bombAnte: ante }) })
              }
              onClose={closePanel}
            />
          ) : null}
          <InfoSheet
            onLineup={() => open("lineup")}
            onSideGames={openSide ?? undefined}
            feedback={
              <NoteButton
                dialogRef={feedbackDialog}
                gameId={practice ? undefined : id}
                onSaved={() => {
                  if (panel === "info") closePanel();
                  say("Note saved.");
                }}
              />
            }
            beaconGame={!practice && panel === "info" ? id : undefined}
            details={phone ? tableDetails : null}
            offset={data.offset}
            view={view}
            you={you}
            players={data.players}
            orbitBy={orbit}
            onCommand={send}
            onClose={closePanel}
          />

          {arena?.panel}

          {overlay?.kind === "player" ? (
            <PlayerMenu
              who={overlay.who}
              player={data.players[overlay.who]}
              stack={view.seats.find((s) => s?.player === overlay.who)?.stack ?? null}
              stats={stats[overlay.who]}
              muted={settings.muted.includes(overlay.who)}
              anchor={overlay.anchor}
              phone={phone}
              voiceMuted={
                voice.status === "in" && voiceSeats.has(overlay.who)
                  ? voice.silenced.has(overlay.who)
                  : null
              }
              onVoiceMute={() => voice.silence(overlay.who)}
              onThrow={(kind) => {
                send({ type: "react", to: overlay.who, kind });
                closeOverlay();
              }}
              onMute={() =>
                changeSettings({
                  muted: settings.muted.includes(overlay.who)
                    ? settings.muted.filter((m) => m !== overlay.who)
                    : [...settings.muted, overlay.who],
                })
              }
              onClose={closeOverlay}
            />
          ) : null}

          {dlg?.t === "voice" ? (
            <VoicePanel voice={voice} you={you} phone={phone} onClose={closeOverlay} />
          ) : null}
          {dlg?.t === "side" && !tournament ? (
            <SideGamesDialog
              view={view}
              you={you}
              hostName={firstName(data.players, view.host)}
              name={(p) => (p === you ? "You" : firstName(data.players, p))}
              onCommand={send}
              onClose={closeOverlay}
            />
          ) : null}
          {dlg?.t === "mine" && you ? (
            <MyMenu
              view={view}
              you={you}
              player={data.players[you]}
              stats={stats[you]}
              onCommand={(cmd) => {
                send(cmd);
                closeOverlay();
              }}
              onRebuy={() => setOverlay({ kind: "dlg", dlg: { t: "rebuy" } })}
              onStack={() => setOverlay({ kind: "dlg", dlg: { t: "stack" } })}
              onVoice={practice ? null : openVoice}
              onClose={closeOverlay}
            />
          ) : null}
          {dlg?.t === "stack" && you && mySeat ? (
            <StackDialog
              stats={stats[you]}
              points={stackHistory(events ?? [], you)}
              now={mySeat.stack}
              onClose={closeOverlay}
            />
          ) : null}
          {dlg?.t === "sit" && tournament ? (
            <EnterDialog
              t={tournament}
              seat={dlg.seat}
              onSubmit={() => {
                command({
                  type: "sit",
                  seat: dlg.seat,
                  buyIn: tournament.startingStack,
                  entry: tournament.entry,
                })
                  .then(closeOverlay)
                  .catch((e: Error) => say(e.message));
              }}
              onClose={closeOverlay}
            />
          ) : dlg?.t === "sit" ? (
            <AmountDialog
              title={`Sit down in seat ${dlg.seat + 1}`}
              verb="Sit down with"
              min={sitting.min}
              max={sitting.max}
              start={view.settings.buyIn.max}
              most={sitting.max > view.settings.buyIn.max ? "Match the biggest stack" : undefined}
              onSubmit={(buyIn) => {
                command({ type: "sit", seat: dlg.seat, buyIn })
                  .then(closeOverlay)
                  .catch((e: Error) => say(e.message));
              }}
              onClose={closeOverlay}
            />
          ) : null}
          {dlg?.t === "rebuy" ? (
            <AmountDialog
              title="Rebuy"
              verb={host || mySeat?.canSelfRebuy ? "Rebuy" : "Ask to rebuy"}
              min={room.min}
              max={room.max}
              start={Math.min(room.max, view.settings.buyIn.max)}
              most={room.max > view.settings.buyIn.max ? "Match the biggest stack" : undefined}
              note={
                host || mySeat?.canSelfRebuy
                  ? undefined
                  : `${firstName(data.players, view.host)} approves top-ups`
              }
              onSubmit={(amount) => {
                command({ type: "rebuy", amount })
                  .then(closeOverlay)
                  .catch((e: Error) => say(e.message));
              }}
              onClose={closeOverlay}
            />
          ) : null}
          {dlg?.t === "pick" ? (
            <PickDialog
              view={view}
              offset={data.offset}
              onPick={(g) => {
                command({ type: "pick-game", game: g })
                  .then(closeOverlay)
                  .catch((e: Error) => say(e.message));
              }}
              onClose={closeOverlay}
            />
          ) : null}

          <div className="fx" id="fx" aria-live="polite" ref={fxRef} />
          {toast ? (
            <div className="toast" role="status">
              {toast}
            </div>
          ) : null}
        </div>
      </VoiceSeats.Provider>
    </PlansContext.Provider>
  );
}
