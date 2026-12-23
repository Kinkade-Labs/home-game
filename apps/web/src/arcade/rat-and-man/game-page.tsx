/** /mini-games/rat-and-man: what it is, the ways to play, who's playing, and the leaderboards. */
import type { Me, OpenBattle, RatAndManLobby } from "@home-game/protocol";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, post } from "../../api";
import { useLoad } from "../../home/data";
import { errorText } from "../../home/ui";
import { useMe } from "../../me";
import "../../styles/rat-and-man.css";
import { Boards } from "./boards";

export const GAME = "/mini-games/rat-and-man";
const LOBBY = "/api/arcade/rat-and-man";

export function GamePage() {
  const { me } = useMe();
  const { data, error, reload } = useLoad<RatAndManLobby>(LOBBY);
  useEffect(() => {
    document.title = "A Song of Rat and Man · Home Game";
    const timer = setInterval(reload, 15_000);
    return () => clearInterval(timer);
  }, [reload]);
  return me ? <Game me={me} lobby={data} error={error} reload={reload} /> : null;
}

export function Game({
  me,
  lobby,
  error,
  reload,
}: {
  me: Me;
  lobby: RatAndManLobby | null;
  error: string | null;
  reload: () => void;
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const work = async (what: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await what();
    } catch (e) {
      setProblem(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const start = () =>
    work(async () => {
      const { id } = await post<{ id: string }>(`${LOBBY}/battles`);
      navigate(`${GAME}/b/${id}`);
    });
  const callOff = (b: OpenBattle) =>
    work(async () => {
      await api("DELETE", `${LOBBY}/battles/${b.id}`);
      reload();
    });

  return (
    <div className="rm rm-game">
      <Link className="rm-crumb" to="/mini-games">
        ‹ Mini Games
      </Link>
      <header>
        <h1>A Song of Rat and Man</h1>
      </header>
      <p className="rm-intro">
        Pick a kingdom and pack five characters. Your tokens pay for everyone you send out, and
        they're your life: take all of theirs before they take yours.
      </p>
      <div className="rm-start">
        <span>
          <button type="button" className="rm-big" onClick={() => navigate(`${GAME}/solo`)}>
            Play solo
          </button>
          <small>Beat one rival after another. How far can you get?</small>
        </span>
        <span>
          <button type="button" className="rm-big" disabled={busy} onClick={start}>
            Start a game
          </button>
          <small>Open a lobby and invite friends. Up to five can play.</small>
        </span>
      </div>
      {problem && (
        <p className="rm-error" role="alert">
          {problem}
        </p>
      )}
      {!!lobby?.open.length && (
        <section aria-labelledby="rm-friends">
          <h2 id="rm-friends">Open now</h2>
          {lobby.open.map((b) => (
            <article className="rm-open" key={b.id}>
              <span>
                <strong>{b.people.join(", ") || "Nobody yet"}</strong>
                <small>
                  {b.status === "live" ? "Being fought now" : `${b.people.length} of ${b.max} in`}
                </small>
              </span>
              {(me.admin || (b.host === me.username && b.status === "waiting")) && (
                <button
                  type="button"
                  className="rm-plain"
                  disabled={busy}
                  onClick={() => callOff(b)}
                >
                  Call off
                </button>
              )}
              <button
                type="button"
                className="rm-plain go"
                onClick={() => navigate(`${GAME}/b/${b.id}`)}
              >
                {b.status === "live" ? "Watch" : b.host === me.username ? "Back in" : "Join"}
              </button>
            </article>
          ))}
        </section>
      )}
      <section aria-labelledby="rm-boards">
        <h2 id="rm-boards">Leaderboard</h2>
        {lobby ? <Boards lobby={lobby} me={me.username} /> : <p>{error ?? "Loading…"}</p>}
      </section>
    </div>
  );
}
