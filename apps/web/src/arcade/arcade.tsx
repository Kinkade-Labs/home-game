/** The arcade: the group's little games, off Home. Nothing in it touches money or poker stats. */
import type { RatAndManLobby } from "@home-game/protocol";
import { useNavigate } from "react-router-dom";
import { useLoad } from "../home/data";
import { Portrait } from "./rat-and-man/portrait";
import "../styles/arcade.css";

/** Home's way in, beside Practice. */
export function ArcadeEntry() {
  const navigate = useNavigate();
  const { data } = useLoad<RatAndManLobby>("/api/arcade/rat-and-man");
  const waiting = data?.open?.find((b) => b.status === "waiting" && b.people.length > 0);
  return (
    <article className="other arcade-entry" aria-label="Arcade">
      <span className="arcade-peek" aria-hidden="true">
        <Portrait id="hunter" />
        <Portrait id="sam" />
      </span>
      <div className="info">
        <h4>Arcade</h4>
        <p>{waiting ? `${waiting.people[0]} wants a battle` : "Little games starring all of us"}</p>
      </div>
      {waiting ? (
        <button
          type="button"
          className="btn outline"
          onClick={() => navigate(`/arcade/rat-and-man/b/${waiting.id}`)}
        >
          Join
        </button>
      ) : (
        <button type="button" className="btn" onClick={() => navigate("/arcade")}>
          Arcade
        </button>
      )}
    </article>
  );
}

export function ArcadeView() {
  const navigate = useNavigate();
  const { data } = useLoad<RatAndManLobby>("/api/arcade/rat-and-man");
  const best = data?.best[0];
  return (
    <div className="arcade">
      <div className="g-head">
        <div>
          <h2>Arcade</h2>
          <p>Little games starring all of us. No money, no stats, only bragging.</p>
        </div>
      </div>
      <button type="button" className="arcade-game" onClick={() => navigate("/arcade/rat-and-man")}>
        <span className="arcade-scene" aria-hidden="true">
          {["connor", "hunter", "sam"].map((id) => (
            <Portrait key={id} id={id} />
          ))}
        </span>
        <span className="arcade-words">
          <strong>A Song of Rat and Man</strong>
          <span>Your gold is your life. Take all of theirs, one rat at a time.</span>
          {best && (
            <small>
              Top of the board: {best.displayName}, level {best.level}
            </small>
          )}
        </span>
      </button>
      <div className="arcade-ways">
        <button
          type="button"
          className="btn primary"
          onClick={() => navigate("/arcade/rat-and-man")}
        >
          Play
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => navigate("/arcade/rat-and-man#rm-friends")}
        >
          Play friends
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => navigate("/arcade/rat-and-man/leaderboard")}
        >
          Leaderboard
        </button>
      </div>
      {data?.open.map((b) => (
        <article className="other" key={b.id}>
          <div className="info">
            <h4>{b.people.join(", ") || "Nobody yet"}</h4>
            <p>
              {b.status === "live" ? "Battling now" : `Waiting: ${b.people.length} of ${b.max} in`}
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => navigate(`/arcade/rat-and-man/b/${b.id}`)}
          >
            {b.status === "live" ? "Watch" : "Join"}
          </button>
        </article>
      ))}
    </div>
  );
}
