/**
 * A game's table, at its permanent link /g/:id: 1C (the agreed feel and finish) on 2G's layout, on
 * the table's live socket. Phone first: the title row with chat / log / settings, the side-game
 * strip, the table with your cards on your seat, and under it the dock: the bet control, which
 * springs up on your turn, over the bar that says who's acting. On desktop the table fills the
 * screen, the bet control a bar under your seat, and chat, the log, settings and the game's info a
 * right panel the table shrinks to make room for. The panel stays open while you play: tapping a
 * player, throwing a reaction or acting opens their own small menus over it.
 *
 * Everything shown comes from the table's view (your own cards, nobody else's until shown), its
 * log, and your own private record of cards. Each update's moments (sound and motion) are worked
 * out from the update itself (moments.ts) and played by the director (director.ts).
 */
import type { Action, Card, LogEvent, TableView } from "@home-game/dealer";
import { GAME_TYPES, SIDE_GAMES } from "@home-game/dealer";
import type { ClientCommand, LogEntry, Me, PlayerSettings } from "@home-game/protocol";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { put } from "../api";
import { useMe } from "../me";
import { dollars, stakes } from "../money";
import "../styles/table-2g.css";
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
import { Bubbles } from "./bubbles";
import { CountPlans, PlansContext } from "./count";
import { bumpEl, Director } from "./director";
import { toggleMark } from "./draw";
import { DrawBar } from "./draw-bar";
import { Felt } from "./felt";
import { BackIcon, ChatIcon, InfoIcon, LineupIcon, LogIcon, SettingsIcon } from "./icons";
import { placesFor } from "./layout";
import { LineupSheet, NextStrip } from "./lineup";
import { commandFor, nextText, showOf, stakesLine, withoutRepeat } from "./lineup-model";
import { firstName, shownNames } from "./log-view";
import { AmountDialog, MyMenu, PickDialog, PlayerMenu } from "./menus";
import { PracticeBanner } from "./practice-banner";
import { REACTION_EMOJI } from "./reactions";
import { RunTwiceBar } from "./run-twice";
import { ChatSheet, InfoSheet, LogSheet, SettingsSheet } from "./sheets";
import { configureSound, play, unlockOnFirstTap } from "./sound";
import { useTurnClock } from "./turn-clock";
import { type TableData, useTable } from "./use-table";
import { WaitBar } from "./wait-bar";

type Panel = "chat" | "log" | "settings" | "info" | "lineup";
type Dlg = { t: "sit"; seat: number } | { t: "rebuy" } | { t: "mine" } | { t: "pick" };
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

