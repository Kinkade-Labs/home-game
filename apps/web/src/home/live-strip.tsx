/**
 * Your live games over a page that takes the whole screen (training, an arena): a line each along
 * the top, lit when it's your turn. Home's mini-table, slim. A game whose voice you're in has the
 * voice bar instead, which sits up here too (live-strip.css). Nothing when there's no live game.
 */
import type { Home } from "@home-game/protocol";
import { useEffect } from "react";
import { useMe } from "../me";
import { useLoad } from "./data";
import { MiniTable } from "./mini-table";
import "../styles/live-strip.css";

export function LiveStrip({ voiceIn }: { voiceIn: string | null }) {
  const { me } = useMe();
  const { data, reload } = useLoad<Home>(me ? "/api/home" : null);
  // As Home does: a game can start while you're in a lesson.
  useEffect(() => {
    const look = () => !document.hidden && reload();
    const timer = setInterval(look, 20_000);
    document.addEventListener("visibilitychange", look);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, [reload]);
  const mine = data?.live.filter(
    (g) =>
      g.id !== voiceIn &&
      (g.host === me?.username || g.seats.some((s) => s?.player === me?.username)),
  );
  return (
    <div className="live-strip">
      {me &&
        mine?.map((g) => <MiniTable key={g.id} game={g} me={me.username} reload={reload} slim />)}
    </div>
  );
}
