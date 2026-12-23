/**
 * Someone wants to rebuy, and only the host can say yes: a card at the top left of the table that
 * stays until it's answered, the longest-waiting first. It never covers the host's cards or their
 * bet control, so a hand can go on under it.
 */
import type { TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { useEffect, useState } from "react";
import { Av } from "../avatars";
import { tableAmount } from "../money";

type Request = TableView["rebuyRequests"][number];

export function RebuyCard({
  requests,
  name,
  players,
  onAnswer,
}: {
  requests: Request[];
  name: (player: string) => string;
  players: Record<string, PublicPlayer>;
  onAnswer: (player: string, yes: boolean) => void;
}) {
  const first = requests[0];
  if (!first) return null;
  return (
    <Card
      // A new card for each request: a second tap can't answer the next one.
      key={`${first.player}:${first.amount}`}
      request={first}
      more={requests.length - 1}
      name={name(first.player)}
      avatar={players[first.player]?.avatar ?? "shark"}
      onAnswer={(yes) => onAnswer(first.player, yes)}
    />
  );
}

function Card({
  request,
  more,
  name,
  avatar,
  onAnswer,
}: {
  request: Request;
  more: number;
  name: string;
  avatar: PublicPlayer["avatar"];
  onAnswer: (yes: boolean) => void;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(t);
  }, []);
  return (
    <section className="rebuy-card" role="alert" aria-label="Rebuy request">
      <Av name={avatar} />
      <span className="grow">
        <span className="who">
          <b>{name}</b> {name === "You" ? "want" : "wants"} to rebuy
        </span>
        <span>
          <b className="fig">{tableAmount(request.amount)}</b>
          {more ? <small> · {more} more waiting</small> : null}
        </span>
      </span>
      <button type="button" className="btn" disabled={!ready} onClick={() => onAnswer(false)}>
        No
      </button>
      <button
        type="button"
        className="btn primary"
        disabled={!ready}
        onClick={() => onAnswer(true)}
      >
        Approve
      </button>
    </section>
  );
}