/** Who said they're sitting this hand out ("Sit this one out?"): each player's last answer. */
function skippingHand(log: LogEntry[], hand: number | null): string[] {
  if (hand === null) return [];
  const out = new Map<string, boolean>();
  for (const { event: e } of log)
    if (e.type === "sit-this-out" && e.hand === hand) out.set(e.player, e.out);
  return [...out].flatMap(([p, o]) => (o ? [p] : []));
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

function Strip({ view }: { view: TableView }) {
  const items = view.strip.map((s) => {
    const game = SIDE_GAMES[s.id];
    const name = game?.name ?? s.id;
    const icon = s.icon !== name ? `${s.icon} ` : "";
    const [lbl, rest] = s.text.startsWith(name)
      ? [icon ? name : `${name}:`, s.text.slice(name.length).trim()]
      : [`${name}:`, s.text];
    return (
      <span key={s.id} data-id={s.id}>
        {icon}
        <span className="lbl">{lbl}</span> <b>{rest}</b>
      </span>
    );
  });
  // A repeating bomb pot on its way (once it's due it's in the lineup, and the Next strip says so).
  const bomb = bombIn(view);
  if (bomb !== null) {
    items.push(
      <span key="bomb">
        💣 <span className="lbl">Bomb pot {bomb === 0 ? "" : "in"}</span>{" "}
        <b>{bomb === 0 ? "next hand" : `${bomb + 1} hands`}</b>
      </span>,
    );
  }
  if (!items.length) return null;
  return (
    <section className="strip" aria-label="Side games">
      {items}
    </section>
  );
}

/** `practice`: a practice table (/practice/:id): bots and demos, on its own socket. */
export function TablePage({ practice = false }: { practice?: boolean }) {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { me, setMe } = useMe();
  const phone = usePhone();
  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const bubbles = useRef<Bubbles | null>(null);
  const director = useRef<Director | null>(null);
  const plans = useMemo(() => new CountPlans(), []);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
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
  const onLog = useCallback((entries: LogEntry[], data: TableData) => {
    const s = settingsRef.current;
    const you = data.you;
    const name = (p: string) => (p === you ? "you" : firstName(data.players, p));
    setTimeout(() => {
      const b = bubbles.current;
      if (!b) return;
      for (const { event: e } of entries) {
        if (e.type === "reaction") {
          if (s && (!s.reactions || s.muted.includes(e.from))) continue;
          play("rat");
          b.throwAt(REACTION_EMOJI[e.kind], e.from, e.to, name(e.from));
        } else if (
          e.type === "side-game" &&
          e.player &&
          e.transfers.some((t) => t.to === e.player && t.amount > 0)
        ) {
          // A payout pops at the player it's about; the button feeding a bounty stays quiet.
          const g = SIDE_GAMES[e.game];
          b.bubble(e.player, `${g && g.icon !== g.name ? `${g.icon} ` : ""}${e.text}`, true);
        } else if (e.type === "rebuy-request" && you === data.view.host && e.player !== you) {
          b.bubble(e.player, `Asks to rebuy ${dollars(e.amount)}: ⓘ to approve`, true);
        }
      }
    }, 60);
  }, []);

  const onChat = useCallback((m: { username: string; text: string }, data: TableData) => {
    const mine = m.username === data.you;
    if (!mine && panelRef.current !== "chat") setUnread((n) => n + 1);
    play(mine ? "chatMine" : "chat");
    const s = settingsRef.current;
    if (s && !s.bubbles) return;
    setTimeout(() => bubbles.current?.bubble(m.username, m.text), 30);
  }, []);

  const {
    data,
    connection,
    failures,
    command,
    say: sayChat,
  } = useTable(
    id,
    {
      onUpdate,
      onLog,
      onChat,
      onError: say,
      onEnded: (gameId) => navigate(practice ? "/practice" : `/past/${gameId}`, { replace: true }),
    },
    practice,
  );

  const send = useCallback(
    (cmd: ClientCommand) => {
      command(cmd).catch((e: Error) => say(e.message));
    },
    [command, say],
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
  const live = hand && hand.phase !== "done" ? hand : null;
  const options = live?.options?.kind === "bet" ? live.options : null;
  const drawOptions = live?.options?.kind === "draw" ? live.options : null;
  const myTurn = !!(options || drawOptions) && live?.toAct === you;
  // The control comes up when the table shows your turn.
  const upNow = myTurn && turn === you;
  const ask = live?.runTwice ?? null;
  const asked = !!ask && !!you && ask.asked.includes(you);
  // Before the cards: may you straddle? And before a hand that isn't the main game: sit it out?
  const straddleOffer =
    live?.phase === "straddle" && live.straddle?.player === you ? live.straddle : null;
  const sitOut = view?.sitOut && you && view.sitOut.asked.includes(you) ? view.sitOut : null;

  // Your draw: the cards marked to throw away, cleared whenever the draw moves on.
  const [marked, setMarked] = useState<Card[]>([]);
  const drawKey = drawOptions ? `${live?.number}:${live?.street}:${drawOptions.pendingFaceUp}` : "";
  useEffect(() => {
    void drawKey;
    setMarked([]);
  }, [drawKey]);
  const mySeat = view?.seats.find((s) => s?.player === you) ?? null;

  const sec = useTurnClock(
    rootRef,
    turn,
    you,
    view?.deadline ?? null,
    data?.offset ?? 0,
    view?.settings.turnSeconds ?? 30,
  );

  // Re-place the bubbles whenever the table changes shape.
  // biome-ignore lint/correctness/useExhaustiveDependencies: these are what move the seats.
  useEffect(() => {
    bubbles.current?.replaceAll();
    const t = setTimeout(() => bubbles.current?.replaceAll(), 320);
    return () => clearTimeout(t);
  }, [panel, overlay, upNow, view, phone]);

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
      if (e.key !== "Escape") return;
      const t = e.target as HTMLElement | null;
      if (t?.id === "amtin") return;
      if (overlayRef.current) setOverlay(null);
      else if (panelRef.current) setPanel(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const places = useMemo(
    () => (view ? placesFor(view.seats.length, mySeat ? mySeat.seat : 0, phone) : []),
    [view, mySeat, phone],
  );

  // The bet control stays drawn between your turns (slid away), with the last decision on it.
  const rest = useRef(RESTING);

  const settings = me?.settings;
  const look = {
    "data-felt": settings?.felt ?? "midnight",
    "data-back": settings?.cardBack ?? "midnight",
    "data-suits": settings?.fourColour ? "four" : "two",
    "data-room": settings?.room ?? "midnight",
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
  const hasStrip = view.strip.length > 0 || bombIn(view) !== null;
  const nameOf = (p: string) => (p === you ? "you" : firstName(data.players, p));
  const lineup = showOf(view, nameOf);
  const hasNext = lineup.rows.length > 0;
  // The rows above the table: the practice banner, the Next strip, the side-game strip.
  const topRows = (data.practice ? 1 : 0) + (hasNext ? 1 : 0) + (hasStrip ? 1 : 0);
  const requests = host ? view.rebuyRequests.length : 0;

  const tapSeat = (player: string, el: HTMLElement | null) =>
    setOverlay({ kind: "player", who: player, anchor: el });

  const onAct = (action: Action) => {
    command({ type: "act", action }).catch((e: Error) => say(e.message));
  };

  const dlg = overlay?.kind === "dlg" ? overlay.dlg : null;
  const straddling = live?.phase === "straddle";
  const dataTurn = asked
    ? "rit"
    : turn === null
      ? "none"
      : turn === you && !straddling
        ? "you"
        : "other";
  const dataAsk = straddleOffer ? "straddle" : sitOut ? "sit" : undefined;

  return (
    <PlansContext.Provider value={plans}>
      <div
        className="room"
        data-state={overlay?.kind ?? "table"}
        data-panel={panel ?? undefined}
        data-turn={dataTurn}
        data-ask={dataAsk}
        {...look}
        ref={rootRef}
      >
        <div className="app">
          <header className="top">
            <Link
              className="ib back"
              to={practice ? "/practice" : "/"}
              aria-label={practice ? "Back to Practice" : "Back to Home"}
            >
              <BackIcon />
            </Link>
            <button
              type="button"
              className="title"
              aria-label="Game info"
              aria-pressed={panel === "info"}
              onClick={() => open("info")}
            >
              <span className="nm">
                <span className="gn">{view.name}</span> <InfoIcon />
                {practice ? <span className="tag">Practice</span> : null}
                {requests ? <span className="req">{requests}</span> : null}
              </span>
              <span className="sub">
                {connection === "reconnecting" ? (
                  "Reconnecting…"
                ) : (
                  <>
                    {[
                      bomb ? `${short} bomb pot` : short,
                      stakes(view.settings.stakes),
                      view.handNumber ? `hand ${view.handNumber}` : "not started",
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
            </button>
            <div className="tools">
              {host ? (
                <button
                  type="button"
                  className="ib"
                  aria-label="Lineup"
                  aria-pressed={panel === "lineup"}
                  onClick={() => open("lineup")}
                >
                  <LineupIcon />
                </button>
              ) : null}
              <button
                type="button"
                className="ib"
                aria-label={unread ? `Chat, ${unread} unread` : "Chat"}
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
              <button
                type="button"
                className="ib"
                aria-label="Game log"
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
            {data.practice ? <PracticeBanner info={data.practice} phone={phone} /> : null}
            <NextStrip show={lineup} host={host} onOpen={() => open("lineup")} />
            <Strip view={view} />
            <main className="stage" id="stage">
              <Felt
                view={view}
                you={you}
                players={data.players}
                places={places}
                acting={turn}
                sec={sec}
                note={upNow ? note : null}
                pot={potOf(view)}
                onSeat={(p) => {
                  const el =
                    rootRef.current?.querySelector<HTMLElement>(
                      `.seat[data-p="${CSS.escape(p)}"]`,
                    ) ?? null;
                  tapSeat(p, el);
                }}
                onEmpty={(seat) => setOverlay({ kind: "dlg", dlg: { t: "sit", seat } })}
                onMine={() => setOverlay({ kind: "dlg", dlg: { t: "mine" } })}
                marked={marked}
                skipping={skippingHand(data.log, live?.number ?? null)}
                onCard={
                  drawOptions && myTurn && !drawOptions.pendingFaceUp
                    ? (c) =>
                        setMarked((m) =>
                          toggleMark(m, c, hand?.you?.cards ?? [], drawOptions.maxDiscard),
                        )
                    : undefined
                }
              />
              <div className="dock">
                {drawOptions && myTurn && myHandSeat ? (
                  <DrawBar
                    key={drawKey}
                    options={drawOptions}
                    marked={marked}
                    faceUpSingle={!!faceUpRule}
                    afterReject={faceUpRule?.afterReject ?? null}
                    onClear={() => setMarked([])}
                    onAct={onAct}
                  />
                ) : mySeat ? (
                  // Watching, there's no bet control: the bar is only who's acting.
                  <BetControl
                    key={bar.key}
                    spot={bar.spot}
                    sizes={bar.sizes}
                    step={settings.stepBigBlinds * bigBlind}
                    active={upNow && !!spot}
                    onNote={setNote}
                    onAct={onAct}
                  />
                ) : null}
                <SitOutBar
                  ask={
                    sitOut
                      ? {
                          what: nextText(view, sitOut.next),
                          deadline: sitOut.deadline,
                          out: you ? sitOut.answers[you] === true : false,
                        }
                      : null
                  }
                  offset={data.offset}
                  onAnswer={(out) => send({ type: "sit-this-out", out })}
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
                <WaitBar
                  view={view}
                  you={you}
                  players={data.players}
                  offset={data.offset}
                  ahead={ahead}
                  setAhead={setAhead}
                  onShow={() => send({ type: "show" })}
                  onSitIn={() => send({ type: "sit-in" })}
                  onRebuy={() => setOverlay({ kind: "dlg", dlg: { t: "rebuy" } })}
                />
              </div>
            </main>
          </div>
        </div>

        <div className="scrim" id="scrim" onClick={closePanel} aria-hidden="true" />
        <div className="scrim over" onClick={closeOverlay} aria-hidden="true" />

        <ChatSheet
          open={panel === "chat"}
          chat={data.chat}
          log={data.log}
          you={you}
          players={data.players}
          onSay={(text) => {
            const ok = sayChat(text);
            if (!ok) say("Reconnecting… try again in a moment.");
            // On the phone the sheet closes, so your bubble shows at your seat (1C).
            else if (phoneRef.current) setPanel(null);
            return ok;
          }}
          onClose={closePanel}
        />
        <LogSheet
          open={panel === "log"}
          log={data.log}
          mine={data.mine}
          you={you}
          players={data.players}
          liveHand={live ? live.number : null}
          youToAct={myTurn}
          onClose={closePanel}
        />
        <SettingsSheet
          settings={settings}
          bigBlind={bigBlind}
          onChange={changeSettings}
          onClose={closePanel}
        />
        {host ? (
          <LineupSheet
            show={lineup}
            games={Object.values(GAME_TYPES)}
            bombGames={Object.values(GAME_TYPES).filter((g) =>
              g.steps.some((st) => st.kind === "deal-board"),
            )}
            mainChoice={view.lineup.main}
            bigBlind={bigBlind}
            bombAnte={view.settings.bombPot.ante}
            stakesLine={stakesLine(view)}
            onAdd={(spec, replace) => send(commandFor(spec, view, replace))}
            onMove={(entry, to) => send({ type: "lineup-move", id: entry, to })}
            onRemove={(entry) => send({ type: "lineup-remove", id: entry })}
            onRemoveRepeat={(index) =>
              send({ type: "settings", settings: withoutRepeat(view, Number(index)) })
            }
            onMain={(game) => send({ type: "main-game", game })}
            onClose={closePanel}
          />
        ) : null}
        <InfoSheet
          view={view}
          you={you}
          players={data.players}
          orbitBy={orbit}
          onCommand={send}
          onClose={closePanel}
        />

        {overlay?.kind === "player" ? (
          <PlayerMenu
            who={overlay.who}
            player={data.players[overlay.who]}
            stack={view.seats.find((s) => s?.player === overlay.who)?.stack ?? null}
            muted={settings.muted.includes(overlay.who)}
            anchor={overlay.anchor}
            phone={phone}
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

        {dlg?.t === "mine" && you ? (
          <MyMenu
            view={view}
            you={you}
            player={data.players[you]}
            onCommand={(cmd) => {
              send(cmd);
              closeOverlay();
            }}
            onRebuy={() => setOverlay({ kind: "dlg", dlg: { t: "rebuy" } })}
            onClose={closeOverlay}
          />
        ) : null}
        {dlg?.t === "sit" ? (
          <AmountDialog
            title={`Sit down in seat ${dlg.seat + 1}`}
            verb="Sit down with"
            min={view.settings.buyIn.min}
            max={view.settings.buyIn.max}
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
            verb={host ? "Rebuy" : "Ask to rebuy"}
            min={view.settings.buyIn.min}
            max={view.settings.buyIn.max}
            note={host ? undefined : `${firstName(data.players, view.host)} approves rebuys`}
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
          />
        ) : null}

        <div className="fx" id="fx" aria-live="polite" ref={fxRef} />
        {toast ? (
          <div className="toast" role="status">
            {toast}
          </div>
        ) : null}
      </div>
    </PlansContext.Provider>
  );
}
