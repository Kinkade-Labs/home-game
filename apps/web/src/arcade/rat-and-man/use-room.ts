/** A battle's room over its socket: who's in it, the field as it's fought, and what to send. */
import type { ratAndMan as g } from "@home-game/arcade";
import type { BattleClientMessage, BattleServerMessage, BattleView } from "@home-game/protocol";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Link } from "./battle";

type Listener = Parameters<Link["listen"]>[0];

export function useRoom(id: string) {
  const [room, setRoom] = useState<BattleView | null>(null);
  const [state, setState] = useState<"connecting" | "open" | "lost" | "none">("connecting");
  const [problem, setProblem] = useState<string | null>(null);
  /** The latest picture of the field; `live` says one has come. */
  const world = useRef<g.World | null>(null);
  const [live, setLive] = useState(false);
  const socket = useRef<WebSocket | null>(null);
  const listeners = useRef(new Set<Listener>());

  useEffect(() => {
    let closed = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const connect = () => {
      const scheme = location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(
        `${scheme}://${location.host}/api/arcade/rat-and-man/battles/${id}/ws`,
      );
      socket.current = ws;
      ws.onmessage = (e) => {
        const m = JSON.parse(String(e.data)) as BattleServerMessage;
        tries = 0;
        if (m.t === "room") {
          setState("open");
          setRoom(m.room);
        } else if (m.t === "world") {
          // The generator and the next id stay with the server; nothing here needs them.
          world.current = { ...m.world, rng: 0, nextId: 0 };
          setLive(true);
          for (const l of listeners.current) l.world(world.current);
        } else {
          setProblem(m.why);
          for (const l of listeners.current) l.no(m.why);
        }
      };
      ws.onclose = () => {
        if (closed) return;
        // Never got in at all, over and over: there's no such battle.
        tries++;
        setState(tries > 5 ? "none" : "lost");
        if (tries <= 5) timer = setTimeout(connect, Math.min(4000, 400 * 2 ** tries));
      };
    };
    connect();
    return () => {
      closed = true;
      clearTimeout(timer);
      socket.current?.close();
    };
  }, [id]);

  const send = useCallback((m: BattleClientMessage) => {
    setProblem(null);
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(m));
  }, []);
  const listen = useCallback((l: Listener) => {
    listeners.current.add(l);
    return () => {
      listeners.current.delete(l);
    };
  }, []);
  return { room, state, problem, live, world, send, listen };
}
