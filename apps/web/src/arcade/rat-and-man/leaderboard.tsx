/** /arcade/rat-and-man/leaderboard */
import type { RatAndManLobby } from "@home-game/protocol";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLoad } from "../../home/data";
import { useMe } from "../../me";
import "../../styles/rat-and-man.css";
import { Boards } from "./boards";
import { Nav } from "./nav";

export function LeaderboardPage() {
  const { me } = useMe();
  const navigate = useNavigate();
  const { data, error } = useLoad<RatAndManLobby>("/api/arcade/rat-and-man");
  useEffect(() => {
    document.title = "Leaderboard · A Song of Rat and Man";
  }, []);
  if (!me) return null;
  return (
    <div className="rm">
      <Nav />
      <div className="rm-page">
        <h1>Leaderboard</h1>
        {data ? <Boards lobby={data} me={me.username} /> : <p>{error ?? "Loading…"}</p>}
        <button type="button" className="rm-big" onClick={() => navigate("/arcade/rat-and-man")}>
          Play
        </button>
      </div>
    </div>
  );
}
