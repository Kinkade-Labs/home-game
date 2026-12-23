/**
 * The table's sheets (2G): chat, the game log, your settings, and the game's info. A right panel on
 * desktop that the table slides away from, a bottom sheet on the phone. Each is shown by the root's
 * data-state (2G's CSS); the info sheet is this build's own, in the same shape.
 */

import type { GameType, LogEvent, PrivateEvent, TableView } from "@home-game/dealer";
import { GAME_TYPES, SIDE_GAMES } from "@home-game/dealer";
import {
  CARD_BACKS,
  type ChatMessage,
  type ChatReaction,
  FELTS,
  type LogEntry,
  type PlayerSettings,
  type PublicPlayer,
  ROOMS,
} from "@home-game/protocol";
import {
  type FormEvent,
  type PointerEventHandler,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { gameTitle } from "../home/format";
import { dollars, signed, stakes, tableAmount, tone } from "../money";
import { BeaconControl } from "./beacon";
import { ChatLine } from "./chat-message";
import { useChatWindow } from "./chat-window";
import { BackIcon, CloseIcon, DockIcon, PopOutIcon, SendIcon } from "./icons";
import { eventText, firstName, LogBody } from "./log-view";
import { HostRow } from "./round";
import { finishOf, SitAndGoInfo } from "./sit-and-go";
import { play, setVolume } from "./sound";

function gameLabel(game: GameType) {
  if (game.betting === "fixed-limit") return `${game.name}, limit`;
  if (game.betting === "pot-limit" && !game.name.toLowerCase().includes("pot-limit"))
    return `${game.name}, pot-limit`;
  return game.name;
}

const COUNT_WORDS = [
  "none",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);

/**
 * ¡Destino!'s stake: the hand in play (everyone in put the same in), or the one being offered.
 * Null when there's none.
 */
function destinoStake(view: TableView): { stake: number; now: boolean } | null {
  const hand = view.hand;
  if (hand && GAME_TYPES[hand.game]?.special && hand.seats.length) {
    // No betting: the pot is the stakes.
    return { stake: Math.round(hand.potTotal / hand.seats.length), now: true };
  }
  const next = view.sitOut?.next ?? view.lineup.next;
  return next?.stake !== undefined ? { stake: next.stake, now: false } : null;
}

function Head({
  title,
  onClose,
  done,
  children,
  onPointerDown,
}: {
  children?: ReactNode;
  onPointerDown?: PointerEventHandler<HTMLDivElement>;
  title: string;
  onClose: () => void;
  done?: boolean;
}) {
  return (
    <>
      <div className="grab" />
      <div className="sh-h" onPointerDown={onPointerDown}>
        <h2>{title}</h2>
        {children}
        {done ? (
          <button type="button" className="btn ghost done" onClick={onClose}>
            Done
          </button>
        ) : (
          <button
            type="button"
            className="ib"
            aria-label={`Close ${title.toLowerCase()}`}
            style={{ border: 0 }}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        )}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------------------------

export function ChatSheet({
  open,
  phone,
  chat,
  log,
  you,
  players,
  onSay,
  onReact,
  onClose,
}: {
  open: boolean;
  phone: boolean;
  chat: ChatMessage[];
  log: LogEntry[];
  you: string | null;
  players: Record<string, PublicPlayer>;
  onSay: (text: string, replyTo?: number) => boolean;
  onReact: (seq: number, emoji: ChatReaction, on: boolean) => void;
  onClose: () => void;
}) {
  const win = useChatWindow(phone, open);
  const toggleLabel = win.floating ? "Dock chat" : "Pop out chat";
  const [text, setText] = useState("");
  // The message whose reactions are showing, and the one you're answering.
  const [acting, setActing] = useState<number | null>(null);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const answering = chat.find((m) => m.seq === replyTo);
  const sheet = useRef<HTMLElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    if (!phone) {
      input.current?.focus({ preventScroll: true });
      return;
    }
    // Safari can pan the visual viewport as well as shrink it for the keyboard.
    const viewport = window.visualViewport;
    const panel = sheet.current;
    if (!viewport || !panel) return;
    const fitChat = () => {
      const list = history.current;
      const atEnd = list && list.scrollHeight - list.clientHeight - list.scrollTop < 2;
      const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      panel.style.bottom = `${covered}px`;
      panel.style.maxHeight = `min(66%, ${viewport.height}px - env(safe-area-inset-top) - 8px)`;
      if (atEnd) list.scrollTop = list.scrollHeight;
    };
    fitChat();
    viewport.addEventListener("resize", fitChat);
    viewport.addEventListener("scroll", fitChat);
    return () => {
      viewport.removeEventListener("resize", fitChat);
      viewport.removeEventListener("scroll", fitChat);
      panel.style.removeProperty("bottom");
      panel.style.removeProperty("max-height");
    };
  }, [open, phone]);
  // Chat, with the reactions thrown in among it (2G).
  const items: ({ at: number; key: string } & (
    | { m: ChatMessage }
    | { r: Extract<LogEvent, { type: "reaction" }> }
  ))[] = [
    ...chat.map((m) => ({ at: m.at, key: `c${m.seq}`, m })),
    ...log.flatMap((e) =>
      e.event.type === "reaction" ? [{ at: e.at, key: `r${e.seq}`, r: e.event }] : [],
    ),
  ].sort((a, b) => a.at - b.at);
  const names = { you, players };

  // biome-ignore lint/correctness/useExhaustiveDependencies: keep new messages visible when resizing or docking.
  useEffect(() => {
    const list = history.current;
    if (open && list) list.scrollTop = list.scrollHeight;
  }, [open, items.length, win.style?.height, win.style?.width]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    if (!onSay(t, answering?.seq)) return;
    setText("");
    setReplyTo(null);
  };
  const goTo = (seq: number) => {
    const el = history.current?.querySelector<HTMLElement>(`[data-seq="${seq}"]`);
    el?.scrollIntoView({ block: "center" });
    el?.animate?.([{ backgroundColor: "rgb(255 188 68 / 25%)" }, {}], { duration: 1200 });
  };

  return (
    <section
      ref={sheet}
      className="sheet panel"
      id="sh-chat"
      aria-label="Chat"
      data-floating={win.floating || undefined}
      style={win.style}
      onPointerMove={win.move}
      onLostPointerCapture={win.finish}
    >
      <Head
        title="Chat"
        onClose={onClose}
        onPointerDown={win.floating ? (e) => win.start(e, false) : undefined}
      >
        {!phone && (
          <button
            type="button"
            className="ib"
            aria-label={toggleLabel}
            title={toggleLabel}
            onClick={win.toggle}
          >
            {win.floating ? <DockIcon /> : <PopOutIcon />}
          </button>
        )}
      </Head>
      <div ref={history} className="sh-b">
        <ul className="msgs" id="msgs">
          {items.map((it) =>
            "m" in it ? (
              <ChatLine
                key={it.key}
                message={it.m}
                answers={chat.find((m) => m.seq === it.m.replyTo)}
                you={you}
                players={players}
                open={acting === it.m.seq}
                onOpen={(on) => setActing(on ? it.m.seq : null)}
                onReact={(emoji, on) => onReact(it.m.seq, emoji, on)}
                onReply={() => {
                  setActing(null);
                  setReplyTo(it.m.seq);
                  input.current?.focus({ preventScroll: true });
                }}
                onGoTo={goTo}
              />
            ) : (
              <li key={it.key} className="ev">
                <span>{eventText(it.r, names)}</span>
              </li>
            ),
          )}
          {items.length === 0 ? <li className="ev">Nothing said yet.</li> : null}
        </ul>
      </div>
      {answering ? (
        <div className="replying">
          <span>
            Replying to{" "}
            <b>
              {answering.username === you ? "yourself" : firstName(players, answering.username)}
            </b>
            : {answering.text}
          </span>
          <button type="button" aria-label="Don't reply" onClick={() => setReplyTo(null)}>
            <CloseIcon />
          </button>
        </div>
      ) : null}
      <form className="say-form" id="sayform" autoComplete="off" onSubmit={submit}>
        <input
          ref={input}
          id="sayin"
          placeholder="Say something"
          aria-label="Message"
          maxLength={300}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn" aria-label="Send">
          <SendIcon />
        </button>
      </form>
      {win.floating && (
        <div className="chat-resize" aria-hidden="true" onPointerDown={(e) => win.start(e, true)} />
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------------------------

/** A sit and go's money: entries in, prizes out. Its chips aren't money. */
function EntryLedger({
  view,
  players,
  you,
}: {
  view: TableView;
  players: Record<string, PublicPlayer>;
  you: string | null;
}) {
  const rows = Object.entries(view.ledger);
  if (!rows.length) return <p>No entries yet.</p>;
  return (
    <>
      <section>
        <strong>Prize pool {dollars(rows.reduce((sum, [, l]) => sum + l.boughtIn, 0))}</strong>
        <p>Entries and prizes only: tournament chips aren’t money.</p>
      </section>
      {rows.map(([id, l]) => (
        <section key={id}>
          <div className="ledger-name">
            <strong>{id === you ? "You" : firstName(players, id)}</strong>
            <b>
              {dollars(l.boughtIn)} in{l.cashedOut ? ` · ${dollars(l.cashedOut)} won` : ""}
            </b>
          </div>
        </section>
      ))}
    </>
  );
}

function GameLedger({
  view,
  players,
  you,
}: {
  view: TableView;
  players: Record<string, PublicPlayer>;
  you: string | null;
}) {
  if (view.tournament) return <EntryLedger view={view} players={players} you={you} />;
  const rows = Object.entries(view.ledger).map(([id, { boughtIn, cashedOut }]) => {
    const seat = view.seats.find((s) => s?.player === id);
    const stack = seat?.stack ?? 0;
    const committed = seat?.inPot ?? 0;
    const queued = seat?.queuedRebuy ?? 0;
    const net = stack + committed + queued + cashedOut - boughtIn;
    return {
      id,
      boughtIn,
      cashedOut,
      stack,
      net,
      detail: [
        !seat ? "Cashed out" : seat.sittingOut ? "Sitting out" : null,
        committed ? `${tableAmount(committed)} in pot` : null,
        queued ? `${tableAmount(queued)} queued` : null,
      ]
        .filter(Boolean)
        .join(" · "),
    };
  });
  if (!rows.length) return <p>No buy-ins yet.</p>;
  const pot = view.hand && view.hand.phase !== "done" ? view.hand.potTotal : 0;
  const bountyPot = view.strip.find((game) => game.id === "sb-bounty")?.text;
  const pending = view.seats.reduce((sum, seat) => sum + (seat?.queuedRebuy ?? 0), 0);
  const totals = rows.reduce(
    (a, r) => ({
      boughtIn: a.boughtIn + r.boughtIn,
      stack: a.stack + r.stack,
      cashedOut: a.cashedOut + r.cashedOut,
    }),
    { boughtIn: 0, stack: 0, cashedOut: 0 },
  );
  function amounts(r: typeof totals) {
    return (
      <dl>
        <div>
          <dt>Buy-ins</dt>
          <dd>{tableAmount(r.boughtIn)}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{tableAmount(r.stack)}</dd>
        </div>
        <div>
          <dt>Cashouts</dt>
          <dd>{tableAmount(r.cashedOut)}</dd>
        </div>
      </dl>
    );
  }
  return (
    <>
      <section>
        <strong>Table totals</strong>
        {amounts(totals)}
        {pot || pending || bountyPot ? (
          <p>
            {[
              pot ? `In pot ${tableAmount(pot)}` : null,
              pending ? `Queued ${tableAmount(pending)}` : null,
              bountyPot,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        ) : null}
        <p>
          Stacks exclude bets and queued rebuys. Net includes both until the pot is awarded or the
          rebuy lands.
        </p>
      </section>
      {rows.map((r) => (
        <section key={r.id}>
          <div className="ledger-name">
            <strong>{r.id === you ? "You" : firstName(players, r.id)}</strong>
            <b className={tone(r.net)}>Net {signed(r.net)}</b>
          </div>
          {amounts(r)}
          {r.detail && <p>{r.detail}</p>}
        </section>
      ))}
    </>
  );
}

export function LogSheet({
  view,
  open,
  log,
  mine,
  you,
  players,
  liveHand,
  youToAct,
  onWatch,
  onClose,
}: {
  view: TableView;
  open: boolean;
  log: LogEntry[];
  mine: Record<number, PrivateEvent[]>;
  you: string | null;
  players: Record<string, PublicPlayer>;
  liveHand: number | null;
  youToAct: boolean;
  onWatch?: (hand: number) => void;
  onClose: () => void;
}) {
  const [ledger, setLedger] = useState(false);
  // A null selection follows new deals. Keep an older hand pinned by number.
  const [selected, select] = useState<number | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const hands = useMemo(
    () =>
      open
        ? log.flatMap(({ event }, start) =>
            event.type === "hand-start" ? [{ number: event.hand, start }] : [],
          )
        : [],
    [log, open],
  );
  const found = selected === null ? -1 : hands.findIndex((h) => h.number === selected);
  const index = found < 0 ? hands.length - 1 : found;
  const hand = hands[index];
  const latest = index === hands.length - 1;
  function move(delta: number) {
    const target = hands[index + delta];
    if (target) select(index + delta === hands.length - 1 ? null : target.number);
  }
  return (
    <section className="sheet panel" id="sh-log" aria-label="Game log">
      <Head title="Game log" onClose={onClose} />
      <div className="log-scope">
        {!ledger && (
          <button
            type="button"
            className="log-arrow"
            aria-label="Previous hand"
            disabled={index <= 0}
            onClick={() => move(-1)}
          >
            <BackIcon />
          </button>
        )}
        <button
          type="button"
          aria-label={ledger ? "Hands" : latest ? "Latest hand" : "Jump to latest"}
          onClick={() => (ledger ? setLedger(false) : select(null))}
        >
          {ledger || !hand ? (
            "Hands"
          ) : (
            <>
              Hand {hand.number}
              {!latest && <small>Jump to latest</small>}
            </>
          )}
        </button>
        {!ledger && (
          <button
            type="button"
            className="log-arrow next"
            aria-label="Next hand"
            disabled={latest}
            onClick={() => move(1)}
          >
            <BackIcon />
          </button>
        )}
        <button type="button" aria-pressed={ledger} onClick={() => setLedger(true)}>
          Ledger
        </button>
      </div>
      <div
        className={ledger ? "sh-b game-ledger" : "sh-b lg"}
        id="log"
        key={ledger ? "ledger" : (hand?.number ?? "waiting")}
        onTouchStart={(e) => {
          const t = e.touches[0];
          swipe.current =
            !ledger && t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const t = e.changedTouches[0],
            start = swipe.current;
          swipe.current = null;
          if (!t || !start || ledger) return;
          const dx = t.clientX - start.x;
          if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(t.clientY - start.y))
            move(dx > 0 ? -1 : 1);
        }}
      >
        {open && ledger ? (
          <GameLedger view={view} players={players} you={you} />
        ) : open ? (
          <LogBody
            page={{ start: index > 0 ? (hand?.start ?? 0) : 0, end: hands[index + 1]?.start }}
            log={log}
            mine={mine}
            names={{ you, players }}
            liveHand={liveHand}
            youToAct={youToAct}
            onWatch={onWatch}
          />
        ) : null}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------

const PREFLOP = ["2x", "2.5x", "3x", "3.5x", "4x", "5x", "pot"];
const POSTFLOP = ["1/4", "1/3", "1/2", "2/3", "3/4", "pot", "1.5x"];
const STEPS = [1, 2, 3, 5, 10, 20];
const FIELD_LABEL: Record<string, string> = {
  pot: "Pot",
  "1/4": "¼",
  "1/3": "⅓",
  "1/2": "½",
  "2/3": "⅔",
  "3/4": "¾",
};
const fieldLabel = (s: string) => FIELD_LABEL[s] ?? `${s.replace(/x$/, "")}×`;

const BACK_SWATCH: Record<(typeof CARD_BACKS)[number], [string, string, string]> = {
  midnight: ["Midnight", "#1c2535", "rgba(242,167,62,.28)"],
  red: ["Red", "#4f1d24", "rgba(239,228,204,.34)"],
  green: ["Green", "#1d4034", "rgba(239,228,204,.34)"],
  slate: ["Slate", "#2e3440", "rgba(239,228,204,.34)"],
};
const FELT_SWATCH: Record<(typeof FELTS)[number], [string, string, string]> = {
  midnight: ["Midnight", "#182233", "#0f1626"],
  green: ["Green", "#1d3a2f", "#11251d"],
  red: ["Red", "#3a1d24", "#251217"],
  slate: ["Slate", "#2a2f38", "#1a1e25"],
};

const ROOM_NAMES: Record<(typeof ROOMS)[number], string> = {
  aurora: "Aurora",
  dusk: "Dusk",
  "deep-sea": "Deep sea",
  starfield: "Starfield",
  ember: "Smoky room",
  "city-rain": "City rain",
};

/** The volume: heard as it moves, saved once it settles (not on every step of the slider). */
function Volume({
  value,
  disabled,
  onChange,
}: {
  value: number;
  disabled: boolean;
  onChange: (v: number) => void;
}) {
  const [v, setV] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setV(value), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <label className="opt">
      <span className="grow">Volume</span>
      <input
        className="vol"
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={v}
        disabled={disabled}
        aria-label="Volume"
        style={{ "--pct": `${v * 100}%` } as React.CSSProperties}
        onChange={(e) => {
          const next = Number(e.target.value);
          setV(next);
          setVolume(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            onChange(next);
            play("ui");
          }, 400);
        }}
      />
      <span className="fig volv">{Math.round(v * 100)}</span>
    </label>
  );
}

function SizeSelect({
  value,
  options,
  label,
  onChange,
}: {
  value: string;
  options: string[];
  label: string;
  onChange: (v: string) => void;
}) {
  const list = options.includes(value) ? options : [value, ...options];
  return (
    <select
      className="field"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {list.map((o) => (
        <option key={o} value={o}>
          {fieldLabel(o)}
        </option>
      ))}
    </select>
  );
}

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: () => void }) {
  return (
    <label className="opt">
      <span className="grow">{label}</span>
      <button type="button" className="sw" role="switch" aria-checked={on} onClick={onChange} />
    </label>
  );
}

export function SettingsSheet({
  sizesOnly = false,
  settings,
  bigBlind,
  onChange,
  onClose,
}: {
  sizesOnly?: boolean;
  settings: PlayerSettings;
  bigBlind: number;
  onChange: (changes: Partial<PlayerSettings>) => void;
  onClose: () => void;
}) {
  const setSize = (which: "preflopSizes" | "postflopSizes", i: number, v: string) => {
    const next = settings[which].slice();
    next[i] = v;
    onChange({ [which]: next });
  };
  const title = sizesOnly ? "Bet sizes and step" : "Your settings";
  return (
    <section className="sheet panel" id="sh-settings" aria-label={title}>
      <Head title={title} onClose={onClose} done />
      <div className="sh-b set" key={title}>
        {!sizesOnly && <h3>Quick sizes</h3>}
        <div className="opt">
          <span className="grow">Before the flop</span>
          {settings.preflopSizes.map((s, i) => (
            <SizeSelect
              // biome-ignore lint/suspicious/noArrayIndexKey: the sizes are positional.
              key={i}
              value={s}
              options={PREFLOP}
              label={`Before the flop, size ${i + 1}`}
              onChange={(v) => setSize("preflopSizes", i, v)}
            />
          ))}
        </div>
        <div className="opt">
          <span className="grow">After the flop</span>
          {settings.postflopSizes.map((s, i) => (
            <SizeSelect
              // biome-ignore lint/suspicious/noArrayIndexKey: the sizes are positional.
              key={i}
              value={s}
              options={POSTFLOP}
              label={`After the flop, size ${i + 1}`}
              onChange={(v) => setSize("postflopSizes", i, v)}
            />
          ))}
        </div>
        <div className="opt">
          <span className="grow">
            − / + step
            <small>{tableAmount(settings.stepBigBlinds * bigBlind)} at these blinds</small>
          </span>
          <select
            className="field"
            aria-label="− / + step"
            value={settings.stepBigBlinds}
            onChange={(e) => onChange({ stepBigBlinds: Number(e.target.value) })}
          >
            {(STEPS.includes(settings.stepBigBlinds)
              ? STEPS
              : [settings.stepBigBlinds, ...STEPS]
            ).map((n) => (
              <option key={n} value={n}>
                {n} big blind{n === 1 ? "" : "s"}
              </option>
            ))}
          </select>
        </div>

        {!sizesOnly && <TablePreferences settings={settings} onChange={onChange} />}
      </div>
    </section>
  );
}

function TablePreferences({
  settings,
  onChange,
}: {
  settings: PlayerSettings;
  onChange: (changes: Partial<PlayerSettings>) => void;
}) {
  return (
    <>
      <h3>At the table</h3>
      <Switch
        on={settings.bubbles}
        label="Chat bubbles at the table"
        onChange={() => onChange({ bubbles: !settings.bubbles })}
      />
      <Switch
        on={settings.reactions}
        label="Reactions (rats and the rest)"
        onChange={() => onChange({ reactions: !settings.reactions })}
      />

      <h3>Sound</h3>
      <Switch
        on={settings.sound}
        label="Sound"
        onChange={() => onChange({ sound: !settings.sound })}
      />
      <Volume
        value={settings.volume}
        disabled={!settings.sound}
        onChange={(volume) => onChange({ volume })}
      />
      <Switch
        on={settings.vibrate}
        label="Vibrate on your turn"
        onChange={() => onChange({ vibrate: !settings.vibrate })}
      />
      <p className="fine">
        Sound starts on your first tap at the table. An iPhone on silent plays nothing, and ignores
        vibrate.
      </p>

      <h3>How the table looks to you</h3>
      <div className="opt" style={{ border: 0, minHeight: 28 }}>
        <span className="grow">Suits</span>
      </div>
      <div className="picks c2" data-set="suits">
        {([false, true] as const).map((four) => (
          <button
            type="button"
            key={String(four)}
            className="pick"
            aria-pressed={settings.fourColour === four}
            onClick={() => onChange({ fourColour: four })}
          >
            <span className="suits">
              <span style={{ color: "var(--card-black)" }}>♠</span>
              <span style={{ color: "var(--card-red)" }}>♥</span>
              <span style={{ color: four ? "var(--card-blue)" : "var(--card-red)" }}>♦</span>
              <span style={{ color: four ? "var(--card-green)" : "var(--card-black)" }}>♣</span>
            </span>
            {four ? "Four-colour" : "Two-colour"}
          </button>
        ))}
      </div>
      <div className="opt" style={{ border: 0, minHeight: 28 }}>
        <span className="grow">Card backs</span>
      </div>
      <div className="picks c4" data-set="back">
        {CARD_BACKS.map((b) => {
          const [name, colour, line] = BACK_SWATCH[b];
          return (
            <button
              type="button"
              key={b}
              className="pick"
              aria-pressed={settings.cardBack === b}
              onClick={() => onChange({ cardBack: b })}
            >
              <span className="sb" style={{ "--b": colour, "--bl": line } as React.CSSProperties} />
              {name}
            </button>
          );
        })}
      </div>
      <div className="opt" style={{ border: 0, minHeight: 28 }}>
        <span className="grow">Table</span>
      </div>
      <div className="picks c4" data-set="felt">
        {FELTS.map((f) => {
          const [name, f1, f2] = FELT_SWATCH[f];
          return (
            <button
              type="button"
              key={f}
              className="pick"
              aria-pressed={settings.felt === f}
              onClick={() => onChange({ felt: f })}
            >
              <span className="fl" style={{ "--f1": f1, "--f2": f2 } as React.CSSProperties} />
              {name}
            </button>
          );
        })}
      </div>
      <div className="opt" style={{ border: 0, minHeight: 28 }}>
        <span className="grow">Background</span>
      </div>
      <fieldset className="picks c3" data-set="room" aria-label="Background">
        {ROOMS.map((room) => (
          <button
            type="button"
            key={room}
            className="pick"
            aria-pressed={settings.room === room}
            onClick={() => onChange({ room })}
          >
            <span className="rm" data-room={room} aria-hidden="true" />
            {ROOM_NAMES[room]}
          </button>
        ))}
      </fieldset>
      <p className="fine">
        Only you see and hear how the table looks and sounds. Saved to your profile; your settings
        follow you to every game.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------------------------

/** "Every 8 hands: double-board PLO, $5 ante"; "When the host calls one: …". */
export function bombLine(bomb: {
  every?: number | null;
  ante: number;
  boards: 1 | 2;
  gameType: string | null;
}): string {
  const when = bomb.every ? `Every ${bomb.every} hands` : "When the host calls one";
  const what = bomb.gameType
    ? (GAME_TYPES[bomb.gameType]?.short ?? bomb.gameType)
    : "the game in play";
  return `${when}: ${bomb.boards === 2 ? "double-board " : ""}${what}, ${tableAmount(bomb.ante)} ante`;
}

export function InfoSheet({
  onLineup,
  onSideGames,
  feedback,
  beaconGame,
  details,
  offset = 0,
  view,
  you,
  players,
  orbitBy,
  onCommand,
  onClose,
}: {
  onLineup?: () => void;
  /** Opens the side games popup. */
  onSideGames?: () => void;
  feedback?: ReactNode;
  beaconGame?: string;
  details?: ReactNode;
  /** The server's clock, less ours (ms). */
  offset?: number;
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
  /** Who picked the game for this orbit (dealer's choice). */
  orbitBy: string | null;
  onCommand: (cmd: import("@home-game/protocol").ClientCommand) => void;
  onClose: () => void;
}) {
  const s = view.settings;
  const host = you === view.host;
  const seat = view.seats.find((s) => s?.player === you);
  const [confirmEnd, setConfirmEnd] = useState(false);
  // The table's game (a bomb pot in play can be another).
  const game = GAME_TYPES[s.game.mode === "fixed" ? s.game.gameType : view.game];
  const bomb = s.bombPot;
  const canEdit = host && view.status === "open";
  const on = s.sideGames;
  const ideas = view.sideGameIdeas?.length ?? 0;
  // A bomb pot is next (called, lined up, or a repeating one due).
  const bombNext = !!view.lineup.next?.bomb;
  const repeating = view.lineup.repeating.filter((r) => !r.queued);
  const bombSoon = repeating.length
    ? Math.min(...repeating.map((r) => r.playsAt)) - (view.handNumber + 1)
    : null;
  const name = (id: string) => (id === you ? "You" : firstName(players, id));
  const mine = view.rebuyRequests.find((r) => r.player === you);
  // What's being played now (a lineup game can differ from the main game); its stakes. ¡Destino!
  // is one hand on top: the game it interrupts keeps its rows.
  const nowType = GAME_TYPES[view.hand?.game ?? view.game];
  const shape = nowType && !nowType.special ? nowType : game;
  const st = shape ? view.stakesByGame[shape.id] : undefined;
  const limit = shape?.betting === "fixed-limit";
  const stud = shape?.actsFirst === "stud";
  const destino = destinoStake(view);
  return (
    <section className="sheet panel" id="sh-info" aria-label="Game info">
      <Head title={gameTitle(view.name, view.settings)} onClose={onClose} />
      <div className="sh-b set">
        {details && (
          <div className="table-details">
            <h3>{view.handNumber ? `Hand ${view.handNumber}` : "Not started"}</h3>
            {details}
          </div>
        )}
        {seat && view.status === "open" && !finishOf(view, you) && (
          <div className="opt">
            <span className="grow">
              {seat.sittingOut ? "Sitting out" : "Your seat"}
              <small>
                {view.tournament
                  ? "The table checks or folds for you while you're out"
                  : "From the next hand"}
              </small>
            </span>
            <button
              type="button"
              className="btn"
              onClick={() => onCommand({ type: seat.sittingOut ? "sit-in" : "sit-out" })}
            >
              {seat.sittingOut ? "I'm back" : "Sit out"}
            </button>
          </div>
        )}
        {host && (
          <>
            {view.status === "open" && view.started !== false && (
              <div className="opt">
                <span className="grow">
                  {view.paused ? "Paused" : "Host controls"}
                  <small>
                    {view.paused
                      ? "No new hands until you resume"
                      : "Finish the current hand first"}
                  </small>
                </span>
                <button
                  type="button"
                  className="btn"
                  onClick={() => onCommand({ type: view.paused ? "resume" : "pause" })}
                >
                  {view.paused ? "Resume game" : "Pause game"}
                </button>
              </div>
            )}
            <HostRow view={view} you={you} name={name} onCommand={onCommand} />
            {beaconGame && view.status === "open" && (
              <BeaconControl key={beaconGame} id={beaconGame} />
            )}
            {confirmEnd ? (
              <div className="opt" style={{ flexWrap: "wrap", paddingBlock: 8 }}>
                <span className="grow">
                  {view.tournament ? "Call it off?" : "End the game?"}
                  <small>
                    {view.tournament
                      ? "Nobody wins: every entry goes back after the hand in play."
                      : "The hand in play finishes, then the settle-up opens."}
                  </small>
                </span>
                <button type="button" className="btn ghost" onClick={() => setConfirmEnd(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setConfirmEnd(false);
                    onCommand({ type: "end" });
                  }}
                >
                  {view.tournament ? "Call it off" : "End the game"}
                </button>
              </div>
            ) : (
              <div className="opt">
                <span className="grow">
                  {view.tournament ? "Call it off" : "End the game"}
                  <small>
                    {view.status === "ending"
                      ? "Ending after this hand"
                      : view.tournament
                        ? "Ends without a winner; every entry goes back"
                        : "Finishes the hand in play, then the settle-up"}
                  </small>
                </span>
                <button
                  type="button"
                  className="btn"
                  disabled={view.status !== "open"}
                  onClick={() => setConfirmEnd(true)}
                >
                  {view.tournament ? "Call it off" : "End game"}
                </button>
              </div>
            )}
          </>
        )}
        {feedback && (
          <div className="opt">
            <span className="grow">Feedback</span>
            {feedback}
          </div>
        )}
        {view.tournament ? (
          <SitAndGoInfo
            view={view}
            you={you}
            players={players}
            offset={offset}
            onCommand={onCommand}
          />
        ) : (
          <>
            <h3>The game</h3>
            <div className="opt">
              <span className="grow">Game</span>
              <span className="soft">
                {s.game.mode === "dealers-choice"
                  ? "Dealer’s choice"
                  : game
                    ? gameLabel(game)
                    : view.game || "Not picked yet"}
              </span>
            </div>
            {shape && shape !== game ? (
              <div className="opt">
                <span className="grow">Playing now</span>
                <span className="soft">{gameLabel(shape)}</span>
              </div>
            ) : null}
            {(limit || stud) && st && !st.blinds ? (
              <>
                <div className="opt">
                  <span className="grow">{limit ? "Stakes" : "Smallest bet"}</span>
                  <span className="soft fig">
                    {tableAmount(st.smallBet)}
                    {limit ? `/${tableAmount(st.bigBet)}` : ""}
                  </span>
                </div>
                <div className="opt">
                  <span className="grow">Ante · bring-in</span>
                  <span className="soft">
                    <span className="fig">{tableAmount(st.ante)}</span> ·{" "}
                    <span className="fig">{tableAmount(st.bringIn)}</span>
                  </span>
                </div>
              </>
            ) : (
              <div className="opt">
                <span className="grow">Blinds</span>
                <span className="fig">
                  {st?.blinds
                    ? `${tableAmount(st.blinds.small)}/${tableAmount(st.blinds.big)}`
                    : stakes(s.stakes, tableAmount)}
                </span>
              </div>
            )}
            {limit && st?.blinds ? (
              <div className="opt">
                <span className="grow">
                  Limit<small>The small bet for the first two rounds, the big bet after</small>
                </span>
                <span className="soft fig">
                  {tableAmount(st.smallBet)}/{tableAmount(st.bigBet)}
                </span>
              </div>
            ) : null}
            {destino ? (
              <div className="opt">
                <span className="grow">
                  ¡Destino!
                  <small>
                    {destino.now ? "This hand" : "Next hand"} · everyone opts in · winner takes all
                  </small>
                </span>
                <span className="soft">
                  <span className="fig">{tableAmount(destino.stake)}</span> each
                </span>
              </div>
            ) : null}
            <div className="opt">
              <span className="grow">Buy-in</span>
              <span className="fig">
                {tableAmount(s.buyIn.min)}–{tableAmount(s.buyIn.max)}
              </span>
            </div>
            <div className="opt tall">
              <span className="grow">
                Match the stack
                <small>
                  {s.matchStack !== false
                    ? "Sit down or rebuy for up to the biggest stack at the table"
                    : `Never more than ${tableAmount(s.buyIn.max)}`}
                </small>
              </span>
              {canEdit ? (
                <button
                  type="button"
                  className="sw"
                  role="switch"
                  aria-checked={s.matchStack !== false}
                  aria-label="Match the stack"
                  onClick={() =>
                    onCommand({
                      type: "settings",
                      settings: { ...s, matchStack: s.matchStack === false },
                    })
                  }
                />
              ) : (
                <span className="soft">{s.matchStack !== false ? "On" : "Off"}</span>
              )}
            </div>
            <div className="opt tall">
              <span className="grow">
                Automatic rebuys
                <small>
                  {s.autoRebuys !== false
                    ? "Anyone can add chips, from the next hand"
                    : `${host ? "You approve" : `${name(view.host)} approves`} them for anyone who still has chips`}
                </small>
              </span>
              {canEdit ? (
                <button
                  type="button"
                  className="sw"
                  role="switch"
                  aria-checked={s.autoRebuys !== false}
                  aria-label="Automatic rebuys"
                  onClick={() =>
                    onCommand({
                      type: "settings",
                      settings: { ...s, autoRebuys: s.autoRebuys === false },
                    })
                  }
                />
              ) : (
                <span className="soft">{s.autoRebuys !== false ? "On" : "Off"}</span>
              )}
            </div>
            <div className="opt">
              <span className="grow">
                Seats<small>{s.turnSeconds} seconds to act</small>
              </span>
              <span className="soft">{s.seats}</span>
            </div>
            {s.game.mode === "dealers-choice" ? (
              <div className="opt">
                <span className="grow">
                  Dealer’s choice
                  <small>
                    Each player picks the game for their orbit:{" "}
                    {s.game.gameTypes.map((g) => GAME_TYPES[g]?.short ?? g).join(", ")}
                  </small>
                </span>
                <span className="soft">
                  {view.picker
                    ? `${name(view.picker)} picking`
                    : orbitBy
                      ? `${name(orbitBy)}’s orbit`
                      : ""}
                </span>
              </div>
            ) : null}
            <div className="opt">
              <span className="grow">
                Bomb pots
                {s.repeatingBombPots.length ? (
                  s.repeatingBombPots.map((r, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: the host's list, in order.
                    <small key={i}>{bombLine(r)}</small>
                  ))
                ) : (
                  <small>{bombLine(bomb)}</small>
                )}
              </span>
              <span className="soft">
                {bombNext
                  ? "Next hand"
                  : bombSoon !== null
                    ? bombSoon <= 0
                      ? "Next hand"
                      : `In ${bombSoon + 1}`
                    : ""}
              </span>
            </div>
            {canEdit && onLineup && (
              <button className="btn ghost" type="button" onClick={onLineup}>
                Manage bomb pots in Lineup
              </button>
            )}
            <div className="opt">
              <span className="grow">
                Straddles
                <small>Left of the big blind first; Hold'em and PLO only</small>
              </span>
              <span className="soft">
                {["Off", "Up to one", "Up to double", "Up to triple"][s.straddles] ?? "Off"}
              </span>
            </div>

            {stud && shape ? (
              <>
                <h3>Stud at this table</h3>
                <div className="opt tall">
                  <span className="grow">
                    Up to {countWord(shape.maxPlayers)} players
                    <small>
                      Seven cards each for eight would run past the deck, so with more than{" "}
                      {countWord(shape.maxPlayers)} in, the player on the button sits the hand out,
                      then the next on their right. It moves with the button, every hand.
                    </small>
                  </span>
                </div>
                <div className="opt tall">
                  <span className="grow">
                    Who acts first
                    <small>
                      3rd street: the lowest up card brings in (ties by suit: clubs, diamonds,
                      hearts, spades). 4th street on: the best hand showing.
                    </small>
                  </span>
                </div>
                <p className="fine">
                  By default the ante is a quarter of the big blind, the bring-in is half, and the
                  smallest bet is one big blind.
                </p>
              </>
            ) : null}

            <h3>At an all-in</h3>
            <div className="opt tall">
              <span className="grow">
                Run it twice
                <small>
                  Everyone in the pot must agree. Each run is half the pot; the first run counts for
                  side games, hands won and streaks.
                </small>
              </span>
              <span className="soft">{s.runItTwice === "ask" ? "Ask at an all-in" : "Off"}</span>
            </div>

            <h3>Side games</h3>
            <div className="opt tall">
              <span className="grow">
                {on.length ? on.map((g) => SIDE_GAMES[g.id]?.name ?? g.id).join(", ") : "None on"}
                <small>
                  {ideas
                    ? `${ideas} waiting for ${host ? "you" : name(view.host)}`
                    : "How each works"}
                </small>
              </span>
              {onSideGames ? (
                <button type="button" className="btn" onClick={onSideGames}>
                  Side games
                </button>
              ) : null}
            </div>

            {mine && !host ? (
              <>
                <h3>Your rebuy</h3>
                <div className="opt">
                  <span className="grow">
                    {tableAmount(mine.amount)}
                    <small>Waiting for {firstName(players, view.host)} to approve</small>
                  </span>
                </div>
              </>
            ) : null}

            {host ? (
              <>
                <h3>You’re the host</h3>
                {view.rebuyRequests.length === 0 ? (
                  s.autoRebuys !== false ? null : (
                    <div className="opt">
                      <span className="grow muted">No rebuys waiting</span>
                    </div>
                  )
                ) : (
                  view.rebuyRequests.map((r) => (
                    <div className="opt" key={r.player}>
                      <span className="grow">
                        {name(r.player)} rebuys <span className="fig">{tableAmount(r.amount)}</span>
                      </span>
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => onCommand({ type: "deny-rebuy", player: r.player })}
                      >
                        Deny
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => onCommand({ type: "approve-rebuy", player: r.player })}
                      >
                        Approve
                      </button>
                    </div>
                  ))
                )}
                <div className="opt">
                  <span className="grow">
                    Bomb pot<small>Everyone antes {tableAmount(bomb.ante)} next hand</small>
                  </span>
                  <button
                    type="button"
                    className="btn"
                    disabled={bombNext || view.status !== "open"}
                    onClick={() => onCommand({ type: "call-bomb-pot" })}
                  >
                    {bombNext ? "Next hand" : "Call one"}
                  </button>
                </div>
              </>
            ) : null}
          </>
        )}
        <p className="fine">Hosted by {host ? "you" : name(view.host)}.</p>
      </div>
    </section>
  );
}
