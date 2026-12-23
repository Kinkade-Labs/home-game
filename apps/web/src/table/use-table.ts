/**
 * The table's socket: connects to /api/games/<id>/ws (same origin, so the session cookie goes
 * along), keeps what the table has sent (the view, the log, the chat, your own cards), and
 * reconnects with backoff when it drops (the dev Worker reloads on every change, so it does).
 *
 * Only what the server sends is kept: the view (your own cards and nobody else's), the public log,
 * and `mine`, your own private card record.
 */
import type { PrivateEvent, ReplayFrame, TableView } from "@home-game/dealer";
import type {
  ChatMessage,
  ClientCommand,
  ClientMessage,
  LogEntry,
  PracticeInfo,
  PublicPlayer,
  ServerMessage,
  VoiceSignal,
} from "@home-game/protocol";
import { useCallback, useEffect, useRef, useState } from "react";

export type Connection = "connecting" | "open" | "reconnecting";

export interface TableData {
  you: string | null;
  view: TableView;
  players: Record<string, PublicPlayer>;
  log: LogEntry[];
  chat: ChatMessage[];
  mine: Record<number, PrivateEvent[]>;
  /** Server clock minus ours, so timers count down from the server's deadlines. */
  offset: number;
  /** At a practice table: the demo, what to do and what you should see. */
  practice?: PracticeInfo;
}

export interface Live {
  /**
   * Every update, before it's drawn: the table as it was (null on connecting) and as it is, with
   * the log entries that just happened. The table's moments are worked out from these.
   */
  onUpdate?: (prev: TableData | null, next: TableData, fresh: LogEntry[]) => void;
  /** Log entries that just happened (not the backlog sent on connect). */
  onLog?: (entries: LogEntry[], data: TableData) => void;
  onChat?: (message: ChatMessage, data: TableData) => void;
  /** An error from the table that no pending command is waiting for. */
  onError?: (message: string) => void;
  onEnded?: (gameId: string) => void;
  /** Who's in voice: on every (re)connection (`first`), and after each change. */
  onVoice?: (message: Extract<ServerMessage, { t: "voice" }>, first: boolean) => void;
  onSignal?: (from: string, signal: VoiceSignal) => void;
}

// Routing between the table and Home mounts a fresh hook. Keep the seat online
// until its replacement socket has joined. Never share view data across mounts.
const handoffs = new Map<string, () => void>();

function handoff(gameId: string, socket: WebSocket) {
  handoffs.get(gameId)?.();
  socket.onmessage = null;
  const finish = () => {
    clearTimeout(timeout);
    handoffs.delete(gameId);
    socket.close();
  };
  const timeout = setTimeout(finish, 5000);
  handoffs.set(gameId, finish);
}

const BACKOFF = [500, 1000, 2000, 4000, 8000];

/**
 * A hand being watched again (the hand replayer): the table at each step, and the step showing.
 * The table is fed from these instead of the socket, and nothing can be sent.
 */
export interface ReplayFeed {
  you: string;
  players: Record<string, PublicPlayer>;
  mine: Record<number, PrivateEvent[]>;
  frames: ReplayFrame[];
  step: number;
}

/**
 * `practice`: a practice table (bots and demos), on its own socket. `replay`: a hand played back
 * (no socket at all); each step forward plays its moments, a jump just shows the table.
 */
