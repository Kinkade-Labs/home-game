import type { LiveGame } from "@home-game/protocol";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { chipText, dollars } from "../money";
import { useTable } from "../table/use-table";
import { firstName, gameTitle } from "./format";
import { errorText, Msg } from "./ui";

export function MiniTable({
  game,
  me,
  reload,
  slim = false,
}: {
  game: LiveGame;
  me: string;
  reload: () => void;
  /** One line for the top of a full-screen page: whose turn it is, and the way back (live-strip.tsx). */
  slim?: boolean;
}) {
  const navigate = useNavigate();
  const ending = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const { data, connection, command } = useTable(game.id, {
    onEnded: (id) => {
      reload();
      if (ending.current) navigate(`/past/${id}`);
    },
  });
  const view = data?.view;
  const hand = view?.hand?.phase === "done" ? null : view?.hand;
  const turn = hand?.toAct ?? view?.picker;
  const seat = (view ?? game).seats.find((s) => s?.player === me);
  const host = game.host === me;
  const connected = connection === "open";
  const status = view?.status ?? game.status;
  if (status === "ended" || (!host && !seat)) return null;
  const chips = !!(view ?? game).settings.tournament;
  const amount = chips ? chipText : dollars;
  const end = async () => {
    if (
      !window.confirm(
        `End ${gameTitle(game.name, game.settings)}? ${chips ? "Nobody wins: every entry goes back." : "The current hand will finish, then the settle-up will open."}`,
      )
    )
      return;
    ending.current = true;
    setError(null);
    try {
      await command({ type: "end" });
    } catch (e) {
      ending.current = false;
      setError(errorText(e));
    }
  };
  const label = !connected
    ? connection === "connecting"
      ? "Connecting…"
      : "Reconnecting…"
    : turn === me
      ? "Your turn"
      : turn
        ? `${firstName(data?.players ?? {}, turn)} to act`
        : view?.started === false
          ? "Waiting to start"
          : view?.paused
            ? "Paused"
            : view?.sitOut
              ? "Next hand offer"
              : "Between hands";
  if (slim)
    return (
      <Link
        to={`/g/${game.id}`}
        className={connected && turn === me ? "live-game acting" : "live-game"}
      >
        <strong>{gameTitle(game.name, game.settings)}</strong>
        <b role="status">{label}</b>
        <span>Table</span>
      </Link>
    );
  return (
    <aside className={connected && turn === me ? "mini-table acting" : "mini-table"}>
      <Link to={`/g/${game.id}`}>
        <span>
          <strong>{gameTitle(game.name, game.settings)}</strong>
          <b>{label}</b>
        </span>
        <span className="num">
          Pot {hand ? amount(hand.potTotal) : view ? amount(0) : "…"}
          {seat && ` · Stack ${amount(seat.stack)}`}
        </span>
        <span>
          {status === "ending"
            ? "Ending after this hand · "
            : view?.paused && hand
              ? "Pausing after hand · "
              : ""}
          Back to table →
        </span>
      </Link>
      {host && status === "open" && (
        <button type="button" className="btn sm" disabled={!connected} onClick={end}>
          End game
        </button>
      )}
      <Msg error={error} />
    </aside>
  );
}
