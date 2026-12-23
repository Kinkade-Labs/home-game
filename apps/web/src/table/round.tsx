/**
 * What the table does together between hands: a round of a side game played by the round (the nit
 * game), asked for and voted on, and the host handing the game over.
 *
 * - **RoundRow**, in Side games: ask for a round, how many buttons and for how much; how the vote's going; and while
 *   it's on, how many buttons are left. The host can call a round off.
 * - **RoundVoteBar**, over the act-ahead bar: "Nit round?" to everyone seated who hasn't answered.
 *   Hands keep going, so it stays out of the way on your turn.
 * - **HostRow**, in Game info: the host picks someone seated and makes them the host.
 */
import type { AnySideGame, TableView } from "@home-game/dealer";
import type { ClientCommand } from "@home-game/protocol";
import { type ReactNode, useState } from "react";
import { tableAmount } from "../money";
import { seconds, useLeft } from "./clock";
import { play } from "./sound";

type Send = (cmd: ClientCommand) => void;

/** What a button is worth, from a round's config. */
const worth = (config: unknown) => (config as { amount?: number } | undefined)?.amount ?? 0;
/** How many buttons it's for, or null for the players at the table plus two. */
const buttonsOf = (config: unknown) =>
  (config as { buttons?: number | null } | undefined)?.buttons ?? null;
const buttonsText = (config: unknown, view: TableView | null) =>
  `${buttonsOf(config) ?? (view ? seatedCount(view) + 2 : "players + 2")} buttons`;
const seatedCount = (view: TableView) => view.seats.filter(Boolean).length;

/** − value + for a side game's setting. */
export function Stepper({
  label,
  text,
  down,
  up,
  onStep,
}: {
  /** "button", "in a row": "Smaller button". */
  label: string;
  text: ReactNode;
  /** The value a tap goes to, or null when it can't. */
  down: number | null;
  up: number | null;
  onStep: (to: number) => void;
}) {
  return (
    <span className="lu-ctl round-worth">
      <button
        type="button"
        aria-label={`Smaller ${label}`}
        disabled={down === null}
        onClick={() => down !== null && onStep(down)}
      >
        −
      </button>
      <span>{text}</span>
      <button
        type="button"
        aria-label={`Bigger ${label}`}
        disabled={up === null}
        onClick={() => up !== null && onStep(up)}
      >
        +
      </button>
    </span>
  );
}

/** An amount moves in quarters up to $1, halves up to $2, then dollars. */
export const smaller = (cents: number) => {
  const to = cents - (cents > 200 ? 100 : cents > 100 ? 50 : 25);
  return to >= 25 ? to : null;
};
export const bigger = (cents: number) => cents + (cents >= 200 ? 100 : cents >= 100 ? 50 : 25);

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
  const last = view.rounds?.[game.id] ?? game.defaultConfig;
  const [picked, setPicked] = useState<number | null>(null);
  const amount = picked ?? worth(last);
  // Undefined until they touch it: it follows the last round, then the players at the table.
  const [count, setCount] = useState<number | undefined>();
  const usual = seatedCount(view) + 2;
  const buttons = count ?? buttonsOf(last) ?? usual;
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
          {game.name} round: {buttonsText(vote.config, view)}, {tableAmount(worth(vote.config))}{" "}
          each?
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
        {seated && open ? (
          <button
            type="button"
            className="btn"
            disabled={!!view.roundVote || view.seats.filter(Boolean).length < 2}
            onClick={() =>
              onCommand({
                type: "round-call",
                id: game.id,
                amount,
                // The usual number follows whoever's at the table when it starts.
                buttons: buttons === usual ? null : buttons,
              })
            }
          >
            Ask the table
          </button>
        ) : null}
      </div>
      {seated && open ? (
        <div className="opt round-set">
          <span className="grow round-steps">
            <Stepper
              label="number of buttons"
              text={
                <>
                  <b className="fig">{buttons}</b> buttons
                </>
              }
              down={buttons > 1 ? buttons - 1 : null}
              up={buttons < 100 ? buttons + 1 : null}
              onStep={setCount}
            />
            <Stepper
              label="button"
              text={
                <>
                  <b className="fig">{tableAmount(amount)}</b> each
                </>
              }
              down={smaller(amount)}
              up={bigger(amount)}
              onStep={setPicked}
            />
          </span>
        </div>
      ) : null}
    </>
  );
}

export function RoundVoteBar({
  view,
  vote,
  gameName,
  who,
  offset,
  onAnswer,
}: {
  view: TableView;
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
          {gameName} round? {buttonsText(vote?.config, view)},{" "}
          <span className="fig">{tableAmount(worth(vote?.config))}</span> each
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
