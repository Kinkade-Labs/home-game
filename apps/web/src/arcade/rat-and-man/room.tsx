/** /mini-games/rat-and-man/b/:id: a battle with friends, from waiting for everyone to who won. */
import { ratAndMan as g } from "@home-game/arcade";
import type { BattleView, Me, RatAndManLobby } from "@home-game/protocol";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, Link as Way } from "react-router-dom";
import { get, post } from "../../api";
import { Av } from "../../avatars";
import { errorText } from "../../home/ui";
import { useMe } from "../../me";
import "../../styles/rat-and-man.css";
import { Battle, type Link } from "./battle";
import { GAME } from "./game-page";
import { PackPicker } from "./pack";
import { Portrait } from "./portrait";
import { wakeSound } from "./sfx";
import { COLOR_NAMES, COLORS } from "./stage";
import { useChoice } from "./use-choice";
import { useRoom } from "./use-room";

export function RoomPage() {
  const { id = "" } = useParams();
  const { me } = useMe();
  // A new link is a new room.
  return me ? <Room key={id} id={id} me={me} /> : null;
}

const Back = () => (
  <Way className="rm-crumb" to={GAME}>
    ‹ A Song of Rat and Man
  </Way>
);

const nameIn = (room: BattleView, i: number) => {
  const seat = room.seats[i];
  if (!seat) return "";
  if (seat.username === null) return `${COLOR_NAMES[i]} computer`;
  return room.people[seat.username]?.displayName ?? seat.username;
};

