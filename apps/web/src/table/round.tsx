/**
 * What the table does together between hands: a round of a side game played by the round (the nit
 * game), asked for and voted on, and the host handing the game over.
 *
 * - **RoundRow**, in Game info: ask for a round and for how much; how the vote's going; and while
 *   it's on, how many buttons are left. The host can call a round off.
 * - **RoundVoteBar**, over the act-ahead bar: "Nit round?" to everyone seated who hasn't answered.
 *   Hands keep going, so it stays out of the way on your turn.
 * - **HostRow**, in Game info: the host picks someone seated and makes them the host.
 */
import type { AnySideGame, TableView } from "@home-game/dealer";
import type { ClientCommand } from "@home-game/protocol";
import { useState } from "react";
import { tableAmount } from "../money";
import { seconds, useLeft } from "./clock";
import { play } from "./sound";

type Send = (cmd: ClientCommand) => void;

/** What a button is worth, from a round's config. */
const worth = (config: unknown) => (config as { amount?: number } | undefined)?.amount ?? 0;

export function RoundRow({
  game,
  view,
  you,
  host,
  onCommand,
}: {
  game: AnySideGame;
  view: TableView;
  you: string | null;
  host: boolean;
  onCommand: Send;
}) {
  const last = worth(view.rounds?.[game.id] ?? game.defaultConfig);
  const [picked, setPicked] = useState<number | null>(null);
  const amount = picked ?? last;
  // It moves in half dollars up to $2, then dollars.
  const down = amount > 200 ? 100 : 50;
  const up = amount >= 200 ? 100 : 50;
  const seated = view.seats.some((s) => s?.player === you && !s.leaving);
  const open = view.status === "open";
  const next = view.settings.sideGames.find((g) => g.id === game.id);
  const now = view.handSideGames?.find((g) => g.id === game.id);
  const on = next ?? now;
  const vote = view.roundVote?.game === game.id ? view.roundVote : null;
  if (on) {
    const left = view.strip.find((x) => x.id === game.id)?.text ?? "starts next hand";
    return (
      <div className="opt tall">
        <span className="grow">
          {game.name} round
          <small>{next ? `On: ${left}` : "Called off after this hand"}</small>
          <small>{game.describe(on.config)}</small>
        </span>
        {host && open && next ? (
          <button
            type="button"
            className="btn"
            onClick={() => onCommand({ type: "side-game-toggle", id: game.id, enabled: false })}
          >
            Call it off
          </button>
        ) : null}
      </div>
    );
  }
  if (vote) {
    const mine = you ? vote.answers[you] : undefined;
    const yes = view.seats.filter((s) => s && !s.leaving && vote.answers[s.player]).length;
    return (
      <div className="opt tall">
        <span className="grow">
          {game.name} round, {tableAmount(worth(vote.config))} a button?
          <small>
            {yes} yes · {vote.needed} start it
          </small>
        </span>
        {seated
          ? [false, true].map((v) => (
              <button
                key={String(v)}
                type="button"
                className={mine === v ? "btn primary" : "btn"}
                aria-pressed={mine === v}
                onClick={() => onCommand({ type: "round-vote", yes: v })}
              >
                {v ? "Yes" : "No"}
              </button>
            ))
          : null}
      </div>
    );
  }
  return (
    <>
      <div className="opt tall">
        <span className="grow">
          {game.name} round
          <small>
            Win a hand and show to take a button; when they're gone, the fewest pay the rest. The
            table votes, and if most say yes everyone's in.
          </small>
        </span>
      </div>
      {seated && open ? (
        <div className="opt">
          <span className="grow lu-ctl round-worth">
            <button
              type="button"
              aria-label="Smaller button"
              disabled={amount - down < 50}
              onClick={() => setPicked(amount - down)}
            >
              −
            </button>
            <span>
              <b className="fig">{tableAmount(amount)}</b> a button
            </span>
            <button type="button" aria-label="Bigger button" onClick={() => setPicked(amount + up)}>
              +
            </button>
          </span>
          <button
            type="button"
            className="btn"
            disabled={!!view.roundVote || view.seats.filter(Boolean).length < 2}
            onClick={() => onCommand({ type: "round-call", id: game.id, amount })}
          >
            Ask the table
          </button>
        </div>
      ) : null}
    </>
  );
}

export function RoundVoteBar({
  vote,
  gameName,
  who,
  offset,
  onAnswer,
}: {
  /** The vote, while you've still to answer it. */
  vote: TableView["roundVote"];
  gameName: string;
  /** Who asked. */
  who: string;
  offset: number;
  onAnswer: (yes: boolean) => void;
}) {
  const left = useLeft(vote?.deadline ?? null, offset);
  const answer = (yes: boolean) => {
    play("ui");
    onAnswer(yes);
  };
  return (
    <div
      className="ritbar askbar"
      id="roundbar"
      role="dialog"
      aria-label={`${gameName} round?`}
      inert={!vote || undefined}
    >
      <div className="rit-q">
        <b>
          {gameName} round? <span className="fig">{tableAmount(worth(vote?.config))}</span> a button
        </b>
        <span className="rit-tag">{who} asked · if most say yes, everyone's in</span>
        {left !== null ? <span className="rit-them fig">{seconds(left)}s</span> : null}
      </div>
      <div className="rit-acts">
        <button type="button" className="btn" onClick={() => answer(false)}>
          No
        </button>
        <button type="button" className="btn primary" onClick={() => answer(true)}>
          Yes
        </button>
      </div>
    </div>
  );
}

export function HostRow({
  view,
  you,
  name,
  onCommand,
}: {
  view: TableView;
  you: string | null;
  name: (player: string) => string;
  onCommand: Send;
}) {
  const [picking, setPicking] = useState(false);
  // Practice is you and the bots.
  if (view.status !== "open" || view.id.startsWith("practice-")) return null;
  const others = view.seats.flatMap((s) =>
    s && s.player !== you && !s.leaving && !s.away ? [s.player] : [],
  );
  return (
    <>
      <div className="opt">
        <span className="grow">
          Hand over the game
          <small>
            {others.length
              ? "Someone else becomes the host, right away"
              : "Nobody else is at the table"}
          </small>
        </span>
        <button
          type="button"
          className="btn"
          disabled={!others.length && !picking}
          onClick={() => setPicking(!picking)}
        >
          {picking ? "Cancel" : "Change host"}
        </button>
      </div>
      {picking
        ? others.map((p) => (
            <div className="opt" key={p}>
              <span className="grow">{name(p)}</span>
              <button
                type="button"
                className="btn"
                aria-label={`Make ${name(p)} the host`}
                onClick={() => {
                  setPicking(false);
                  onCommand({ type: "pass-host", to: p });
                }}
              >
                Make host
              </button>
            </div>
          ))
        : null}
    </>
  );
}