export function useTable(gameId: string, live: Live, practice = false, replay?: ReplayFeed) {
  const [data, setData] = useState<TableData | null>(null);
  const [connection, setConnection] = useState<Connection>("connecting");
  const [failures, setFailures] = useState(0);
  const ws = useRef<WebSocket | null>(null);
  const dataRef = useRef<TableData | null>(null);
  const liveRef = useRef(live);
  liveRef.current = live;
  const pending = useRef(new Map<number, { resolve: () => void; reject: (e: Error) => void }>());
  const nextId = useRef(1);

  const replaying = !!replay;
  const step = replay?.step ?? 0;
  const frames = replay?.frames;
  const replayRef = useRef(replay);
  replayRef.current = replay;
  const shownStep = useRef<number | null>(null);
  useEffect(() => {
    const r = replayRef.current;
    if (!r || !frames) return;
    const frame = frames[step];
    if (!frame) return;
    let seq = 0;
    const log: LogEntry[] = frames
      .slice(1, step + 1)
      .flatMap((f) => f.events.map((event) => ({ seq: ++seq, at: 0, event })));
    const next: TableData = {
      you: r.you,
      view: frame.view,
      players: r.players,
      log,
      chat: [],
      mine: r.mine,
      offset: 0,
    };
    const prev = dataRef.current;
    const forward = prev !== null && shownStep.current === step - 1;
    const fresh = forward ? log.slice(log.length - frame.events.length) : [];
    shownStep.current = step;
    liveRef.current.onUpdate?.(forward ? prev : null, next, fresh);
    dataRef.current = next;
    setData(next);
    setConnection("open");
    if (fresh.length) liveRef.current.onLog?.(fresh, next);
  }, [frames, step]);

  useEffect(() => {
    if (replaying) return;
    let closed = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ping: ReturnType<typeof setInterval> | undefined;

    const commit = (next: TableData) => {
      dataRef.current = next;
      setData(next);
    };

    const connect = () => {
      const scheme = location.protocol === "https:" ? "wss" : "ws";
      const socket = new WebSocket(
        `${scheme}://${location.host}/api/${practice ? "practice" : "games"}/${encodeURIComponent(gameId)}/ws`,
      );
      ws.current = socket;
      let firstVoice = true;
      socket.onmessage = (e) => {
        const m = JSON.parse(String(e.data)) as ServerMessage;
        const prev = dataRef.current;
        switch (m.t) {
          case "hello": {
            if (!practice) handoffs.get(gameId)?.();
            attempt = 0;
            setFailures(0);
            setConnection("open");
            const next: TableData = {
              you: m.you,
              view: m.view,
              players: m.players,
              log: m.log,
              chat: m.chat,
              mine: m.mine,
              offset: m.serverTime - Date.now(),
              practice: m.practice,
            };
            liveRef.current.onUpdate?.(null, next, []);
            commit(next);
            if (m.view.status === "ended") liveRef.current.onEnded?.(m.view.id);
            break;
          }
          case "update": {
            if (!prev) break;
            const last = prev.log[prev.log.length - 1]?.seq ?? 0;
            const fresh = m.log.filter((x) => x.seq > last);
            const next: TableData = {
              ...prev,
              view: m.view,
              players: m.players ?? prev.players,
              log: fresh.length ? [...prev.log, ...fresh] : prev.log,
              offset: m.serverTime - Date.now(),
            };
            liveRef.current.onUpdate?.(prev, next, fresh);
            commit(next);
            if (fresh.length) liveRef.current.onLog?.(fresh, next);
            break;
          }
          case "mine": {
            if (!prev) break;
            const list = prev.mine[m.hand] ?? [];
            commit({ ...prev, mine: { ...prev.mine, [m.hand]: [...list, m.event] } });
            break;
          }
          case "chat": {
            if (!prev) break;
            if (prev.chat.some((c) => c.seq === m.message.seq)) break;
            const next = { ...prev, chat: [...prev.chat, m.message] };
            commit(next);
            liveRef.current.onChat?.(m.message, next);
            break;
          }
          case "chat-react": {
            if (!prev) break;
            const { seq, reactions } = m;
            commit({
              ...prev,
              chat: prev.chat.map((c) => (c.seq === seq ? { ...c, reactions } : c)),
            });
            break;
          }
          case "voice":
            liveRef.current.onVoice?.(m, firstVoice);
            firstVoice = false;
            break;
          case "signal":
            liveRef.current.onSignal?.(m.from, m.signal);
            break;
          case "ok": {
            if (m.id === undefined) break;
            pending.current.get(m.id)?.resolve();
            pending.current.delete(m.id);
            break;
          }
          case "error": {
            const waiting = m.id === undefined ? undefined : pending.current.get(m.id);
            if (waiting && m.id !== undefined) {
              waiting.reject(new Error(m.message));
              pending.current.delete(m.id);
            } else liveRef.current.onError?.(m.message);
            break;
          }
          case "ended":
            liveRef.current.onEnded?.(m.gameId);
            break;
        }
      };
      socket.onclose = () => {
        if (ws.current === socket) ws.current = null;
        for (const [, p] of pending.current) p.reject(new Error("The connection dropped."));
        pending.current.clear();
        if (closed) return;
        setConnection("reconnecting");
        setFailures((f) => f + 1);
        const wait = BACKOFF[Math.min(attempt, BACKOFF.length - 1)] as number;
        attempt += 1;
        timer = setTimeout(connect, wait);
      };
    };

    // Deferred a tick, so a mount that's undone at once (React's StrictMode) never opens a socket.
    timer = setTimeout(connect, 0);
    ping = setInterval(() => {
      if (ws.current?.readyState === WebSocket.OPEN) ws.current.send(JSON.stringify({ t: "ping" }));
    }, 25_000);
    // Back from the background: reconnect straight away instead of waiting out the backoff.
    const wake = () => {
      if (document.visibilityState === "visible" && !ws.current && !closed) {
        clearTimeout(timer);
        attempt = 0;
        connect();
      }
    };
    document.addEventListener("visibilitychange", wake);
    return () => {
      closed = true;
      clearTimeout(timer);
      clearInterval(ping);
      document.removeEventListener("visibilitychange", wake);
      const socket = ws.current;
      const view = dataRef.current?.view;
      if (
        !practice &&
        socket?.readyState === WebSocket.OPEN &&
        view &&
        view.status !== "ended" &&
        (location.pathname === "/" || location.pathname === `/g/${gameId}`)
      ) {
        handoff(gameId, socket);
      } else socket?.close();
      ws.current = null;
    };
  }, [gameId, practice, replaying]);

  const sendRaw = useCallback((message: ClientMessage) => {
    const socket = ws.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    socket.send(JSON.stringify(message));
    return true;
  }, []);

  /** Sends a command; resolves on the table's ok, rejects with its message. */
  const command = useCallback(
    (cmd: ClientCommand) =>
      new Promise<void>((resolve, reject) => {
        if (replayRef.current) {
          reject(new Error("This is a replay."));
          return;
        }
        const id = nextId.current++;
        pending.current.set(id, { resolve, reject });
        if (!sendRaw({ t: "cmd", id, cmd })) {
          pending.current.delete(id);
          reject(new Error("Reconnecting… try again in a moment."));
        }
      }),
    [sendRaw],
  );

  const say = useCallback(
    (text: string, replyTo?: number) =>
      sendRaw({ t: "chat", text, ...(replyTo === undefined ? {} : { replyTo }) }),
    [sendRaw],
  );

  return { data, connection, failures, command, say, sendRaw };
}
