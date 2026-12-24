/**
 * The arena at the table (../../table/table-page.tsx): what the table itself shows of it, and the
 * switch for its panels. Kept small, because every game's table carries it; the panels are their
 * own chunk (table.tsx) and only an arena fetches them.
 */
import { handResult, handsOf } from "@home-game/dealer";
import type { ArenaBot, ArenaReveal, ClientCommand, PublicPlayer } from "@home-game/protocol";
import {
  lazy,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { post } from "../../api";
import type { Connection, TableData } from "../../table/use-table";
import { Trouble } from "../../trouble";
import { usePopup } from "../popups";
import { keepTable, lastTable } from "./setup-model";
import { upOrDown } from "./words";
import "../../styles/training-arena.css";

const ArenaTable = lazy(() => import("./table"));

/** What the panel shows. */
export type ArenaView =
  | { t: "player"; player: string }
  /** No `hand`: the last one worth a look. */
  | { t: "hand"; hand?: number; player?: string }
  | { t: "think" }
  | { t: "session" };

export interface ArenaPanelProps {
  table: string;
  name: string;
  data: TableData;
  bots: ArenaBot[];
  /** In big blinds. */
  stack: number;
  phone: boolean;
  view: ArenaView | null;
  onView: (view: ArenaView) => void;
  onClose: () => void;
  onTold: (told: ArenaReveal[]) => void;
}

interface Input {
  id: string;
  data: TableData | null;
  phone: boolean;
  /** It's your turn, and the table shows it. */
  upNow: boolean;
  connection: Connection;
  /** The arena's panel is the one open at the table. */
  shown: boolean;
  show: (on: boolean) => void;
  command: (cmd: ClientCommand) => Promise<void>;
}

export interface Arena {
  /** Everybody, with a face that says what they are once you've been told. */
  players: Record<string, PublicPlayer>;
  open: (view: ArenaView) => void;
  /** Hands and result, over a desktop's table or in a phone's title row. */
  score: ReactNode;
  /** The two buttons beside your seat. */
  corner: ReactNode;
  panel: ReactNode;
}

/** Null at every table that isn't an arena. */
export function useArena(input: Input): Arena | null {
  const { id, data, phone, upNow, connection, shown, show, command } = input;
  const info = data?.practice?.arena ?? null;
  const [view, setView] = useState<ArenaView | null>(null);
  const [told, setTold] = useState<Record<string, ArenaReveal>>({});
  const onTold = useCallback(
    (all: ArenaReveal[]) =>
      setTold((now) => ({ ...now, ...Object.fromEntries(all.map((r) => [r.player, r])) })),
    [],
  );
  const bots = useMemo(() => info?.bots.map((b) => told[b.player] ?? b) ?? [], [info, told]);

  const open = useCallback(
    (v: ArenaView) => {
      setView(v);
      show(true);
    },
    [show],
  );
  const close = useCallback(() => show(false), [show]);
  // The table's own Escape shuts it.
  usePopup(!!info && shown && !!view, close, { esc: false });

  // Thinking is about the decision in front of you: it goes when that does.
  const thinking = shown && view?.t === "think";
  useEffect(() => {
    if (thinking && !upNow) close();
  }, [thinking, upNow, close]);

  // Going over a hand holds the next one, and closing it deals again. A phone's panel covers the
  // table, so there it's any of them but thinking, which is a hand already.
  const hold = !!info && shown && !!view && view.t !== "think" && (view.t !== "player" || phone);
  useHold(id, !!info && connection === "open", hold, data?.view.paused ?? false, command);

  const you = data?.you ?? null;
  const hands = data?.view.handNumber ?? 0;
  const resting = data?.view.betweenHands ?? false;
  const log = data?.log;
  // biome-ignore lint/correctness/useExhaustiveDependencies: a result only changes as a hand ends.
  const score = useMemo(() => {
    let played = 0;
    let net = 0;
    if (info && you && log)
      for (const hand of handsOf(log.map((e) => e.event))) {
        if (
          hand.events.at(-1)?.type !== "hand-end" &&
          !hand.events.some((e) => e.type === "hand-end")
        )
          continue;
        const mine = handResult(hand).net[you];
        if (mine === undefined) continue;
        played += 1;
        net += mine;
      }
    return { played, net };
  }, [info, you, hands, resting]);

  const [name] = useState(() => {
    const last = lastTable();
    return last?.id === id ? last.name : "Arena";
  });
  const arena = info !== null;
  useEffect(() => {
    if (arena) keepTable({ id, name, hands: score.played, net: score.net });
  }, [arena, id, name, score]);

  const players = useMemo(() => {
    const all = { ...(data?.players ?? {}) };
    for (const b of bots) {
      const p = all[b.player];
      if (b.type && p) all[b.player] = { ...p, avatar: `type-${b.type}` as PublicPlayer["avatar"] };
    }
    return all;
  }, [data?.players, bots]);

  // Out of the hand, or it's over: no need to sit through the rest.
  const hand = data?.view.hand ?? null;
  const me = hand?.seats.find((s) => s.id === you);
  const out = !!hand && (hand.phase === "done" || !me || me.folded);
  const [skipped, setSkipped] = useState<number | null>(null);
  const skip = () => {
    if (!hand) return;
    setSkipped(hand.number);
    // Refused or dropped: the hand simply plays on.
    post(`/api/practice/${id}/skip`).catch(() => setSkipped(null));
  };

  if (!info || !data) return null;
  const strangers = bots.filter((b) => b.type === null).length;
  return {
    players,
    open,
    score: (
      <button
        type="button"
        className="ar-score"
        aria-label="Your session"
        aria-pressed={shown && view?.t === "session"}
        onClick={() => open({ t: "session" })}
      >
        {!phone && <b>{name}</b>}
        <span className="fig" data-n={Math.sign(score.net)}>
          {score.played ? upOrDown(score.net) : "Session"}
        </span>
        {!phone && (
          <span>
            {score.played === 0
              ? "First hand"
              : `${score.played} ${score.played === 1 ? "hand" : "hands"}`}
            {strangers > 0 && ` · ${strangers} to work out`}
          </span>
        )}
      </button>
    ),
    corner: (
      <div className="ar-corner">
        {upNow && (
          <button
            type="button"
            className="ar-pill think"
            aria-pressed={thinking}
            onClick={() => (thinking ? close() : open({ t: "think" }))}
          >
            <Strokes />
            <span>Think it through</span>
          </button>
        )}
        {out && !data.view.paused && (
          <button
            type="button"
            className="ar-pill skip"
            disabled={skipped === hand.number}
            onClick={skip}
          >
            <span>Next hand</span>
            <svg viewBox="0 0 24 20" aria-hidden="true">
              <path d="M3 4l7 6-7 6M12 4l7 6-7 6" />
            </svg>
          </button>
        )}
        {score.played > 0 && (
          <button
            type="button"
            className="ar-pill last"
            data-lit={resting || undefined}
            aria-pressed={shown && view?.t === "hand"}
            onClick={() => open({ t: "hand" })}
          >
            <span>{resting ? "What could they have had?" : "The last hand"}</span>
          </button>
        )}
      </div>
    ),
    // The table plays on if its panels can't be fetched.
    panel: (
      <Trouble instead={null}>
        <Suspense fallback={null}>
          <ArenaTable
            table={id}
            name={name}
            data={data}
            bots={bots}
            stack={info.stack}
            phone={phone}
            view={shown ? view : null}
            onView={setView}
            onClose={close}
            onTold={onTold}
          />
        </Suspense>
      </Trouble>
    ),
  };
}

/** The four questions' sign, drawn here so the table needn't load the lessons for it. */
const Strokes = () => (
  <svg viewBox="0 0 26 20" aria-hidden="true">
    <path d="M4.6 3l-1.4 14M10.6 3L9.2 17M16.6 3l-1.4 14M22.6 3l-1.4 14" />
  </svg>
);

/**
 * Pauses the deal while `hold`, and starts it again after. It remembers on this device that the
 * pause was its own, so a reload in the middle doesn't leave the table stopped, and a pause you
 * asked for yourself is left alone.
 */
function useHold(
  id: string,
  ready: boolean,
  hold: boolean,
  paused: boolean,
  command: (cmd: ClientCommand) => Promise<void>,
) {
  const already = useRef(paused);
  already.current = paused;
  useEffect(() => {
    if (!ready) return;
    const key = `home-game:arena-hold:${id}`;
    const mine = () => sessionStorage.getItem(key) !== null;
    if (hold === mine()) return;
    if (hold) {
      if (already.current) return;
      sessionStorage.setItem(key, "1");
      command({ type: "pause" }).catch(() => sessionStorage.removeItem(key));
    } else {
      sessionStorage.removeItem(key);
      // Dropped: it's asked again once the table's back.
      command({ type: "resume" }).catch(() => sessionStorage.setItem(key, "1"));
    }
  }, [id, ready, hold, command]);
}