function Room({ id, me }: { id: string; me: Me }) {
  const navigate = useNavigate();
  const { room, state, problem, live, world, send, listen } = useRoom(id);
  const [lobby, setLobby] = useState<RatAndManLobby | null>(null);
  const choice = useChoice(lobby);
  const [ended, setEnded] = useState<g.World | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Battle · Home Game";
    get<RatAndManLobby>("/api/arcade/rat-and-man").then(setLobby, () => {});
  }, []);

  const seat = room?.seats.findIndex((s) => s.username === me.username) ?? -1;
  const waiting = room?.status === "waiting";
  const roomLeft = !!room && room.seats.length < room.max;
  // Coming in is sitting down, and changing your mind about who to bring goes straight in.
  const { kingdom, pack } = choice;
  const brought = `${kingdom}:${pack.join()}`;
  const told = useRef("");
  useEffect(() => {
    if (state !== "open") {
      told.current = "";
      return;
    }
    if (!waiting || !lobby || told.current === brought || (seat < 0 && !roomLeft)) return;
    told.current = brought;
    send({ t: "sit", kingdom, pack });
  }, [state, waiting, lobby, brought, seat, roomLeft, kingdom, pack, send]);

  // Two players: whoever's in the far seat sees the field turned round, so home is at the bottom.
  const turned = room?.seats.length === 2 && seat === 1;
  const link = useMemo((): Link => {
    const view = (w: g.World) => (turned ? g.turnWorld(w) : w);
    return {
      send: (c) => {
        const w = world.current;
        send({ t: "cmd", cmd: turned && w ? g.turnCommand(w, c) : c });
      },
      listen: (on) => listen({ no: on.no, world: (w) => on.world(view(w)) }),
    };
  }, [turned, world, send, listen]);
  const open = useCallback(() => {
    const w = structuredClone(world.current) as g.World;
    return turned ? g.turnWorld(w) : w;
  }, [turned, world]);

  if (!room)
    return (
      <div className="rm">
        <Back />
        <p className="rm-wait">
          {state === "none" ? "That battle's gone, or the link is wrong." : "Finding the battle…"}
        </p>
      </div>
    );

  const labels = room.seats.map((_, i) => nameIn(room, i));
  const again = async () => {
    try {
      const { id: next } = await post<{ id: string }>("/api/arcade/rat-and-man/battles");
      navigate(`/mini-games/rat-and-man/b/${next}`);
    } catch (e) {
      setError(errorText(e));
    }
  };

  // The battle stays up through its last moments; its end card comes from `onOver`.
  if (live && !ended && (room.status === "live" || room.status === "done"))
    return (
      <div className="rm">
        <Battle
          open={open}
          me={(seat < 0 ? 0 : seat) as g.Side}
          names={choice.names}
          labels={labels}
          title={{
            title: room.seats.length === 2 ? "One on one!" : "Ground war!",
            small: seat < 0 ? "You're watching." : "Last one with tokens wins.",
          }}
          badge={state === "open" ? "Live" : "Reconnecting"}
          link={link}
          quit={seat < 0 ? "Stop watching" : "Give up"}
          onOver={(w) => {
            if (w.winner !== null) return setEnded(w);
            if (seat >= 0) send({ t: "leave" });
            else navigate("/mini-games/rat-and-man");
          }}
          onLeave={(to) => navigate(to)}
        />
      </div>
    );

  if (room.status === "waiting")
    return (
      <div className="rm">
        <div className="rm-lobby">
          <Back />
          <Waiting room={room} me={me} seat={seat} send={send} problem={problem} />
          {seat >= 0 && <PackPicker me={me} lobby={lobby} choice={choice} onLobby={setLobby} />}
        </div>
      </div>
    );

  const winner = room.winner;
  return (
    <div className="rm">
      <Back />
      <div className="rm-over">
        {winner === null ? (
          <h1 className="words">This battle was called off</h1>
        ) : (
          <>
            <Portrait id={room.seats[winner]?.pack[0] ?? "rat"} />
            <h1 className="words">
              {winner === seat ? "You won!" : `${nameIn(room, winner)} wins!`}
            </h1>
          </>
        )}
        {ended && winner !== null && (
          <ol className="rm-best">
            {ended.sides
              .map((s, i) => ({ i, ...s.tally, points: Math.round(s.tally.worth + s.tally.taken) }))
              .sort(
                (a, b) =>
                  (b.i === winner ? 1 : 0) - (a.i === winner ? 1 : 0) || b.points - a.points,
              )
              .map((s) => (
                <li key={s.i} data-me={s.i === seat}>
                  <i className="rm-dot" style={{ background: COLORS[s.i] }} />
                  <span className="rm-name">
                    <strong>{nameIn(room, s.i)}</strong>
                    <small>
                      {s.kills} flattened · {Math.round(s.taken)} tokens taken
                    </small>
                  </span>
                  <span className="rm-score">
                    <strong>{s.points}</strong>
                  </span>
                </li>
              ))}
          </ol>
        )}
        <button type="button" className="rm-big" onClick={again}>
          Start another
        </button>
        {error && (
          <p className="rm-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/** Before it starts: the seats, the link to send, and the host's start. */
function Waiting({
  room,
  me,
  seat,
  send,
  problem,
}: {
  room: BattleView;
  me: Me;
  seat: number;
  send: ReturnType<typeof useRoom>["send"];
  problem: string | null;
}) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const empty = room.max - room.seats.length;
  const [computers, setComputers] = useState(0);
  const adding = Math.min(computers, empty);
  const host = room.host === me.username;
  const share = async () => {
    const url = location.href;
    try {
      if (navigator.share) await navigator.share({ title: "A Song of Rat and Man", url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // They closed the share sheet.
    }
  };
  return (
    <section className="rm-waiting" aria-labelledby="rm-room">
      <h1 id="rm-room">Lobby</h1>
      <ol className="rm-best">
        {Array.from({ length: room.max }, (_, i) => {
          const s = room.seats[i];
          const who = s?.username ? room.people[s.username] : null;
          return (
            <li key={s?.username ?? `empty-${COLORS[i]}`} data-me={i === seat}>
              <i className="rm-dot" style={{ background: COLORS[i] }} />
              {who && <Av name={who.avatar} />}
              <span className="rm-name">
                <strong>
                  {s ? nameIn(room, i) : i < room.seats.length + adding ? "Computer" : "Open seat"}
                </strong>
                <small>
                  {s ? g.KINGDOMS[s.kingdom].name : ""}
                  {s && !s.here && " · away"}
                  {s?.username === room.host && " · host"}
                </small>
              </span>
            </li>
          );
        })}
      </ol>
      <button type="button" className="rm-plain go" onClick={share}>
        {copied ? "Link copied" : "Send the link to friends"}
      </button>
      {host && empty > 0 && (
        <div className="rm-sizes">
          <span>Add computers:</span>
          {Array.from({ length: empty + 1 }, (_, n) => n).map((n) => (
            <button
              type="button"
              className="rm-plain"
              key={n}
              aria-pressed={adding === n}
              onClick={() => setComputers(n)}
            >
              {n}
            </button>
          ))}
        </div>
      )}
      {seat < 0 && empty === 0 && <p>Every seat's taken. You can watch once it starts.</p>}
      {problem && (
        <p className="rm-error" role="alert">
          {problem}
        </p>
      )}
      {host ? (
        <button
          type="button"
          className="rm-big"
          disabled={room.seats.length + adding < 2}
          onClick={() => {
            wakeSound();
            send({ t: "start", computers: adding });
          }}
        >
          Start the battle
        </button>
      ) : (
        <p>Waiting for {room.people[room.host]?.displayName ?? "the host"} to start.</p>
      )}
      <button
        type="button"
        className="rm-plain"
        onClick={() => {
          send({ t: "leave" });
          navigate("/mini-games/rat-and-man");
        }}
      >
        {host ? "Call it off" : "Leave"}
      </button>
    </section>
  );
}
