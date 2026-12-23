/** /arcade/rat-and-man before a battle: who to bring, and every way to start one. */
import type { Me, OpenBattle, RatAndManLobby } from "@home-game/protocol";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, post } from "../../api";
import { errorText } from "../../home/ui";
import { Nav } from "./nav";
import { PackPicker } from "./pack";
import type { Choice } from "./use-choice";

export function Lobby({
  me,
  lobby,
  choice,
  onLobby,
  onPlay,
  onWar,
}: {
  me: Me;
  lobby: RatAndManLobby | null;
  choice: Choice;
  onLobby: (lobby: RatAndManLobby) => void;
  onPlay: () => void;
  onWar: () => void;
}) {
  const none = !choice.pack.length;
  return (
    <div className="rm-lobby">
      <Nav />
      <header>
        <h1>A Song of Rat and Man</h1>
        <p>Your gold is your life. Take all of theirs.</p>
      </header>
      <PackPicker me={me} lobby={lobby} choice={choice} onLobby={onLobby} />
      <Friends me={me} lobby={lobby} onLobby={onLobby} />
      <section aria-labelledby="rm-alone">
        <div className="rm-head">
          <h2 id="rm-alone">On your own</h2>
        </div>
        <p className="rm-quiet">
          Climb the ladder for the leaderboard, or have a ground war with two computers for fun.
        </p>
        <button type="button" className="rm-plain" disabled={none} onClick={onWar}>
          Ground war for fun
        </button>
      </section>
      <div className="rm-go">
        <button type="button" className="rm-big" disabled={none} onClick={onPlay}>
          Climb the ladder
        </button>
        <a className="rm-war" href="#rm-friends">
          Play friends
        </a>
      </div>
    </div>
  );
}

/** Battles waiting for someone, and starting your own. */
function Friends({
  me,
  lobby,
  onLobby,
}: {
  me: Me;
  lobby: RatAndManLobby | null;
  onLobby: (lobby: RatAndManLobby) => void;
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const work = async (what: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await what();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const start = (max: number) =>
    work(async () => {
      const { id } = await post<{ id: string }>("/api/arcade/rat-and-man/battles", { max });
      navigate(`/arcade/rat-and-man/b/${id}`);
    });
  const callOff = (b: OpenBattle) =>
    work(async () =>
      onLobby(await api<RatAndManLobby>("DELETE", `/api/arcade/rat-and-man/battles/${b.id}`)),
    );
  return (
    <section aria-labelledby="rm-friends">
      <div className="rm-head">
        <h2 id="rm-friends">Play friends</h2>
      </div>
      {lobby?.open.map((b) => (
        <article className="rm-open" key={b.id}>
          <span>
            <strong>{b.people.join(", ") || "Nobody yet"}</strong>
            <small>
              {b.status === "live"
                ? "Being fought now"
                : `${b.max === 2 ? "One on one" : `Up to ${b.max}`} · ${b.people.length} of ${b.max} in`}
            </small>
          </span>
          {(me.admin || (b.host === me.username && b.status === "waiting")) && (
            <button type="button" className="rm-plain" disabled={busy} onClick={() => callOff(b)}>
              Call off
            </button>
          )}
          <button
            type="button"
            className="rm-plain go"
            onClick={() => navigate(`/arcade/rat-and-man/b/${b.id}`)}
          >
            {b.status === "live" ? "Watch" : b.host === me.username ? "Back in" : "Join"}
          </button>
        </article>
      ))}
      <p className="rm-quiet">Start one and send the link. How many players?</p>
      <div className="rm-sizes">
        {[2, 3, 4, 5].map((n) => (
          <button
            type="button"
            className="rm-plain"
            key={n}
            disabled={busy}
            onClick={() => start(n)}
          >
            {n === 2 ? "1 v 1" : `${n} players`}
          </button>
        ))}
      </div>
      {error && (
        <p className="rm-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
