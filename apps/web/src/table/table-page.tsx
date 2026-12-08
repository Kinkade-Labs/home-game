/**
 * A game's table, at its permanent link /g/:id: 2G (2F's structure in 1G's look), on the table's
 * live socket. Phone first: the title row with chat / log / settings, the side-game strip, the
 * table with your cards on your seat, and the bet control under them. On desktop the table is
 * bigger and centred, the bet control a bar under your seat, and the sheets a right panel the
 * table slides away from.
 *
 * Everything shown comes from the table's view (your own cards, nobody else's until shown), its
 * log, and your own private record of cards.
 */
import type { Action, Card, TableView } from "@home-game/dealer";
import { GAME_TYPES, SIDE_GAMES } from "@home-game/dealer";
import type { ClientCommand, LogEntry, Me, PlayerSettings } from "@home-game/protocol";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { put } from "../api";
import { useMe } from "../me";
import { dollars, stakes } from "../money";
import "../styles/table-2g.css";
import { type Ahead, aheadAction, quickSizes, spotFrom } from "./bet";
import { BetControl } from "./bet-control";
import { Bubbles } from "./bubbles";
import { toggleMark } from "./draw";
import { DrawBar } from "./draw-bar";
import { Felt } from "./felt";
import { BackIcon, ChatIcon, InfoIcon, LogIcon, SettingsIcon } from "./icons";
import { placesFor } from "./layout";
import { firstName, shownNames } from "./log-view";
import { AmountDialog, MyMenu, PickDialog, PlayerMenu } from "./menus";
import { PracticeBanner } from "./practice-banner";
import { REACTION_EMOJI } from "./reactions";
import { ChatSheet, InfoSheet, LogSheet, SettingsSheet } from "./sheets";
import { type TableData, useTable } from "./use-table";
import { WaitBar } from "./wait-bar";

type Panel = "chat" | "log" | "settings" | "info";
type Dlg = { t: "sit"; seat: number } | { t: "rebuy" } | { t: "mine" } | { t: "pick" };
type Ui =
  | { kind: "base" }
  | { kind: Panel }
  | { kind: "type" }
  | { kind: "player"; who: string; anchor: HTMLElement | null }
  | { kind: "dlg"; dlg: Dlg };

const BASE: Ui = { kind: "base" };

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

/** The hand names shown players made, from the log's show events for the hand on the table. */
function handNames(log: LogEntry[], hand: number | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (hand === null) return out;
  let inHand = false;
  let game = "";
  for (const { event: e } of log) {
    if (e.type === "hand-start") {
      inHand = e.hand === hand;
      if (inHand) game = e.game;
    } else if (inHand && e.type === "show" && e.hands.length) {
      out[e.player] = shownNames(game, e.hands);
    }
  }
  return out;
}

