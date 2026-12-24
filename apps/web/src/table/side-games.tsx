/**
 * Side games, in one place: a popup from the bar over the table (or Game info). What's on and how it
 * works, and changing it: the host switches a game on or off and sets its amounts; anyone else
 * seated asks the host for the same, and the ideas waiting are listed for everyone. The nit game is
 * played by the round, so its row asks the whole table instead (round.tsx).
 */
import {
  type AnySideGame,
  GAME_TYPES,
  menuGameType,
  SIDE_GAMES,
  type TableView,
} from "@home-game/dealer";
import type { ClientCommand } from "@home-game/protocol";
import { useState } from "react";
import { tableAmount } from "../money";
import { CloseIcon } from "./icons";
import { Dialog } from "./menus";
import { bigger, RoundRow, Stepper, smaller } from "./round";

type Send = (cmd: ClientCommand) => void;
type Config = { amount: number; streak?: number };

/** The side games this table's games can be played with, and any that are on. */
function gamesFor(view: TableView): AnySideGame[] {
  const main = view.settings.game;
  const types = main.mode === "fixed" ? [main.gameType] : main.gameTypes.map(menuGameType);
  return Object.values(SIDE_GAMES).filter(
    (g) =>
      types.some((id) => {
        const type = GAME_TYPES[id];
        return type && g.worksWith(type);
      }) || view.settings.sideGames.some((x) => x.id === g.id),
  );
}

export function SideGamesDialog({
  view,
  you,
  hostName,
  name,
  onCommand,
  onClose,
}: {
  view: TableView;
  you: string | null;
  hostName: string;
  name: (player: string) => string;
  onCommand: Send;
  onClose: () => void;
}) {
  const host = you === view.host;
  const seated = view.seats.some((s) => s?.player === you && !s.leaving);
  const open = view.status === "open";
  const games = gamesFor(view);
  const ideas = view.sideGameIdeas ?? [];
  return (
    <Dialog label="Side games">
      <div className="pm-h">
        <div>
          <b>Side games</b>
          <span>
            {host ? "Changes start next hand" : seated ? `${hostName} says yes or no` : "What's on"}
          </span>
        </div>
        <button
          type="button"
          className="ib x"
          aria-label="Close"
          style={{ border: 0 }}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      <div className="set side-games">
        {ideas.map((idea) => {
          const g = SIDE_GAMES[idea.game];
          const title = idea.config === null ? `Stop ${g?.name}` : g?.name;
          return (
            <div className="opt tall idea" key={idea.id}>
              <span className="grow">
                {title}
                <small>
                  {name(idea.player)} asked
                  {idea.config === null ? "" : ` · ${summary(idea.config as Config)}`}
                </small>
              </span>
              {host ? (
                <>
                  <button
                    type="button"
                    className="btn ghost"
                    aria-label={`No to ${title}`}
                    onClick={() => onCommand({ type: "deny-proposal", id: idea.id })}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    className="btn primary"
                    aria-label={`Yes to ${title}`}
                    onClick={() => onCommand({ type: "approve-proposal", id: idea.id })}
                  >
                    Yes
                  </button>
                </>
              ) : idea.player === you ? (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => onCommand({ type: "withdraw-proposal", id: idea.id })}
                >
                  Take back
                </button>
              ) : null}
            </div>
          );
        })}
        {games
          .filter((g) => g.roundOver)
          .map((g) => (
            <RoundRow key={g.id} game={g} view={view} you={you} host={host} onCommand={onCommand} />
          ))}
        {games
          .filter((g) => !g.roundOver)
          .map((g) => (
            <GameRow
              key={g.id}
              game={g}
              view={view}
              can={open && (host || seated)}
              host={host}
              onCommand={onCommand}
            />
          ))}
      </div>
    </Dialog>
  );
}

const summary = (c: Config) =>
  `${c.streak ? `${c.streak} in a row, ` : ""}${tableAmount(c.amount)}`;

function GameRow({
  game,
  view,
  can,
  host,
  onCommand,
}: {
  game: AnySideGame;
  view: TableView;
  /** You may change it, or ask to. */
  can: boolean;
  host: boolean;
  onCommand: Send;
}) {
  const next = view.settings.sideGames.find((g) => g.id === game.id);
  const now = (view.handSideGames ?? view.settings.sideGames).find((g) => g.id === game.id);
  const base = ((next ?? now)?.config ?? game.defaultConfig) as Config;
  // What they've changed here; gone once the table has it.
  const [draft, setDraft] = useState<Partial<Config>>({});
  const config = { ...base, ...draft };
  const changed = !!next && JSON.stringify(config) !== JSON.stringify(base);
  const send = (to: Config | null) => {
    if (!host) onCommand({ type: "propose-side-game", id: game.id, config: to });
    else if (to) onCommand({ type: "side-game-toggle", id: game.id, enabled: true, config: to });
    else onCommand({ type: "side-game-toggle", id: game.id, enabled: false });
    setDraft({});
  };
  const { streak } = config;
  return (
    <div className="side-game" data-on={!!next || undefined}>
      <div className="opt tall">
        <span className="grow">
          {game.icon !== game.name ? `${game.icon} ` : ""}
          {game.name}
          {!!now !== !!next ? (
            <small>{next ? "Starts next hand" : "Ends after this hand"}</small>
          ) : null}
          <small>{game.describe(config)}</small>
        </span>
        {!can ? (
          <span className="soft">{next ? "On" : "Off"}</span>
        ) : host ? (
          <button
            type="button"
            className="sw"
            role="switch"
            aria-checked={!!next}
            aria-label={game.name}
            onClick={() => send(next ? null : config)}
          />
        ) : (
          <button
            type="button"
            className="btn"
            aria-label={`${next ? "Ask to stop" : "Ask for"} ${game.name}`}
            onClick={() => send(next ? null : config)}
          >
            {next ? "Ask to stop" : "Ask for it"}
          </button>
        )}
      </div>
      {can ? (
        <div className="round-steps">
          {streak !== undefined ? (
            <Stepper
              label={`${game.name} streak`}
              text={
                <>
                  <b className="fig">{streak}</b> in a row
                </>
              }
              down={streak > 2 ? streak - 1 : null}
              up={streak < 10 ? streak + 1 : null}
              onStep={(to) => setDraft({ ...draft, streak: to })}
            />
          ) : null}
          <Stepper
            label={`${game.name} amount`}
            text={
              <>
                <b className="fig">{tableAmount(config.amount)}</b>{" "}
                {game.id === "sb-bounty" ? "a hand" : "each"}
              </>
            }
            down={smaller(config.amount)}
            up={bigger(config.amount)}
            onStep={(to) => setDraft({ ...draft, amount: to })}
          />
          {changed ? (
            <button type="button" className="btn primary" onClick={() => send(config)}>
              {host ? "Save" : "Ask"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