/** Who picked this orbit's game (dealer's choice): the log's last pick. */
function orbitBy(log: LogEntry[]): string | null {
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i]?.event;
    if (e?.type === "game-pick") return e.player;
  }
  return null;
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
      <span key={s.id}>
        {icon}
        <span className="lbl">{lbl}</span> <b>{rest}</b>
      </span>
    );
  });
  if (view.bombCalled) {
    items.push(
      <span key="bomb">
        💣 <b>Bomb pot next hand</b>
      </span>,
    );
  } else if (view.handsToBomb !== null) {
    items.push(
      <span key="bomb">
        💣 <span className="lbl">Bomb pot {view.handsToBomb === 0 ? "" : "in"}</span>{" "}
        <b>{view.handsToBomb === 0 ? "next hand" : view.handsToBomb + 1}</b>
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
  const [ui, setUi] = useState<Ui>(BASE);
  const [ahead, setAhead] = useState<Ahead>(null);
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const settingsRef = useRef<PlayerSettings | null>(null);
  settingsRef.current = me?.settings ?? null;
  const uiRef = useRef(ui);
  uiRef.current = ui;
  const phoneRef = useRef(phone);
  phoneRef.current = phone;
  const youRef = useRef<string | null>(null);

  const say = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  // ---- what happens live: bubbles at seats, reactions flying ----
  const onLog = useCallback((entries: LogEntry[], data: TableData) => {
    const s = settingsRef.current;
    const you = data.you;
    const name = (p: string) => (p === you ? "you" : firstName(data.players, p));
    const wins: Record<string, number> = {};
    setTimeout(() => {
      const b = bubbles.current;
      if (!b) return;
      for (const { event: e } of entries) {
        if (e.type === "reaction") {
          if (s && (!s.reactions || s.muted.includes(e.from))) continue;
          b.throwAt(REACTION_EMOJI[e.kind], e.from, e.to, name(e.from));
        } else if (e.type === "award") {
          wins[e.player] = (wins[e.player] ?? 0) + e.amount;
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
      for (const [p, amount] of Object.entries(wins)) b.bubble(p, `Wins ${dollars(amount)}`, true);
    }, 60);
  }, []);

  const onChat = useCallback((m: { username: string; text: string }, data: TableData) => {
    if (m.username !== data.you && uiRef.current.kind !== "chat") setUnread((n) => n + 1);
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
  const ready = !!data;
  // The bubbles live on the page's DOM, as 2G's script does.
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
    const resize = () => b.replaceAll();
    addEventListener("resize", resize);
    // Again once the desktop table has slid over for a panel, or back.
    const moved = (e: TransitionEvent) => {
      if ((e.target as HTMLElement).id === "room" && e.propertyName === "transform") b.replaceAll();
    };
    root.addEventListener("transitionend", moved);
    return () => {
      removeEventListener("resize", resize);
      root.removeEventListener("transitionend", moved);
      b.destroy();
      bubbles.current = null;
    };
  }, [ready]);

  const view = data?.view ?? null;
  const you = data?.you ?? null;
  const hand = view?.hand ?? null;
  const live = hand && hand.phase !== "done" ? hand : null;
  const options = live?.options?.kind === "bet" ? live.options : null;
  const drawOptions = live?.options?.kind === "draw" ? live.options : null;
  const myTurn = !!(options || drawOptions) && live?.toAct === you;

  // Your draw: the cards marked to throw away, cleared whenever the draw moves on.
  const [marked, setMarked] = useState<Card[]>([]);
  const drawKey = drawOptions ? `${live?.number}:${live?.street}:${drawOptions.pendingFaceUp}` : "";
  useEffect(() => {
    void drawKey;
    setMarked([]);
  }, [drawKey]);
  const mySeat = view?.seats.find((s) => s?.player === you) ?? null;

  // The root's data-state: 2G's states, so its CSS shows the right sheet and moves the table.
  const state = ui.kind === "base" ? (myTurn ? "yourturn" : "theirturn") : ui.kind;

  // Re-place the bubbles whenever the table changes shape.
  // biome-ignore lint/correctness/useExhaustiveDependencies: these are what move the seats.
  useEffect(() => {
    bubbles.current?.replaceAll();
    const t = setTimeout(() => bubbles.current?.replaceAll(), 320);
    return () => clearTimeout(t);
  }, [state, view, phone]);

  // Typing an amount only makes sense on your turn.
  useEffect(() => {
    if (ui.kind === "type" && !myTurn) setUi(BASE);
  }, [ui.kind, myTurn]);

  // Dealer's choice: when the pick is yours, ask.
  useEffect(() => {
    if (view?.picker && view.picker === you) setUi({ kind: "dlg", dlg: { t: "pick" } });
    else if (uiRef.current.kind === "dlg" && uiRef.current.dlg.t === "pick") setUi(BASE);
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
    if (kind === "chat") setUnread(0);
    setUi((u) => (u.kind === kind ? BASE : { kind }));
  };
  const close = () => setUi(BASE);

  // Escape closes whatever is open (2G).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || uiRef.current.kind === "base") return;
      const t = e.target as HTMLElement | null;
      if (t?.id === "amtin") return;
      setUi(BASE);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const places = useMemo(
    () => (view ? placesFor(view.seats.length, mySeat ? mySeat.seat : 0, phone) : []),
    [view, mySeat, phone],
  );
  const names = useMemo(() => handNames(data?.log ?? [], hand?.number ?? null), [data?.log, hand]);

  const settings = me?.settings;
  const look = {
    "data-felt": settings?.felt ?? "midnight",
    "data-back": settings?.cardBack ?? "midnight",
    "data-suits": settings?.fourColour ? "four" : "two",
  };

  if (!data || !view || !settings) {
    return (
      <div className="room" data-state="theirturn" {...look} ref={rootRef}>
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
          bigBlind,
          potTotal: live.potTotal,
        })
      : [];
  const host = you === view.host;
  const hasStrip = view.strip.length > 0 || view.bombCalled || view.handsToBomb !== null;
  const requests = host ? view.rebuyRequests.length : 0;

  const tapSeat = (player: string, el: HTMLElement | null) =>
    setUi({ kind: "player", who: player, anchor: el });

  const onAct = (action: Action) => {
    command({ type: "act", action }).catch((e: Error) => say(e.message));
  };

  const dlg = ui.kind === "dlg" ? ui.dlg : null;

  return (
    <div
      className="room"
      data-state={state}
      data-turn={myTurn ? "yourturn" : "theirturn"}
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
            aria-pressed={ui.kind === "info"}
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
            <button
              type="button"
              className="ib"
              aria-label={unread ? `Chat, ${unread} unread` : "Chat"}
              aria-pressed={ui.kind === "chat"}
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
              aria-pressed={ui.kind === "log"}
              onClick={() => open("log")}
            >
              <LogIcon />
            </button>
            <button
              type="button"
              className="ib"
              aria-label="Your settings"
              aria-pressed={ui.kind === "settings"}
              onClick={() => open("settings")}
            >
              <SettingsIcon />
            </button>
          </div>
        </header>

        <div
          className="main"
          style={
            data.practice && hasStrip ? { gridTemplateRows: "auto auto minmax(0,1fr)" } : undefined
          }
        >
          {data.practice ? <PracticeBanner info={data.practice} phone={phone} /> : null}
          <Strip view={view} />
          <main className="stage" id="stage">
            <Felt
              view={view}
              you={you}
              players={data.players}
              places={places}
              offset={data.offset}
              handNames={names}
              onSeat={(p) => {
                const el =
                  rootRef.current?.querySelector<HTMLElement>(`.seat[data-p="${CSS.escape(p)}"]`) ??
                  null;
                tapSeat(p, el);
              }}
              onEmpty={(seat) => setUi({ kind: "dlg", dlg: { t: "sit", seat } })}
              onMine={() => setUi({ kind: "dlg", dlg: { t: "mine" } })}
              marked={marked}
              onCard={
                drawOptions && myTurn && !drawOptions.pendingFaceUp
                  ? (c) =>
                      setMarked((m) =>
                        toggleMark(m, c, hand?.you?.cards ?? [], drawOptions.maxDiscard),
                      )
                  : undefined
              }
            />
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
            ) : spot && options ? (
              <BetControl
                key={`${live?.number}:${live?.street}:${live?.currentBet}:${myHandSeat?.committed}:${options.toCall}`}
                spot={spot}
                sizes={sizes}
                step={settings.stepBigBlinds * bigBlind}
                typing={ui.kind === "type"}
                setTyping={(on) => setUi(on ? { kind: "type" } : BASE)}
                phone={phone}
                onAct={onAct}
              />
            ) : (
              <WaitBar
                view={view}
                you={you}
                players={data.players}
                offset={data.offset}
                ahead={ahead}
                setAhead={setAhead}
                onShow={() => send({ type: "show" })}
                onSitIn={() => send({ type: "sit-in" })}
                onRebuy={() => setUi({ kind: "dlg", dlg: { t: "rebuy" } })}
              />
            )}
          </main>
        </div>
      </div>

      <div className="scrim" id="scrim" onClick={close} aria-hidden="true" />

      <ChatSheet
        open={ui.kind === "chat"}
        chat={data.chat}
        log={data.log}
        you={you}
        players={data.players}
        onSay={(text) => {
          const ok = sayChat(text);
          if (!ok) say("Reconnecting… try again in a moment.");
          return ok;
        }}
        onClose={close}
      />
      <LogSheet
        open={ui.kind === "log"}
        log={data.log}
        mine={data.mine}
        you={you}
        players={data.players}
        liveHand={live ? live.number : null}
        youToAct={myTurn}
        onClose={close}
      />
      <SettingsSheet
        settings={settings}
        bigBlind={bigBlind}
        onChange={changeSettings}
        onClose={close}
      />
      <InfoSheet
        view={view}
        you={you}
        players={data.players}
        orbitBy={orbit}
        onCommand={send}
        onClose={close}
      />

      {ui.kind === "player" ? (
        <PlayerMenu
          who={ui.who}
          player={data.players[ui.who]}
          stack={view.seats.find((s) => s?.player === ui.who)?.stack ?? null}
          muted={settings.muted.includes(ui.who)}
          anchor={ui.anchor}
          phone={phone}
          onThrow={(kind) => {
            send({ type: "react", to: ui.who, kind });
            close();
          }}
          onMute={() =>
            changeSettings({
              muted: settings.muted.includes(ui.who)
                ? settings.muted.filter((m) => m !== ui.who)
                : [...settings.muted, ui.who],
            })
          }
          onClose={close}
        />
      ) : null}

      {dlg?.t === "mine" && you ? (
        <MyMenu
          view={view}
          you={you}
          player={data.players[you]}
          onCommand={(cmd) => {
            send(cmd);
            close();
          }}
          onRebuy={() => setUi({ kind: "dlg", dlg: { t: "rebuy" } })}
          onClose={close}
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
              .then(close)
              .catch((e: Error) => say(e.message));
          }}
          onClose={close}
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
              .then(close)
              .catch((e: Error) => say(e.message));
          }}
          onClose={close}
        />
      ) : null}
      {dlg?.t === "pick" ? (
        <PickDialog
          view={view}
          offset={data.offset}
          onPick={(g) => {
            command({ type: "pick-game", game: g })
              .then(close)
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
  );
}
